import type { Project } from '../domain/types';
import type { Text } from '../language/language';
import { parseProject, serializeProject } from '../files/projectFile';

const KEY = 'iperka-schedule-planner.project';
const DAMAGED_KEY = 'iperka-schedule-planner.damaged';

/** The part of the browser's local storage that is needed here. */
export type ProjectStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** The project from the last visit, or a message if it could not be read. */
export interface SavedProject {
  project: Project | null;
  problem: Text | null;
}

/** Saves the project in the browser. Returns a message if that fails. */
export function saveToBrowser(storage: ProjectStorage, project: Project): Text | null {
  try {
    storage.setItem(KEY, serializeProject(project));
    return null;
  } catch {
    // The storage can be full, or switched off in the settings of the browser.
    return 'Your changes could not be saved in this browser. The storage may be full or blocked. Save a project file now, so that you do not lose your work.';
  }
}

/** Reads the project that was saved during the last visit. */
export function loadFromBrowser(storage: ProjectStorage): SavedProject {
  let text: string | null = null;
  try {
    text = storage.getItem(KEY);
    return { project: text ? parseProject(text) : null, problem: null };
  } catch {
    keepDamagedCopy(storage, text);
    return {
      project: null,
      problem:
        'The project saved in this browser could not be read. Open your last project file to continue.',
    };
  }
}

/** Keeps unreadable data, because the next project would overwrite it. */
function keepDamagedCopy(storage: ProjectStorage, text: string | null) {
  if (!text) return;
  try {
    storage.setItem(DAMAGED_KEY, text);
  } catch {
    // Nothing more can be done. The user is already told about the problem.
  }
}
