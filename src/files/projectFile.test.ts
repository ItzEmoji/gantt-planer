import { describe, expect, test } from 'vitest';
import { createDemoProject } from '../domain/demo';
import { testActivity, testProject } from '../domain/testing';
import { FileError } from './fileError';
import { parseProject, serializeProject } from './projectFile';

/** Changes one thing in a valid project file and returns the text. */
function changedFile(change: (project: Record<string, unknown>) => void): string {
  const project = JSON.parse(serializeProject(createDemoProject())) as Record<string, unknown>;
  change(project);
  return JSON.stringify(project);
}

test('saving and opening gives exactly the same project', () => {
  const project = createDemoProject();
  expect(parseProject(serializeProject(project))).toEqual(project);
});

test('umlauts, line breaks and formula characters survive', () => {
  const project = testProject([testActivity({ name: '=SUMME(1;2) – Prüfung\n"Zürich"' })]);
  expect(parseProject(serializeProject(project))).toEqual(project);
});

describe('a file is refused when', () => {
  test.each([
    ['it is empty', '', 'not a complete project file'],
    ['it is cut off', serializeProject(createDemoProject()).slice(0, 500), 'damaged'],
    ['it is some other JSON file', '{"name":"other"}', 'was not saved by'],
    ['it is a list', '[]', 'has the wrong form'],
    ['its version is newer', changedFile((p) => (p.formatVersion = 2)), 'latest version'],
    ['a lesson has no length', changedFile((p) => (p.hoursPerLesson = 0)), 'hoursPerLesson'],
    ['the people are missing', changedFile((p) => delete p.people), '"people" is not a list'],
    [
      'two people have the same name',
      changedFile((p) => {
        p.people = [
          { id: '1', name: 'Mia' },
          { id: '2', name: ' mia ' },
        ];
      }),
      'used twice',
    ],
    [
      'a date does not exist',
      changedFile((p) => (p.days = [{ id: '1', date: '2027-02-29', lessons: [] }])),
      'date of working day 1 does not exist',
    ],
    [
      'a day has no lessons',
      changedFile((p) => (p.days = [{ id: '1', date: '2027-02-28', lessons: [] }])),
      'has no lessons',
    ],
    [
      'an activity refers to a missing lesson',
      changedFile((p) => (p.activities = [testActivity({ planned: ['missing'] })])),
      'planned lessons of activity 1 refers to something that does not exist',
    ],
  ])('%s', (_situation, text, message) => {
    expect(() => parseProject(text)).toThrow(FileError);
    expect(() => parseProject(text)).toThrow(message);
  });
});
