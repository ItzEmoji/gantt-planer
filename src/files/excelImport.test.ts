import ExcelJS from 'exceljs';
import { beforeAll, describe, expect, test } from 'vitest';
import { phaseHours, totalHours, unassignedHours } from '../domain/calculations';
import { EVERYONE, type Project } from '../domain/types';
import { importExcel } from './excelImport';
import { FileError } from './fileError';
import { buildGermanTemplate } from './germanTemplate';

describe('the German template', () => {
  let project: Project;
  let notes: string[];
  beforeAll(async () => {
    ({ project, notes } = await importExcel(await buildGermanTemplate()));
  });
  const nameOf = (id: string | null) => project.people.find((person) => person.id === id)?.name;
  const activity = (name: string) => {
    const found = project.activities.find((item) => item.name === name);
    if (!found) throw new Error(`${name} was not imported.`);
    return found;
  };

  test('keeps the general values', () => {
    expect(project.title).toBe('Zeitplan Musterprojekt');
    expect(project.hoursPerLesson).toBe(0.75);
  });

  test('has days with real dates on both sides of the new year', () => {
    expect(project.days.map((day) => day.date)).toEqual(['2026-12-17', '2027-01-07']);
    expect(project.days[1]?.lessons.map((lesson) => lesson.start)).toEqual([
      '13:55',
      '14:45',
      '15:35',
    ]);
  });

  test('skips empty rows but keeps activities without ID, person or lessons', () => {
    expect(project.activities.map((item) => [item.phase, item.label, item.name])).toEqual([
      ['inform', 'I1', 'Auftrag für Zürich prüfen'],
      ['inform', 'I7', 'Fragen klären'],
      ['plan', '', 'Ohne ID'],
      ['decide', 'E1', 'Noch ohne Lektionen'],
      ['evaluate', 'A1', 'Fazit'],
      ['administration', '', 'Pufferzeit'],
    ]);
    expect(notes).toContain('5 empty activity rows were skipped.');
  });

  test('connects people by their whole name', () => {
    expect(activity('Auftrag für Zürich prüfen').responsible).toBe(EVERYONE);
    expect(nameOf(activity('Fragen klären').responsible)).toBe('Mia Sample');
    expect(activity('Fragen klären').contributorIds.map(nameOf)).toEqual([
      'Mia Sample',
      'Noah Example',
    ]);
    expect(activity('Pufferzeit').responsible).toBeNull();
  });

  test('adds people who appear only in an activity', () => {
    expect(project.people.map((person) => person.name)).toEqual([
      'Noah Example',
      'Mia Sample',
      'Tim Testcase',
      'Lena Placeholder',
    ]);
    expect(notes.some((note) => note.includes('Lena Placeholder'))).toBe(true);
  });

  test('finds the milestone and its name', () => {
    expect(project.milestones).toMatchObject([
      { name: 'Planung abgeschlossen', afterDayId: project.days[0]?.id },
    ]);
  });

  test('gives the right hours', () => {
    expect(phaseHours(project, 'inform')).toEqual({ planned: 6, actual: 7.5 });
    expect(totalHours(project)).toEqual({ planned: 8.25, actual: 7.5 });
    expect(unassignedHours(project)).toEqual({ planned: 0.75, actual: 0 });
  });
});

/** Creates a small file from rows of texts. */
async function fileWith(rows: string[][]): Promise<ArrayBuffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.addWorksheet('Sheet').addRows(rows);
  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}

describe('a file is refused with a helpful message when', () => {
  test('it is not an Excel file', async () => {
    const text = new TextEncoder().encode('This is a text.').buffer;
    await expect(importExcel(text)).rejects.toThrow(FileError);
    await expect(importExcel(text)).rejects.toThrow('save it as .xlsx');
    await expect(importExcel(new ArrayBuffer(0))).rejects.toThrow(FileError);
  });

  test('it is cut off', async () => {
    const complete = await buildGermanTemplate();
    await expect(importExcel(complete.slice(0, 3000))).rejects.toThrow(FileError);
  });

  test('it is some other table', async () => {
    const file = await fileWith([
      ['Product', 'Price'],
      ['Cable', '12'],
    ]);
    await expect(importExcel(file)).rejects.toThrow('no column called "Activity"');
  });
});

test('unclear content is reported instead of being guessed', async () => {
  const { project, notes } = await importExcel(
    await fileWith([
      ['', '', '', '', '', '05.11.2026'],
      ['Activity', 'Planned / Actual', 'Responsible', '', '', '13:55'],
      ['Research', 'Planned', 'Noah Example, Mia Sample'],
      ['', 'Actual', '', '', '', '?'],
    ]),
  );
  expect(project.days).toMatchObject([{ date: '2026-11-05', lessons: [{ start: '13:55' }] }]);
  expect(project.activities).toMatchObject([{ name: 'Research', phase: 'administration' }]);
  expect(notes.join('\n')).toMatch(/hours per lesson were not found/);
  expect(notes.join('\n')).toMatch(/phase is unknown/);
  expect(notes.join('\n')).toMatch(/several people are responsible/);
  expect(notes.join('\n')).toMatch(/Cell F4 contains "\?"/);
});
