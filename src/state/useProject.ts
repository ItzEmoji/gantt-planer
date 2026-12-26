import { useState } from 'react';
import type { Project } from '../domain/types';
import type { Text } from '../language/language';
import { recordChange, redo, startHistory, undo, type History } from './history';
import { loadFromBrowser, saveToBrowser, type ProjectStorage } from './storage';

/** The current project and everything that can be done with it. */
export interface ProjectControls {
  /** Null until the user has created or opened a project. */
  project: Project | null;
  canUndo: boolean;
  canRedo: boolean;
  /** A message when the automatic copy in the browser could not be saved. */
  saveProblem: Text | null;
  /** A message when the copy from the last visit could not be read. */
  loadProblem: Text | null;
  /** Applies one change. The function receives the current project. */
  change: (edit: (project: Project) => Project) => void;
  /** Replaces the whole project. This can be undone like any other change. */
  replace: (project: Project) => void;
  undo: () => void;
  redo: () => void;
}

// Browsers can block the storage. Then even reading "window.localStorage" fails,
// so it is only touched inside functions whose callers expect a failure.
const browserStorage: ProjectStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => {
    window.localStorage.setItem(key, value);
  },
};

/** Connects the project, its history and the automatic copy in the browser. */
export function useProject(): ProjectControls {
  const [saved] = useState(() => loadFromBrowser(browserStorage));
  const [history, setHistory] = useState<History | null>(() =>
    saved.project ? startHistory(saved.project) : null,
  );
  const [saveProblem, setSaveProblem] = useState<Text | null>(null);

  function show(next: History) {
    if (next === history) return;
    setHistory(next);
    setSaveProblem(saveToBrowser(browserStorage, next.present));
  }

  return {
    project: history?.present ?? null,
    canUndo: Boolean(history?.past.length),
    canRedo: Boolean(history?.future.length),
    saveProblem,
    loadProblem: history ? null : saved.problem,
    change: (edit) => {
      if (history) show(recordChange(history, edit(history.present)));
    },
    replace: (project) => {
      show(history ? recordChange(history, project) : startHistory(project));
    },
    undo: () => {
      if (history) show(undo(history));
    },
    redo: () => {
      if (history) show(redo(history));
    },
  };
}
