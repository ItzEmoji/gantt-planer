import { expect, test } from 'vitest';
import { allLessons, createDay, createEmptyProject } from './project';

test('an empty project uses lessons of 45 minutes', () => {
  expect(createEmptyProject()).toMatchObject({ hoursPerLesson: 0.75, people: [], activities: [] });
});

test('a new day starts with three lessons that have their own identifiers', () => {
  const day = createDay('2026-11-05');
  expect(day.lessons.map((lesson) => lesson.start)).toEqual(['13:55', '14:45', '15:35']);
  expect(new Set(day.lessons.map((lesson) => lesson.id)).size).toBe(3);
});

test('lessons are listed day by day', () => {
  const project = createEmptyProject();
  project.days = [createDay('2026-11-05', ['08:00']), createDay('2026-11-12', ['09:00', '10:00'])];
  expect(allLessons(project).map((lesson) => lesson.start)).toEqual(['08:00', '09:00', '10:00']);
});
