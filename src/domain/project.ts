import { t } from '../language/language';
import { createId } from './ids';
import type { Lesson, Project, WorkingDay } from './types';

/** Start times that a new working day receives. */
export const DEFAULT_LESSON_TIMES = ['13:55', '14:45', '15:35'];

/** 0.75 hours are 45 minutes. */
export const DEFAULT_HOURS_PER_LESSON = 0.75;

/** Creates a project without people, days or activities. */
export function createEmptyProject(title = t('New IPERKA project')): Project {
  return {
    formatVersion: 1,
    title,
    hoursPerLesson: DEFAULT_HOURS_PER_LESSON,
    people: [],
    days: [],
    milestones: [],
    activities: [],
  };
}

/** Creates a working day with new identifiers for the day and its lessons. */
export function createDay(date: string, times: string[] = DEFAULT_LESSON_TIMES): WorkingDay {
  return { id: createId(), date, lessons: times.map((start) => ({ id: createId(), start })) };
}

/** Returns the lessons of all days in chronological order. */
export function allLessons(project: Project): Lesson[] {
  return project.days.flatMap((day) => day.lessons);
}
