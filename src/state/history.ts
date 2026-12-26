import type { Project } from '../domain/types';

/** The current project with the versions before and after it. */
export interface History {
  past: Project[];
  present: Project;
  future: Project[];
}

/** Older versions are forgotten to limit the use of memory. */
const MAX_STEPS = 200;

/** Starts a history without any earlier version. */
export function startHistory(project: Project): History {
  return { past: [], present: project, future: [] };
}

/** Records a change. Versions that were undone before are lost. */
export function recordChange(history: History, project: Project): History {
  if (project === history.present) return history;
  return {
    past: [...history.past, history.present].slice(-MAX_STEPS),
    present: project,
    future: [],
  };
}

/** Goes back to the version before the last change. */
export function undo(history: History): History {
  const previous = history.past.at(-1);
  if (!previous) return history;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

/** Repeats the change that was undone last. */
export function redo(history: History): History {
  const [next, ...future] = history.future;
  if (!next) return history;
  return { past: [...history.past, history.present], present: next, future };
}
