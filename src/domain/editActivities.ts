import { createId } from './ids';
import { nextLabel } from './phases';
import type { Activity, PhaseId, Project } from './types';
import { t } from '../language/language';

/*
 * Every function in this file returns a changed copy and leaves the original
 * project untouched. Undo depends on this, because it returns to older copies.
 */

/** The part of an activity that is edited in the form. */
export type ActivityDetails = Pick<
  Activity,
  'phase' | 'label' | 'name' | 'responsible' | 'contributorIds'
>;

/** The two rows of an activity in the chart. */
export type Lane = 'planned' | 'actual';

/** Adds an activity without marked lessons at the end of its phase. */
export function addActivity(project: Project, details: ActivityDetails): Project {
  const activity: Activity = { ...details, id: createId(), planned: [], actual: [] };
  return { ...project, activities: [...project.activities, activity] };
}

/** Changes the details of an activity. A new phase puts it at the end of that phase. */
export function updateActivity(project: Project, id: string, details: ActivityDetails): Project {
  const current = project.activities.find((activity) => activity.id === id);
  if (!current) return project;
  const changed = { ...current, ...details };
  if (current.phase === changed.phase) {
    return {
      ...project,
      activities: project.activities.map((activity) => (activity.id === id ? changed : activity)),
    };
  }
  const others = project.activities.filter((activity) => activity.id !== id);
  return { ...project, activities: [...others, changed] };
}

/** Copies an activity with its planned lessons and puts the copy below it. */
export function duplicateActivity(project: Project, id: string): Project {
  const index = project.activities.findIndex((activity) => activity.id === id);
  const original = project.activities[index];
  if (!original) return project;
  const copy: Activity = {
    ...original,
    id: createId(),
    label: nextLabel(project.activities, original.phase),
    name: t('{name} (copy)', { name: original.name }),
    // The copied work has not been done yet.
    actual: [],
  };
  return { ...project, activities: project.activities.toSpliced(index + 1, 0, copy) };
}

/** Deletes an activity. */
export function removeActivity(project: Project, id: string): Project {
  return { ...project, activities: project.activities.filter((activity) => activity.id !== id) };
}

/** Lists the activities of one phase in their order. */
export function activitiesOf(project: Project, phase: PhaseId): Activity[] {
  return project.activities.filter((activity) => activity.phase === phase);
}

/** Moves an activity one place up (-1) or down (1) within its phase. */
export function moveActivity(project: Project, id: string, direction: -1 | 1): Project {
  const current = project.activities.find((activity) => activity.id === id);
  if (!current) return project;
  const siblings = activitiesOf(project, current.phase);
  const neighbour = siblings[siblings.indexOf(current) + direction];
  if (!neighbour) return project;
  return {
    ...project,
    activities: project.activities.map((activity) => {
      if (activity === current) return neighbour;
      return activity === neighbour ? current : activity;
    }),
  };
}

/** Marks or clears several lessons of an activity at once. */
export function setLessons(
  project: Project,
  id: string,
  lane: Lane,
  lessonIds: string[],
  marked: boolean,
): Project {
  return {
    ...project,
    activities: project.activities.map((activity) => {
      if (activity.id !== id) return activity;
      const others = activity[lane].filter((lessonId) => !lessonIds.includes(lessonId));
      return { ...activity, [lane]: marked ? [...others, ...lessonIds] : others };
    }),
  };
}
