import { availableOnDay, dayHours, formatHours, isInvolved } from './calculations';
import { formatDate } from './dates';
import type { Project } from './types';

/** The four situations that deserve attention but are allowed. */
export type WarningKind =
  'day-overbooked' | 'person-double-booked' | 'no-responsible' | 'over-plan';

/** A note for the user. It never prevents an action. */
export interface Warning {
  kind: WarningKind;
  message: string;
  /** Activities that the note is about. */
  activityIds: string[];
}

/** Collects all warnings of a project. */
export function findWarnings(project: Project): Warning[] {
  return [
    ...overbookedDays(project),
    ...doubleBookedPeople(project),
    ...activitiesWithoutResponsible(project),
    ...activitiesOverPlan(project),
  ];
}

function describeActivity({ label, name }: { label: string; name: string }): string {
  return [label, name || 'Activity without a name'].filter(Boolean).join(' ');
}

function overbookedDays(project: Project): Warning[] {
  return project.days.flatMap((day) => {
    const { planned } = dayHours(project, day);
    const available = availableOnDay(project, day);
    // The small tolerance hides rounding errors such as 0.30000000000000004.
    if (planned <= available + 1e-9) return [];
    return {
      kind: 'day-overbooked' as const,
      message:
        `${formatDate(day.date)}: ${formatHours(planned)} h are planned, ` +
        `but the team has only ${formatHours(available)} h.`,
      activityIds: [],
    };
  });
}

function doubleBookedPeople(project: Project): Warning[] {
  const warnings: Warning[] = [];
  for (const person of project.people) {
    const activities = project.activities.filter((activity) => isInvolved(activity, person.id));
    for (const day of project.days) {
      for (const lesson of day.lessons) {
        const sameTime = activities.filter((activity) => activity.planned.includes(lesson.id));
        if (sameTime.length < 2) continue;
        warnings.push({
          kind: 'person-double-booked',
          message:
            `${person.name} is planned for ${sameTime.length} activities at the same time on ` +
            `${formatDate(day.date)}, ${lesson.start}: ${sameTime.map(describeActivity).join(', ')}.`,
          activityIds: sameTime.map((activity) => activity.id),
        });
      }
    }
  }
  return warnings;
}

function activitiesWithoutResponsible(project: Project): Warning[] {
  return project.activities
    .filter((activity) => activity.responsible === null)
    .map((activity) => ({
      kind: 'no-responsible',
      message: `${describeActivity(activity)}: nobody is responsible.`,
      activityIds: [activity.id],
    }));
}

function activitiesOverPlan(project: Project): Warning[] {
  return project.activities
    .filter((activity) => activity.actual.length > activity.planned.length)
    .map((activity) => {
      const extra = (activity.actual.length - activity.planned.length) * project.hoursPerLesson;
      return {
        kind: 'over-plan',
        message: `${describeActivity(activity)}: took ${formatHours(extra)} h per person longer than planned.`,
        activityIds: [activity.id],
      };
    });
}
