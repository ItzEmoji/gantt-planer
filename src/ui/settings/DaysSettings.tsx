import { useState } from 'react';
import { formatDate, isoWeek, isValidDate, isValidTime } from '../../domain/dates';
import {
  addLesson,
  changeDate,
  changeLessonTime,
  removeDay,
  removeLesson,
  usageOf,
} from '../../domain/editDays';
import type { WorkingDay } from '../../domain/types';
import { t } from '../../language/language';
import { CommitInput } from '../CommitInput';
import { ConfirmDialog } from '../ConfirmDialog';
import { AddDaysForm } from './AddDaysForm';
import type { SettingsProps } from './SettingsView';

/** A deletion that waits for the confirmation of the user. */
interface PendingDelete {
  title: string;
  text: string;
  confirm: () => void;
}

/** Working days and their lessons. */
export function DaysSettings({ project, change }: SettingsProps) {
  const [pending, setPending] = useState<PendingDelete | null>(null);

  /** Asks first if marked lessons or milestones are affected. */
  function requestDelete(
    title: string,
    lessonIds: string[],
    milestones: string[],
    run: () => void,
  ) {
    const { planned, actual } = usageOf(project, lessonIds);
    if (planned + actual + milestones.length === 0) {
      run();
      return;
    }
    const effects = [];
    if (planned + actual > 0) {
      effects.push(
        t('{planned} planned and {actual} actual lesson marks will be deleted.', {
          planned,
          actual,
        }),
      );
    }
    if (milestones.length > 0) {
      effects.push(
        t(
          project.days.length > 1
            ? 'These milestones will move to a neighbouring day: {milestones}.'
            : 'These milestones will be deleted: {milestones}.',
          { milestones: milestones.join(', ') },
        ),
      );
    }
    setPending({ title, text: effects.join(' '), confirm: run });
  }

  function deleteDay(day: WorkingDay) {
    requestDelete(
      t('Delete {name}?', { name: formatDate(day.date) }),
      day.lessons.map((lesson) => lesson.id),
      project.milestones.filter((item) => item.afterDayId === day.id).map((item) => item.name),
      () => change((current) => removeDay(current, day.id)),
    );
  }

  function moveDay(day: WorkingDay, date: string): string | null {
    if (!isValidDate(date)) return t('Enter a complete date.');
    if (project.days.some((other) => other.date === date)) {
      return t('{date} is already a working day. Choose another date.', { date: formatDate(date) });
    }
    change((current) => changeDate(current, day.id, date));
    return null;
  }

  function changeTime(day: WorkingDay, lessonId: string, text: string): string | null {
    const start = text.trim().padStart(5, '0');
    if (!isValidTime(start)) return t('Enter a time such as 13:55.');
    if (day.lessons.some((lesson) => lesson.start === start)) {
      return t('There is already a lesson at {time}.', { time: start });
    }
    change((current) => changeLessonTime(current, lessonId, start));
    return null;
  }

  return (
    <section className="panel" aria-labelledby="days-heading">
      <h2 id="days-heading">{t('Working days')}</h2>
      <AddDaysForm project={project} change={change} />
      <ul className="rows days">
        {project.days.map((day) => (
          <li key={day.id}>
            <span className="week">{t('Week {number}', { number: isoWeek(day.date) })}</span>
            <CommitInput
              label={t('Date of {date}', { date: formatDate(day.date) })}
              hideLabel
              type="date"
              value={day.date}
              onCommit={(date) => moveDay(day, date)}
            />
            <div className="lessons">
              {day.lessons.map((lesson) => (
                <span key={lesson.id} className="lesson-time">
                  <CommitInput
                    label={t('Lesson at {time} on {date}', {
                      time: lesson.start,
                      date: formatDate(day.date),
                    })}
                    hideLabel
                    size={5}
                    value={lesson.start}
                    onCommit={(start) => changeTime(day, lesson.id, start)}
                  />
                  {day.lessons.length > 1 && (
                    <button
                      type="button"
                      className="quiet"
                      aria-label={t('Delete the lesson at {time} on {date}', {
                        time: lesson.start,
                        date: formatDate(day.date),
                      })}
                      title={t('Delete lesson')}
                      onClick={() =>
                        requestDelete(
                          t('Delete the lesson at {time}?', { time: lesson.start }),
                          [lesson.id],
                          [],
                          () => change((current) => removeLesson(current, lesson.id)),
                        )
                      }
                    >
                      ✕
                    </button>
                  )}
                </span>
              ))}
              <button
                type="button"
                className="quiet"
                title={t('Add a lesson')}
                aria-label={t('Add a lesson on {date}', { date: formatDate(day.date) })}
                onClick={() => change((current) => addLesson(current, day.id, nextLessonTime(day)))}
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => deleteDay(day)}
              aria-label={t('Delete {name}', { name: formatDate(day.date) })}
            >
              {t('Delete')}
            </button>
          </li>
        ))}
      </ul>
      {pending && (
        <ConfirmDialog
          title={pending.title}
          text={pending.text}
          confirmLabel={t('Delete')}
          onConfirm={() => {
            pending.confirm();
            setPending(null);
          }}
          onClose={() => setPending(null)}
        />
      )}
    </section>
  );
}

/** Suggests the first free time, 50 minutes after the last lesson or later. */
function nextLessonTime(day: WorkingDay): string {
  const last = day.lessons.at(-1)?.start ?? '13:05';
  const taken = new Set(day.lessons.map((lesson) => lesson.start));
  let minutes = Number(last.slice(0, 2)) * 60 + Number(last.slice(3));
  let time: string;
  do {
    minutes = (minutes + 50) % (24 * 60);
    time = [Math.floor(minutes / 60), minutes % 60]
      .map((part) => String(part).padStart(2, '0'))
      .join(':');
  } while (taken.has(time));
  return time;
}
