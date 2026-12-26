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
      'This file is not a complete project file. It may be damaged. ' +
        'Choose another copy, or import your exported Excel file instead.',
    );
  }
  return checkProject(data);
}

type Fields = Record<string, unknown>;

/** Stops with a message that names the exact place of the problem. */
function fail(place: string, problem: string): never {
  throw new FileError(
    `This project file cannot be opened: ${place} ${problem}. ` +
      'Your current project was not changed. Choose another copy of the file.',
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
  const id = asText(value, `the ID of ${place}`);
  if (id === '' || id === EVERYONE || usedIds.has(id)) {
    fail(`the ID of ${place}`, 'is empty or used twice');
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
  const source = asObject(data, 'the file');
  if (source.formatVersion === undefined) {
    throw new FileError(
      'This file was not saved by the IPERKA Schedule Planner. ' +
        'Choose a project file that ends in ".iperka.json".',
    );
  }
  if (source.formatVersion !== 1) {
    throw new FileError(
      `This file uses format version ${String(source.formatVersion)}, but this application ` +
        'only knows version 1. Open it with the latest version of the application.',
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
    const place = `person ${index + 1}`;
    const source = asObject(item, place);
    const name = asText(source.name, `the name of ${place}`);
    if (personNameProblem(name, people)) {
      fail(`the name of ${place}`, 'is empty, not allowed or used twice');
    }
    people.push({ id: asNewId(source.id, place, ids), name });
  });
  return people;
}

function checkDays(value: unknown, ids: Set<string>): WorkingDay[] {
  const dates = new Set<string>();
  const days = asList(value, '"days"').map((item, index): WorkingDay => {
    const place = `working day ${index + 1}`;
    const source = asObject(item, place);
    const date = asText(source.date, `the date of ${place}`);
    if (!isValidDate(date) || dates.has(date)) {
      fail(`the date of ${place}`, 'does not exist or is used twice');
    }
    dates.add(date);
    const lessons = asList(source.lessons, `the lessons of ${place}`).map((entry): Lesson => {
      const lesson = asObject(entry, `a lesson of ${place}`);
      const start = asText(lesson.start, `a start time of ${place}`);
      if (!isValidTime(start)) fail(`a start time of ${place}`, 'is not a time such as 13:55');
      return { id: asNewId(lesson.id, `a lesson of ${place}`, ids), start };
    });
    if (lessons.length === 0) fail(place, 'has no lessons');
    return { id: asNewId(source.id, place, ids), date, lessons };
  });
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

function checkMilestones(value: unknown, ids: Set<string>, days: WorkingDay[]): Milestone[] {
  return asList(value, '"milestones"').map((item, index) => {
    const place = `milestone ${index + 1}`;
    const source = asObject(item, place);
    const afterDayId = asText(source.afterDayId, `the day of ${place}`);
    if (!days.some((day) => day.id === afterDayId)) fail(`the day of ${place}`, 'does not exist');
    return {
      id: asNewId(source.id, place, ids),
      name: asText(source.name, `the name of ${place}`),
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
    const place = `activity ${index + 1}`;
    const source = asObject(item, place);
    const phase = PHASES.find((candidate) => candidate.id === source.phase);
    if (!phase) fail(`the phase of ${place}`, 'is unknown');
    const { responsible } = source;
    const isKnown =
      responsible === null ||
      responsible === EVERYONE ||
      (typeof responsible === 'string' && personIds.has(responsible));
    if (!isKnown) fail(`the responsible person of ${place}`, 'does not exist');
    return {
      id: asNewId(source.id, place, ids),
      phase: phase.id,
      label: asText(source.label, `the visible ID of ${place}`),
      name: asText(source.name, `the name of ${place}`),
      responsible: responsible as string | null,
      contributorIds: asReferences(
        source.contributorIds,
        `the contributors of ${place}`,
        personIds,
      ),
      planned: asReferences(source.planned, `the planned lessons of ${place}`, lessonIds),
      actual: asReferences(source.actual, `the actual lessons of ${place}`, lessonIds),
    };
  });
}
