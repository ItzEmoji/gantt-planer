import { expect, test } from 'vitest';
import { createDemoProject } from '../domain/demo';
import { loadFromBrowser, saveToBrowser, type ProjectStorage } from './storage';

/** Imitates the local storage of a browser. */
function fakeStorage(): ProjectStorage & { items: Map<string, string> } {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  };
}

test('a saved project is restored completely', () => {
  const storage = fakeStorage();
  const project = createDemoProject();
  expect(saveToBrowser(storage, project)).toBeNull();
  expect(loadFromBrowser(storage)).toEqual({ project, problem: null });
});

test('the first visit has no project and no problem', () => {
  expect(loadFromBrowser(fakeStorage())).toEqual({ project: null, problem: null });
});

test('a full storage is reported', () => {
  const storage: ProjectStorage = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  expect(saveToBrowser(storage, createDemoProject())).toContain('Save a project file now');
});

test('damaged data is reported and kept', () => {
  const storage = fakeStorage();
  saveToBrowser(storage, createDemoProject());
  const [key] = storage.items.keys();
  storage.items.set(key ?? '', '{"formatVersion":1');
  expect(loadFromBrowser(storage).project).toBeNull();
  expect(loadFromBrowser(storage).problem).toContain('could not be read');
  expect([...storage.items.values()]).toHaveLength(2);
});
