import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import {
  availableHours,
  phaseHours,
  reserve,
  totalHours,
  unassignedHours,
} from '../../src/domain/calculations';
import { PHASES } from '../../src/domain/phases';
import { allLessons } from '../../src/domain/project';
import { importExcel } from '../../src/files/excelImport';

/*
 * The real workbook contains names of classmates, so it is never committed. This
 * test runs only on a computer that has the file. It prints numbers, never names.
 */
const PATH = 'reference/Zeitplan_IPERKA.xlsx';

test('the reference workbook gives the expected results', async (context) => {
  context.skip(!existsSync(PATH), `${PATH} is missing. Copy it there to run this check.`);
  const { project } = await importExcel(new Uint8Array(readFileSync(PATH)).buffer);

  expect({
    people: project.people.length,
    days: project.days.length,
    lessons: allLessons(project).length,
    milestones: project.milestones.length,
    activities: project.activities.length,
    available: availableHours(project),
  }).toEqual({ people: 4, days: 10, lessons: 30, milestones: 3, activities: 28, available: 90 });

  const phases = PHASES.map((phase) => {
    const { planned, actual } = phaseHours(project, phase.id);
    return [phase.name, planned, actual];
  });
  expect(phases).toEqual([
    ['Inform', 15, 15],
    ['Plan', 15.75, 10.5],
    ['Decide', 15, 12],
    ['Realise', 21.75, 8.25],
    ['Check', 8.25, 0],
    ['Evaluate', 6.75, 0],
    ['Administration', 45.75, 34.5],
  ]);
  expect(totalHours(project)).toEqual({ planned: 128.25, actual: 80.25 });
  expect(unassignedHours(project)).toEqual({ planned: 16.5, actual: 0 });
  expect(reserve(project)).toEqual({ planned: -38.25, actual: 9.75 });
});
