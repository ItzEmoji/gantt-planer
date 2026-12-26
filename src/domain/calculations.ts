import { allLessons } from './project';
import { EVERYONE, type Activity, type PhaseId, type Project, type WorkingDay } from './types';

/** A pair of hours: what was planned and what was actually worked. */
export interface Hours {
  planned: number;
  actual: number;
}

/** Counts the people who work on an activity. */
export function headcount(activity: Activity, teamSize: number): number {
  if (activity.responsible === EVERYONE) return teamSize;
  const people = new Set(activity.contributorIds);
  if (activity.responsible) people.add(activity.responsible);
  // An activity without any assignment still needs one person to do it.
  return Math.max(1, people.size);
}

/** Tells whether a person works on an activity in any role. */
export function isInvolved(activity: Activity, personId: string): boolean {
  return (
    activity.responsible === EVERYONE ||
    activity.responsible === personId ||
    activity.contributorIds.includes(personId)
  );
}

/** Tells whether nobody has been assigned to an activity. */
export function isUnassigned(activity: Activity): boolean {
  return activity.responsible === null && activity.contributorIds.length === 0;
}

/** Hours that each person spends on an activity. */
export function hoursPerPerson(project: Project, activity: Activity): Hours {
  return {
    planned: activity.planned.length * project.hoursPerLesson,
    actual: activity.actual.length * project.hoursPerLesson,
  };
}

/** Hours of an activity for all its people together. */
export function teamHours(project: Project, activity: Activity): Hours {
  const people = headcount(activity, project.people.length);
  const hours = hoursPerPerson(project, activity);
  return { planned: hours.planned * people, actual: hours.actual * people };
}

/** Actual minus planned. A positive result means that more time was needed. */
export function difference(hours: Hours): number {
  return hours.actual - hours.planned;
}

function sum(list: Hours[]): Hours {
  return {
    planned: list.reduce((total, hours) => total + hours.planned, 0),
    actual: list.reduce((total, hours) => total + hours.actual, 0),
  };
}

/** Team hours of the whole project. */
export function totalHours(project: Project): Hours {
  return sum(project.activities.map((activity) => teamHours(project, activity)));
}

/** Team hours of one phase. */
export function phaseHours(project: Project, phase: PhaseId): Hours {
  const activities = project.activities.filter((activity) => activity.phase === phase);
  return sum(activities.map((activity) => teamHours(project, activity)));
}

/** Hours of one person. Every activity counts once, whatever the person's role. */
export function personHours(project: Project, personId: string): Hours {
  const activities = project.activities.filter((activity) => isInvolved(activity, personId));
  return sum(activities.map((activity) => hoursPerPerson(project, activity)));
}

/** Team hours of activities to which nobody has been assigned. */
export function unassignedHours(project: Project): Hours {
  return sum(project.activities.filter(isUnassigned).map((item) => teamHours(project, item)));
}

/** Team hours on one working day. */
export function dayHours(project: Project, day: WorkingDay): Hours {
  const lessonIds = new Set(day.lessons.map((lesson) => lesson.id));
  const onThisDay = (ids: string[]) => ids.filter((id) => lessonIds.has(id));
  return sum(
    project.activities.map((activity) =>
      teamHours(project, {
        ...activity,
        planned: onThisDay(activity.planned),
        actual: onThisDay(activity.actual),
      }),
    ),
  );
}

/** Time that the whole team has on one working day. */
export function availableOnDay(project: Project, day: WorkingDay): number {
  return day.lessons.length * project.hoursPerLesson * project.people.length;
}

/** Time that the whole team has during the project. */
export function availableHours(project: Project): number {
  return allLessons(project).length * project.hoursPerLesson * project.people.length;
}

/** Time that is left. A negative reserve means more work than time. */
export function reserve(project: Project): Hours {
  const available = availableHours(project);
  const total = totalHours(project);
  return { planned: available - total.planned, actual: available - total.actual };
}

/** Formats hours with at most two decimals, for example "15.75". */
export function formatHours(hours: number): string {
  // Adding 0 turns "-0" into "0".
  const rounded = Math.round(hours * 100) / 100 + 0;
  return String(rounded).replace('-', '−');
}
