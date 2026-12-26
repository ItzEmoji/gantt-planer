import type { Lesson, Milestone, Project, WorkingDay } from '../../domain/types';

/** One lesson with its position in the whole project. */
export interface TimelineLesson extends Lesson {
  index: number;
  day: WorkingDay;
  isFirstOfDay: boolean;
}

/** A part of the time axis: the lessons of one day, or a milestone. */
export type Segment =
  | { kind: 'day'; day: WorkingDay; lessons: TimelineLesson[] }
  | { kind: 'milestone'; milestone: Milestone };

/** Puts days and milestones into the order in which the chart shows them. */
export function buildTimeline(project: Project): Segment[] {
  let index = 0;
  return project.days.flatMap((day): Segment[] => {
    const lessons = day.lessons.map((lesson, position) => ({
      ...lesson,
      index: index++,
      day,
      isFirstOfDay: position === 0,
    }));
    const milestones = project.milestones.filter((milestone) => milestone.afterDayId === day.id);
    return [
      { kind: 'day', day, lessons },
      ...milestones.map((milestone) => ({ kind: 'milestone' as const, milestone })),
    ];
  });
}

/** How a marked lesson connects to its neighbours of the same day. */
export interface BarShape {
  startsHere: boolean;
  endsHere: boolean;
}

/** Joins neighbouring lessons of a day into one bar. Returns null if unmarked. */
export function barShape(
  lessons: Lesson[],
  position: number,
  marked: ReadonlySet<string>,
): BarShape | null {
  const isMarked = (lesson: Lesson | undefined) => lesson !== undefined && marked.has(lesson.id);
  if (!isMarked(lessons[position])) return null;
  return {
    startsHere: !isMarked(lessons[position - 1]),
    endsHere: !isMarked(lessons[position + 1]),
  };
}
