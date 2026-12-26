import { describe, expect, test } from 'vitest';
import {
  addDays,
  formatDate,
  formatShortDate,
  isoWeek,
  isValidDate,
  isValidTime,
  weekdayOf,
  weeklyDates,
} from './dates';

test('only existing dates are valid', () => {
  expect(isValidDate('2026-11-05')).toBe(true);
  expect(isValidDate('2028-02-29')).toBe(true);
  expect(isValidDate('2026-02-29')).toBe(false);
  expect(isValidDate('2026-13-01')).toBe(false);
  expect(isValidDate('05.11.2026')).toBe(false);
});

test('only times of a day are valid', () => {
  expect(isValidTime('13:55')).toBe(true);
  expect(isValidTime('24:00')).toBe(false);
  expect(isValidTime('8:00')).toBe(false);
});

test('adding days works across months, leap days, years and summer time', () => {
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
});

describe('ISO calendar week', () => {
  test.each([
    ['2026-11-05', 45],
    ['2026-12-31', 53],
    ['2027-01-01', 53],
    ['2027-01-04', 1],
    ['2024-12-30', 1],
    ['2028-02-29', 9],
  ])('%s is in week %i', (date, week) => {
    expect(isoWeek(date)).toBe(week);
  });
});

test('weekly dates start with the first matching weekday and include the end', () => {
  const thursday = 4;
  expect(weeklyDates(thursday, '2026-12-22', '2027-01-07')).toEqual([
    '2026-12-24',
    '2026-12-31',
    '2027-01-07',
  ]);
  expect(weeklyDates(thursday, '2026-11-05', '2027-01-21')).toHaveLength(12);
  expect(weeklyDates(thursday, '2027-01-07', '2026-12-22')).toEqual([]);
});

test('dates are formatted for people', () => {
  expect(formatDate('2026-11-05')).toBe('Thu 5 Nov 2026');
  expect(formatShortDate('2027-01-21')).toBe('21 Jan');
  expect(weekdayOf('2026-11-05')).toBe(4);
});
