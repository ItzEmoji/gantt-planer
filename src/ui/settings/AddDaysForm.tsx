import { useState, type FormEvent } from 'react';
import { formatDate, isValidDate, isValidTime, weekdayOf, weeklyDates } from '../../domain/dates';
import { addDays } from '../../domain/editDays';
import { DEFAULT_LESSON_TIMES } from '../../domain/project';
import { t, type Text } from '../../language/language';
import type { SettingsProps } from './SettingsView';

const WEEKDAYS: Text[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** Reads "13:55, 14:45" as a sorted list. Returns null if a time is wrong. */
function readTimes(text: string): string[] | null {
  const times = text
    .split(',')
    .map((time) => time.trim().padStart(5, '0'))
    .sort();
  const areValid = times.every(isValidTime) && new Set(times).size === times.length;
  return areValid ? times : null;
}

/** Adds one day, or the same weekday of several weeks. */
export function AddDaysForm({ project, change }: SettingsProps) {
  const [from, setFrom] = useState('');
  const [until, setUntil] = useState('');
  const [times, setTimes] = useState(DEFAULT_LESSON_TIMES.join(', '));
  const [excluded, setExcluded] = useState<string[]>([]);
  const [problem, setProblem] = useState<string | null>(null);

  const existing = new Set(project.days.map((day) => day.date));
  const candidates = findDates(from, until).filter((date) => !existing.has(date));
  const dates = candidates.filter((date) => !excluded.includes(date));

  function add(event: FormEvent) {
    event.preventDefault();
    const lessonTimes = readTimes(times);
    if (!isValidDate(from)) setProblem(t('Choose the date of the first day.'));
    else if (until !== '' && until < from) {
      setProblem(t('The last day is before the first day. Choose a later date.'));
    } else if (!lessonTimes) {
      setProblem(t('Enter different start times separated by commas, for example 13:55, 14:45.'));
    } else if (dates.length === 0) {
      setProblem(t('These days are already in the project or not selected.'));
    } else {
      change((current) => addDays(current, dates, lessonTimes));
      setProblem(null);
      setFrom('');
      setUntil('');
      setExcluded([]);
    }
  }

  return (
    <form className="add-days" onSubmit={add} noValidate>
      <h3>{t('Add working days')}</h3>
      <div className="field-row">
        <label className="field">
          {t('First day')}
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label className="field">
          {t('Repeat every week until (optional)')}
          <input
            type="date"
            min={from}
            value={until}
            onChange={(event) => setUntil(event.target.value)}
          />
        </label>
        <label className="field">
          {t('Lesson start times')}
          <input value={times} onChange={(event) => setTimes(event.target.value)} />
        </label>
      </div>
      {candidates.length > 1 && (
        <fieldset>
          <legend>
            {t('Every {weekday}: {selected} of {count} selected', {
              weekday: t(WEEKDAYS[weekdayOf(from)] ?? 'Day'),
              selected: dates.length,
              count: candidates.length,
            })}
          </legend>
          <p className="hint">{t('Clear the days without lessons, for example holidays.')}</p>
          {candidates.map((date) => (
            <label key={date} className="check">
              <input
                type="checkbox"
                checked={!excluded.includes(date)}
                onChange={() =>
                  setExcluded((list) =>
                    list.includes(date) ? list.filter((item) => item !== date) : [...list, date],
                  )
                }
              />
              {formatDate(date)}
            </label>
          ))}
        </fieldset>
      )}
      {problem && (
        <p className="field-problem" role="alert">
          {problem}
        </p>
      )}
      <button type="submit">
        {dates.length > 1 ? t('Add {count} days', { count: dates.length }) : t('Add day')}
      </button>
    </form>
  );
}

/** Lists one date, or one per week. At most two years are offered at once. */
function findDates(from: string, until: string): string[] {
  if (!isValidDate(from)) return [];
  if (!isValidDate(until)) return [from];
  return weeklyDates(weekdayOf(from), from, until).slice(0, 104);
}
