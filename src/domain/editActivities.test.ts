import { describe, expect, test } from 'vitest';
import {
  activitiesOf,
  addActivity,
  duplicateActivity,
  moveActivity,
  removeActivity,
  setLessons,
  updateActivity,
} from './editActivities';
import { testActivity, testProject } from './testing';

const project = testProject([
  testActivity({ id: 'a1', label: 'I1', name: 'First', planned: ['l1'], actual: ['l1'] }),
  testActivity({ id: 'p1', label: 'P1', name: 'Plan', phase: 'plan' }),
  testActivity({ id: 'a2', label: 'I2', name: 'Second' }),
]);
const names = (changed: typeof project) => changed.activities.map((activity) => activity.name);

test('a new activity starts without lessons', () => {
  const changed = addActivity(project, {
    phase: 'check',
    label: 'C1',
    name: 'Test',
    responsible: null,
    contributorIds: [],
  });
  expect(changed.activities.at(-1)).toMatchObject({ name: 'Test', planned: [], actual: [] });
  expect(project.activities).toHaveLength(3);
});

describe('changing an activity', () => {
  const details = { label: 'X', name: 'New', responsible: 'noah', contributorIds: [] };

  test('keeps its place and its lessons', () => {
    const changed = updateActivity(project, 'a1', { ...details, phase: 'inform' });
    expect(names(changed)).toEqual(['New', 'Plan', 'Second']);
    expect(changed.activities[0]).toMatchObject({ id: 'a1', planned: ['l1'], actual: ['l1'] });
  });

  test('moves it to the end of another phase', () => {
    const changed = updateActivity(project, 'a1', { ...details, phase: 'plan' });
    expect(activitiesOf(changed, 'plan').map((activity) => activity.name)).toEqual(['Plan', 'New']);
  });
});

test('a copy keeps the plan but not the work that was done', () => {
  const copy = duplicateActivity(project, 'a1').activities[1];
  expect(copy).toMatchObject({ label: 'I3', name: 'First (copy)', planned: ['l1'], actual: [] });
  expect(copy?.id).not.toBe('a1');
});

test('activities move only within their phase', () => {
  expect(names(moveActivity(project, 'a1', 1))).toEqual(['Second', 'Plan', 'First']);
  expect(moveActivity(project, 'a1', -1)).toBe(project);
  expect(moveActivity(project, 'p1', 1)).toBe(project);
});

test('an activity can be deleted', () => {
  expect(names(removeActivity(project, 'p1'))).toEqual(['First', 'Second']);
});

test('lessons are marked once and cleared again', () => {
  const marked = setLessons(project, 'a1', 'planned', ['l1', 'l2'], true);
  expect(marked.activities[0]?.planned).toEqual(['l1', 'l2']);
  expect(marked.activities[0]?.actual).toEqual(['l1']);
  const cleared = setLessons(marked, 'a1', 'planned', ['l1'], false);
  expect(cleared.activities[0]?.planned).toEqual(['l2']);
});
