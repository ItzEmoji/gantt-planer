import { t } from '../language/language';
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
  return [label, name || t('Activity without a name')].filter(Boolean).join(' ');
}

function overbookedDays(project: Project): Warning[] {
  return project.days.flatMap((day) => {
    const { planned } = dayHours(project, day);
    const available = availableOnDay(project, day);
    // The small tolerance hides rounding errors such as 0.30000000000000004.
    if (planned <= available + 1e-9) return [];
    return {
      kind: 'day-overbooked' as const,
      message: t('{date}: {planned} h are planned, but the team has only {available} h.', {
        date: formatDate(day.date),
        planned: formatHours(planned),
        available: formatHours(available),
      }),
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
          message: t(
            '{person} is planned for {count} activities at the same time on {date}, {time}: {activities}.',
            {
              person: person.name,
              count: sameTime.length,
              date: formatDate(day.date),
              time: lesson.start,
              activities: sameTime.map(describeActivity).join(', '),
            },
          ),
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
      message: t('{activity}: nobody is responsible.', { activity: describeActivity(activity) }),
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
        message: t('{activity}: took {hours} h per person longer than planned.', {
          activity: describeActivity(activity),
          hours: formatHours(extra),
        }),
        activityIds: [activity.id],
      };
    });
}
