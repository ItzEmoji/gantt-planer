import { afterEach, describe, expect, test } from 'vitest';
import { createDemoProject } from '../domain/demo';
import { PHASES } from '../domain/phases';
import { createDay, createEmptyProject } from '../domain/project';
import { testActivity, testProject } from '../domain/testing';
import { EVERYONE, type Project } from '../domain/types';
import { setLanguage } from '../language/language';
import { exportExcel } from './excelExport';
import { importExcel } from './excelImport';

/**
 * Describes a project without internal identifiers. An Excel file does not contain
 * them, so an imported project always has new ones.
 */
function describeProject(project: Project) {
  const nameOf = (id: string | null) =>
    id === EVERYONE
      ? 'Everyone'
      : (project.people.find((person) => person.id === id)?.name ?? null);
  const lessonNames = new Map(
    project.days.flatMap((day) =>
      day.lessons.map((lesson) => [lesson.id, `${day.date} ${lesson.start}`] as const),
    ),
  );
  const lessons = (ids: string[]) => ids.map((id) => lessonNames.get(id)).sort();
  return {
    title: project.title,
    hoursPerLesson: project.hoursPerLesson,
    people: project.people.map((person) => person.name),
    days: project.days.map((day) => [day.date, ...day.lessons.map((lesson) => lesson.start)]),
    milestones: project.milestones.map((milestone) => [
      milestone.name,
      project.days.find((day) => day.id === milestone.afterDayId)?.date,
    ]),
    activities: PHASES.flatMap((phase) =>
      project.activities
        .filter((activity) => activity.phase === phase.id)
        .map((activity) => ({
          phase: phase.name,
          label: activity.label,
          name: activity.name,
          responsible: nameOf(activity.responsible),
          contributors: activity.contributorIds.map(nameOf),
          planned: lessons(activity.planned),
          actual: lessons(activity.actual),
        })),
    ),
  };
}

const unusual = testProject([
  testActivity({ id: 'a1', name: '=1+1', responsible: 'sam', planned: ['l1', 'l6'] }),
  testActivity({
    id: 'a2',
    name: 'Totals per phase',
    label: '7',
    contributorIds: ['sam-example'],
  }),
  testActivity({ id: 'a3', phase: 'check', name: 'Plan', actual: ['l3'] }),
]);
unusual.title = 'Größe & "Übung" <1>';
unusual.hoursPerLesson = 0.7;
unusual.days.push(createDay('2028-02-29', ['08:05', '23:59']), createDay('2028-03-01', ['00:00']));
unusual.milestones = [
  { id: 'm1', name: 'x', afterDayId: 'd1' },
  { id: 'm2', name: 'Zweiter Meilenstein', afterDayId: 'd1' },
  { id: 'm3', name: 'M3', afterDayId: 'd2' },
];

afterEach(() => {
  setLanguage('en');
});

describe.each(['en', 'de'] as const)(
  'exporting to Excel (%s) and importing again preserves',
  (language) => {
    test.each([
      ['the demo project', createDemoProject()],
      ['unusual texts, times and milestones', unusual],
      ['an empty project', createEmptyProject('Nothing here yet')],
    ])('%s', async (_name, project) => {
      setLanguage(language);
      const file = await exportExcel(project);
      // The language can change between the export and the import.
      setLanguage('en');
      const { project: imported, notes } = await importExcel(file);
      // Only a project without days gives a note, which says exactly that.
      expect(notes).toHaveLength(project.days.length === 0 ? 1 : 0);
      expect(describeProject(imported)).toEqual(describeProject(project));
    });
  },
);
