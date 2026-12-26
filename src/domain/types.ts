/** The seven groups of activities, in the order in which they are shown. */
export type PhaseId =
  'inform' | 'plan' | 'decide' | 'realise' | 'check' | 'evaluate' | 'administration';

/** A member of the team. */
export interface Person {
  id: string;
  name: string;
}

/** One lesson of a working day. The start time has the form "13:55". */
export interface Lesson {
  id: string;
  start: string;
}

/** A day on which the team works. The date has the form "2026-11-05". */
export interface WorkingDay {
  id: string;
  date: string;
  lessons: Lesson[];
}

/** An important result, shown after the working day it follows. */
export interface Milestone {
  id: string;
  name: string;
  afterDayId: string;
}

/** Marks an activity for which the whole team is responsible. */
export const EVERYONE = 'everyone';

/** A piece of work. All connections use internal identifiers, never names. */
export interface Activity {
  id: string;
  phase: PhaseId;
  /** The visible ID, such as "R2". It is only a label and may be empty. */
  label: string;
  name: string;
  /** The ID of a person, EVERYONE, or null for nobody. */
  responsible: string | null;
  contributorIds: string[];
  /** IDs of the lessons in which the work is planned. */
  planned: string[];
  /** IDs of the lessons in which the work was done. */
  actual: string[];
}

/** Everything that belongs to one schedule. */
export interface Project {
  formatVersion: 1;
  title: string;
  hoursPerLesson: number;
  people: Person[];
  /** Always sorted by date. */
  days: WorkingDay[];
  milestones: Milestone[];
  activities: Activity[];
}
