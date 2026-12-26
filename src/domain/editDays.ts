import { createId } from './ids';
import { createDay } from './project';
import type { Milestone, Project, WorkingDay } from './types';

function sortDays(days: WorkingDay[]): WorkingDay[] {
  return days.toSorted((a, b) => a.date.localeCompare(b.date));
}

/** Adds working days. Dates that already exist are left out. */
export function addDays(project: Project, dates: string[], times?: string[]): Project {
  const existing = new Set(project.days.map((day) => day.date));
  const newDates = [...new Set(dates)].filter((date) => !existing.has(date));
  const newDays = newDates.map((date) => createDay(date, times));
  return { ...project, days: sortDays([...project.days, ...newDays]) };
}

/** Moves a day to another date and keeps its marked lessons. */
export function changeDate(project: Project, dayId: string, date: string): Project {
  if (project.days.some((day) => day.date === date)) return project;
  const days = project.days.map((day) => (day.id === dayId ? { ...day, date } : day));
  return { ...project, days: sortDays(days) };
}

/** Changes one start time. */
export function changeLessonTime(project: Project, lessonId: string, start: string): Project {
  return changeLessons(project, (day) =>
    day.lessons.map((lesson) => (lesson.id === lessonId ? { ...lesson, start } : lesson)),
  );
}

/** Adds a lesson to a day. Lessons are always in chronological order. */
export function addLesson(project: Project, dayId: string, start: string): Project {
  return changeLessons(project, (day) =>
    day.id === dayId ? [...day.lessons, { id: createId(), start }] : day.lessons,
  );
}

/** Deletes a lesson and its marks. The last lesson of a day always stays. */
export function removeLesson(project: Project, lessonId: string): Project {
  return removeMarksWithoutLesson(
    changeLessons(project, (day) =>
      day.lessons.length > 1 ? day.lessons.filter((lesson) => lesson.id !== lessonId) : day.lessons,
    ),
  );
}

function changeLessons(
  project: Project,
  change: (day: WorkingDay) => WorkingDay['lessons'],
): Project {
  const days = project.days.map((day) => ({
    ...day,
    lessons: change(day).toSorted((a, b) => a.start.localeCompare(b.start)),
  }));
  return { ...project, days };
}

function removeMarksWithoutLesson(project: Project): Project {
  const existing = new Set(project.days.flatMap((day) => day.lessons.map((lesson) => lesson.id)));
  const keep = (ids: string[]) => ids.filter((id) => existing.has(id));
  return {
    ...project,
    activities: project.activities.map((activity) => ({
      ...activity,
      planned: keep(activity.planned),
      actual: keep(activity.actual),
    })),
  };
}

/** What a user loses when lessons are deleted. */
export interface LessonUsage {
  planned: number;
  actual: number;
}

/** Counts the marks of some lessons in all activities. */
export function usageOf(project: Project, lessonIds: string[]): LessonUsage {
  const count = (ids: string[]) => ids.filter((id) => lessonIds.includes(id)).length;
  return {
    planned: project.activities.reduce((sum, activity) => sum + count(activity.planned), 0),
    actual: project.activities.reduce((sum, activity) => sum + count(activity.actual), 0),
  };
}

/**
 * Deletes a day and its marks. Its milestones move to the day before, or to the
 * next day if there is none. Without any other day, they are deleted too.
 */
export function removeDay(project: Project, dayId: string): Project {
  const index = project.days.findIndex((day) => day.id === dayId);
  const neighbour = project.days[index - 1] ?? project.days[index + 1];
  const milestones = project.milestones.flatMap((milestone) => {
    if (milestone.afterDayId !== dayId) return milestone;
    return neighbour ? { ...milestone, afterDayId: neighbour.id } : [];
  });
  const days = project.days.filter((day) => day.id !== dayId);
  return removeMarksWithoutLesson({ ...project, days, milestones });
}

/** Adds a milestone after a working day. */
export function addMilestone(project: Project, name: string, afterDayId: string): Project {
  const milestone = { id: createId(), name: name.trim(), afterDayId };
  return { ...project, milestones: [...project.milestones, milestone] };
}

/** Changes the name or the day of a milestone. */
export function updateMilestone(
  project: Project,
  id: string,
  change: Partial<Omit<Milestone, 'id'>>,
): Project {
  return {
    ...project,
    milestones: project.milestones.map((milestone) =>
      milestone.id === id ? { ...milestone, ...change } : milestone,
    ),
  };
}

/** Deletes a milestone. */
export function removeMilestone(project: Project, id: string): Project {
  return { ...project, milestones: project.milestones.filter((milestone) => milestone.id !== id) };
}
