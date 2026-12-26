import { expect, test } from 'vitest';
import { testProject } from '../../domain/testing';
import { barShape, buildTimeline } from './timeline';

test('milestones stand after their day', () => {
  const project = testProject([]);
  project.milestones = [{ id: 'm1', name: 'New year', afterDayId: 'd1' }];
  const timeline = buildTimeline(project);
  expect(timeline.map((segment) => segment.kind)).toEqual(['day', 'milestone', 'day']);
  const lastDay = timeline[2];
  expect(lastDay?.kind === 'day' && lastDay.lessons.map((lesson) => lesson.index)).toEqual([
    3, 4, 5,
  ]);
});

test('neighbouring lessons form one bar', () => {
  const lessons = testProject([]).days[0]?.lessons ?? [];
  const marked = new Set(['l1', 'l2']);
  expect(barShape(lessons, 0, marked)).toEqual({ startsHere: true, endsHere: false });
  expect(barShape(lessons, 1, marked)).toEqual({ startsHere: false, endsHere: true });
  expect(barShape(lessons, 2, marked)).toBeNull();
});
