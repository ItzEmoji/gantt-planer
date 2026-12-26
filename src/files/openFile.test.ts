import { expect, test } from 'vitest';
import { createDemoProject } from '../domain/demo';
import { exportExcel } from './excelExport';
import { openFile } from './openFile';
import { serializeProject } from './projectFile';

test('the content decides how a file is read', async () => {
  const project = createDemoProject();
  const json = await openFile(new Blob([serializeProject(project)]));
  expect(json).toEqual({ kind: 'project file', project, notes: [] });
  const excel = await openFile(new Blob([await exportExcel(project)]));
  expect(excel.kind).toBe('Excel file');
  expect(excel.project.activities).toHaveLength(project.activities.length);
});

test.each([
  ['a text', 'Hello', 'neither a project file nor an Excel file'],
  ['an empty file', '', 'neither a project file nor an Excel file'],
  ['a damaged project file', '{"formatVersion": 1', 'not a complete project file'],
  ['a zip archive of another kind', 'PK something', 'not a readable Excel file'],
])('%s is refused', async (_name, content, message) => {
  await expect(openFile(new Blob([content]))).rejects.toThrow(message);
});

test('a huge file is refused before it is read', async () => {
  const file = new Blob([new Uint8Array(10 * 1024 * 1024 + 1)]);
  await expect(openFile(file)).rejects.toThrow('larger than 10 MB');
});
