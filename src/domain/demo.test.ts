import { expect, test } from 'vitest';
import { createDemoProject } from './demo';
import { allLessons } from './project';

test('every marked lesson of the demo project exists', () => {
  const project = createDemoProject();
  const existing = new Set(allLessons(project).map((lesson) => lesson.id));
  const marked = project.activities.flatMap((activity) => [
    ...activity.planned,
    ...activity.actual,
  ]);
  expect(marked.length).toBeGreaterThan(0);
  expect(marked.every((id) => existing.has(id))).toBe(true);
  expect(existing.size).toBe(30);
});
