import { describe, expect, test } from 'vitest';
import {
  availableHours,
  availableOnDay,
  dayHours,
  difference,
  formatHours,
  headcount,
  hoursPerPerson,
  personHours,
  phaseHours,
  reserve,
  teamHours,
  totalHours,
  unassignedHours,
} from './calculations';
import { createEmptyProject } from './project';
import { testActivity, testProject } from './testing';
import { EVERYONE } from './types';

const noah = 'noah';
const noahExample = 'noah-example';

describe('headcount', () => {
  test('everyone means the whole team, also when contributors are listed', () => {
    const activity = testActivity({ responsible: EVERYONE, contributorIds: [noah] });
    expect(headcount(activity, 4)).toBe(4);
    expect(headcount(activity, 0)).toBe(0);
  });

  test('a responsible person who is also a contributor counts once', () => {
    const activity = testActivity({ responsible: noah, contributorIds: [noah, noahExample] });
    expect(headcount(activity, 4)).toBe(2);
  });

  test('an activity without people counts as one person', () => {
    expect(headcount(testActivity({}), 4)).toBe(1);
  });
});

describe('hours of an activity', () => {
  const activity = testActivity({
    responsible: noah,
    contributorIds: [noahExample],
    planned: ['l1', 'l2'],
    actual: ['l1', 'l2', 'l4'],
  });
  const project = testProject([activity]);

  test('depend on the number of lessons', () => {
    expect(hoursPerPerson(project, activity)).toEqual({ planned: 1.5, actual: 2.25 });
    expect(difference(hoursPerPerson(project, activity))).toBe(0.75);
  });

  test('are multiplied by the headcount for the team', () => {
    expect(teamHours(project, activity)).toEqual({ planned: 3, actual: 4.5 });
  });
});

describe('totals', () => {
  const project = testProject([
    testActivity({ id: 'a1', phase: 'inform', responsible: EVERYONE, planned: ['l1'] }),
    testActivity({
      id: 'a2',
      phase: 'plan',
      responsible: noahExample,
      contributorIds: [noahExample],
      planned: ['l2', 'l3', 'l4'],
      actual: ['l4'],
    }),
    testActivity({ id: 'a3', phase: 'plan', planned: ['l5', 'l6'] }),
  ]);
  const [newYearsEve, january] = project.days;

  test('per phase', () => {
    expect(phaseHours(project, 'inform')).toEqual({ planned: 1.5, actual: 0 });
    expect(phaseHours(project, 'plan')).toEqual({ planned: 3.75, actual: 0.75 });
    expect(phaseHours(project, 'check')).toEqual({ planned: 0, actual: 0 });
  });

  test('per person, although one name is contained in the other', () => {
    expect(personHours(project, noah)).toEqual({ planned: 0.75, actual: 0 });
    expect(personHours(project, noahExample)).toEqual({ planned: 3, actual: 0.75 });
  });

  test('per day, across the new year', () => {
    expect(newYearsEve && dayHours(project, newYearsEve)).toEqual({ planned: 3, actual: 0 });
    expect(january && dayHours(project, january)).toEqual({ planned: 2.25, actual: 0.75 });
    expect(january && availableOnDay(project, january)).toBe(4.5);
  });

  test('of the whole project', () => {
    expect(totalHours(project)).toEqual({ planned: 5.25, actual: 0.75 });
    expect(unassignedHours(project)).toEqual({ planned: 1.5, actual: 0 });
    expect(availableHours(project)).toBe(9);
    expect(reserve(project)).toEqual({ planned: 3.75, actual: 8.25 });
  });
});

test('a project without people and lessons has only zeros', () => {
  const project = createEmptyProject();
  project.activities = [testActivity({ responsible: EVERYONE })];
  expect(totalHours(project)).toEqual({ planned: 0, actual: 0 });
  expect(availableHours(project)).toBe(0);
  expect(reserve(project)).toEqual({ planned: 0, actual: 0 });
});

test('the reserve is negative when there is more work than time', () => {
  const project = testProject([
    testActivity({
      id: 'a1',
      responsible: EVERYONE,
      planned: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'],
    }),
    testActivity({ id: 'a2', responsible: noah, planned: ['l1'] }),
  ]);
  expect(reserve(project).planned).toBe(-0.75);
});

test('hours are shown with at most two decimals', () => {
  expect(formatHours(15.75)).toBe('15.75');
  expect(formatHours(0.1 + 0.2)).toBe('0.3');
  expect(formatHours(-38.25)).toBe('−38.25');
  expect(formatHours(-0.0001)).toBe('0');
});
