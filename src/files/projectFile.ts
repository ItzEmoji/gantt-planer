import { isValidDate, isValidTime } from '../domain/dates';
import { personNameProblem } from '../domain/names';
import { PHASES } from '../domain/phases';
import {
  EVERYONE,
  type Activity,
  type Lesson,
  type Milestone,
  type Person,
  type Project,
  type WorkingDay,
} from '../domain/types';
import { t, type Text } from '../language/language';
import { FileError } from './fileError';

/** Turns a project into the text of a project file. */
export function serializeProject(project: Project): string {
  return `${JSON.stringify(project, null, 2)}\n`;
}

/** Reads the text of a project file. Throws a FileError if something is wrong. */
export function parseProject(text: string): Project {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new FileError(
      t(
        'This file is not a complete project file. It may be damaged. Choose another copy, or import your exported Excel file instead.',
      ),
    );
  }
  return checkProject(data);
}

type Fields = Record<string, unknown>;

/** Stops with a message that names the exact place of the problem. */
function fail(place: string, problem: Text): never {
  throw new FileError(
    t(
      'This project file cannot be opened: {place} {problem}. Your current project was not changed. Choose another copy of the file.',
      { place, problem: t(problem) },
    ),
  );
}

function asObject(value: unknown, place: string): Fields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    fail(place, 'has the wrong form');
  }
  return value as Fields;
}

function asList(value: unknown, place: string): unknown[] {
  return Array.isArray(value) ? value : fail(place, 'is not a list');
}

function asText(value: unknown, place: string): string {
  return typeof value === 'string' ? value : fail(place, 'is not a text');
}

/** Reads the ID of an object and makes sure that it is used only once. */
function asNewId(value: unknown, place: string, usedIds: Set<string>): string {
  const id = asText(value, t('the ID of {place}', { place }));
  if (id === '' || id === EVERYONE || usedIds.has(id)) {
    fail(t('the ID of {place}', { place }), 'is empty or used twice');
  }
  usedIds.add(id);
  return id;
}

/** Reads a list of references and makes sure that every target exists. */
function asReferences(value: unknown, place: string, targets: Set<string>): string[] {
  const ids = asList(value, place).map((id) => asText(id, place));
  if (!ids.every((id) => targets.has(id))) fail(place, 'refers to something that does not exist');
  return [...new Set(ids)];
}

function checkProject(data: unknown): Project {
  const source = asObject(data, t('the file'));
  if (source.formatVersion === undefined) {
    throw new FileError(
      t(
        'This file was not saved by the IPERKA Schedule Planner. Choose a project file that ends in ".iperka.json".',
      ),
    );
  }
  if (source.formatVersion !== 1) {
    throw new FileError(
      t(
        'This file uses format version {version}, but this application only knows version 1. Open it with the latest version of the application.',
        { version: String(source.formatVersion) },
      ),
    );
  }

  const hoursPerLesson = source.hoursPerLesson;
  if (typeof hoursPerLesson !== 'number' || !(hoursPerLesson > 0 && hoursPerLesson <= 24)) {
    fail('"hoursPerLesson"', 'must be a number above 0 and at most 24');
  }

  const ids = new Set<string>();
  const people = checkPeople(source.people, ids);
  const days = checkDays(source.days, ids);
  return {
    formatVersion: 1,
    title: asText(source.title, '"title"'),
    hoursPerLesson,
    people,
    days,
    milestones: checkMilestones(source.milestones, ids, days),
    activities: checkActivities(source.activities, ids, people, days),
  };
}

function checkPeople(value: unknown, ids: Set<string>): Person[] {
  const people: Person[] = [];
  asList(value, '"people"').forEach((item, index) => {
    const place = t('person {number}', { number: index + 1 });
    const source = asObject(item, place);
    const name = asText(source.name, t('the name of {place}', { place }));
    if (personNameProblem(name, people)) {
      fail(t('the name of {place}', { place }), 'is empty, not allowed or used twice');
    }
    people.push({ id: asNewId(source.id, place, ids), name });
  });
  return people;
}

function checkDays(value: unknown, ids: Set<string>): WorkingDay[] {
  const dates = new Set<string>();
  const days = asList(value, '"days"').map((item, index): WorkingDay => {
    const place = t('working day {number}', { number: index + 1 });
    const source = asObject(item, place);
    const date = asText(source.date, t('the date of {place}', { place }));
    if (!isValidDate(date) || dates.has(date)) {
      fail(t('the date of {place}', { place }), 'does not exist or is used twice');
    }
    dates.add(date);
    const lessons = asList(source.lessons, t('the lessons of {place}', { place })).map(
      (entry): Lesson => {
        const lesson = asObject(entry, t('a lesson of {place}', { place }));
        const start = asText(lesson.start, t('a start time of {place}', { place }));
        if (!isValidTime(start))
          fail(t('a start time of {place}', { place }), 'is not a time such as 13:55');
        return { id: asNewId(lesson.id, t('a lesson of {place}', { place }), ids), start };
      },
    );
    if (lessons.length === 0) fail(place, 'has no lessons');
    return { id: asNewId(source.id, place, ids), date, lessons };
  });
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

function checkMilestones(value: unknown, ids: Set<string>, days: WorkingDay[]): Milestone[] {
  return asList(value, '"milestones"').map((item, index) => {
    const place = t('milestone {number}', { number: index + 1 });
    const source = asObject(item, place);
    const afterDayId = asText(source.afterDayId, t('the day of {place}', { place }));
    if (!days.some((day) => day.id === afterDayId))
      fail(t('the day of {place}', { place }), 'does not exist');
    return {
      id: asNewId(source.id, place, ids),
      name: asText(source.name, t('the name of {place}', { place })),
      afterDayId,
    };
  });
}

function checkActivities(
  value: unknown,
  ids: Set<string>,
  people: Person[],
  days: WorkingDay[],
): Activity[] {
  const personIds = new Set(people.map((person) => person.id));
  const lessonIds = new Set(days.flatMap((day) => day.lessons.map((lesson) => lesson.id)));
  return asList(value, '"activities"').map((item, index) => {
    const place = t('activity {number}', { number: index + 1 });
    const source = asObject(item, place);
    const phase = PHASES.find((candidate) => candidate.id === source.phase);
    if (!phase) fail(t('the phase of {place}', { place }), 'is unknown');
    const { responsible } = source;
    const isKnown =
      responsible === null ||
      responsible === EVERYONE ||
      (typeof responsible === 'string' && personIds.has(responsible));
    if (!isKnown) fail(t('the responsible person of {place}', { place }), 'does not exist');
    return {
      id: asNewId(source.id, place, ids),
      phase: phase.id,
      label: asText(source.label, t('the visible ID of {place}', { place })),
      name: asText(source.name, t('the name of {place}', { place })),
      responsible: responsible as string | null,
      contributorIds: asReferences(
        source.contributorIds,
        t('the contributors of {place}', { place }),
        personIds,
      ),
      planned: asReferences(
        source.planned,
        t('the planned lessons of {place}', { place }),
        lessonIds,
      ),
      actual: asReferences(source.actual, t('the actual lessons of {place}', { place }), lessonIds),
    };
  });
}
