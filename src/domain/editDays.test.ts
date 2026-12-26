import { describe, expect, test } from 'vitest';
import {
  addDays,
  addLesson,
  addMilestone,
  changeDate,
  changeLessonTime,
  removeDay,
  removeLesson,
  removeMilestone,
  updateMilestone,
  usageOf,
} from './editDays';
import { testActivity, testProject } from './testing';

const project = testProject([
  testActivity({ id: 'a1', planned: ['l1', 'l4'], actual: ['l1'] }),
  testActivity({ id: 'a2', planned: ['l1', 'l2'] }),
]);
project.milestones = [{ id: 'm1', name: 'New year', afterDayId: 'd1' }];

test('new days are sorted and existing dates are left out', () => {
  const changed = addDays(project, ['2027-01-14', '2026-12-31', '2027-01-01', '2027-01-14']);
  expect(changed.days.map((day) => day.date)).toEqual([
    '2026-12-31',
    '2027-01-01',
    '2027-01-07',
    '2027-01-14',
  ]);
  expect(changed.days[0]?.id).toBe('d1');
});

describe('moving a day', () => {
  test('keeps the marked lessons and sorts the days', () => {
    const changed = changeDate(project, 'd1', '2027-02-01');
    expect(changed.days.map((day) => day.id)).toEqual(['d2', 'd1']);
    expect(changed.activities).toEqual(project.activities);
  });

  test('to a date that is taken changes nothing', () => {
    expect(changeDate(project, 'd1', '2027-01-07')).toBe(project);
  });
});

test('lessons can be added, moved and deleted', () => {
  expect(addLesson(project, 'd1', '16:25').days[0]?.lessons).toHaveLength(4);
  expect(changeLessonTime(project, 'l1', '08:00').days[0]?.lessons[0]).toEqual({
    id: 'l1',
    start: '08:00',
  });
  const changed = removeLesson(project, 'l1');
  expect(changed.activities.map((activity) => activity.planned)).toEqual([['l4'], ['l2']]);
});

test('lessons are sorted by their start time', () => {
  const times = (changed: typeof project) => changed.days[0]?.lessons.map((lesson) => lesson.start);
  expect(times(addLesson(project, 'd1', '08:00'))).toEqual(['08:00', '13:55', '14:45', '15:35']);
  expect(times(changeLessonTime(project, 'l1', '15:00'))).toEqual(['14:45', '15:00', '15:35']);
});

test('the last lesson of a day stays', () => {
  const oneLeft = removeLesson(removeLesson(project, 'l1'), 'l2');
  expect(removeLesson(oneLeft, 'l3').days[0]?.lessons).toHaveLength(1);
});

test('the marks of a day are counted before it is deleted', () => {
  expect(usageOf(project, ['l1', 'l2', 'l3'])).toEqual({ planned: 3, actual: 1 });
});

describe('deleting a day', () => {
  test('removes its marks and moves its milestone to a neighbour', () => {
    const changed = removeDay(project, 'd1');
    expect(changed.activities.map((activity) => activity.planned)).toEqual([['l4'], []]);
    expect(changed.milestones).toEqual([{ id: 'm1', name: 'New year', afterDayId: 'd2' }]);
  });

  test('deletes the milestones when no day is left', () => {
    const changed = removeDay(removeDay(project, 'd1'), 'd2');
    expect(changed.days).toEqual([]);
    expect(changed.milestones).toEqual([]);
  });
});

test('milestones can be added, changed and deleted', () => {
  const added = addMilestone(project, ' Done ', 'd2');
  expect(added.milestones.at(-1)).toMatchObject({ name: 'Done', afterDayId: 'd2' });
  expect(updateMilestone(project, 'm1', { afterDayId: 'd2' }).milestones[0]).toMatchObject({
    name: 'New year',
    afterDayId: 'd2',
  });
  expect(removeMilestone(project, 'm1').milestones).toEqual([]);
});
