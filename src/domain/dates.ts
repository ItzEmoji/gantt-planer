import { currentLanguage } from '../language/language';

/*
 * Calendar dates are strings such as "2026-11-05". Calculations use UTC, a time
 * without time zones or summer time, so a date can never shift by a day.
 */
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const GERMAN_WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toUtc(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

/** Turns a UTC point in time into a calendar date. */
export function fromUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Checks that a text is a date that exists, so "2026-02-29" is refused. */
export function isValidDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = toUtc(text);
  // JavaScript turns 30 February into 2 March. Comparing the texts reveals that.
  return !Number.isNaN(date.getTime()) && fromUtc(date) === text;
}

/** Checks that a text is a time between 00:00 and 23:59. */
export function isValidTime(text: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
}

/** Moves a date forwards, or backwards with a negative number. */
export function addDays(date: string, days: number): string {
  return fromUtc(new Date(toUtc(date).getTime() + days * DAY_IN_MS));
}

/** Returns the weekday, from 0 for Sunday to 6 for Saturday. */
export function weekdayOf(date: string): number {
  return toUtc(date).getUTCDay();
}

/**
 * Returns the calendar week according to ISO 8601. A week belongs to the year
 * that contains its Thursday, so 1 January can be in week 53 of the old year.
 */
export function isoWeek(date: string): number {
  const daysSinceMonday = (weekdayOf(date) + 6) % 7;
  const thursday = addDays(date, 3 - daysSinceMonday);
  const firstOfJanuary = `${thursday.slice(0, 4)}-01-01`;
  const dayOfYear = (toUtc(thursday).getTime() - toUtc(firstOfJanuary).getTime()) / DAY_IN_MS;
  return Math.floor(dayOfYear / 7) + 1;
}

/** Lists the same weekday of every week between two dates, both included. */
export function weeklyDates(weekday: number, from: string, to: string): string[] {
  const dates: string[] = [];
  let date = addDays(from, (weekday - weekdayOf(from) + 7) % 7);
  // Dates in this form are in chronological order when they are sorted as text.
  while (date <= to) {
    dates.push(date);
    date = addDays(date, 7);
  }
  return dates;
}

/** Formats a date for people: "Thu 5 Nov 2026" in English and "Do 5.11.2026" in German. */
export function formatDate(date: string): string {
  const [year = '', month = '', day = ''] = date.split('-');
  const weekday = weekdayOf(date);
  return currentLanguage() === 'de'
    ? `${GERMAN_WEEKDAYS[weekday]} ${Number(day)}.${Number(month)}.${year}`
    : `${WEEKDAYS[weekday]} ${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}
