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
      effects.push(`${planned} planned and ${actual} actual lesson marks will be deleted.`);
    }
    if (milestones.length > 0) {
      const target =
        project.days.length > 1 ? 'will move to a neighbouring day' : 'will be deleted';
      effects.push(`These milestones ${target}: ${milestones.join(', ')}.`);
    }
    setPending({ title, text: effects.join(' '), confirm: run });
  }

  function deleteDay(day: WorkingDay) {
    requestDelete(
      `Delete ${formatDate(day.date)}?`,
      day.lessons.map((lesson) => lesson.id),
      project.milestones.filter((item) => item.afterDayId === day.id).map((item) => item.name),
      () => change((current) => removeDay(current, day.id)),
    );
  }

  function moveDay(day: WorkingDay, date: string): string | null {
    if (!isValidDate(date)) return 'Enter a complete date.';
    if (project.days.some((other) => other.date === date)) {
      return `${formatDate(date)} is already a working day. Choose another date.`;
    }
    change((current) => changeDate(current, day.id, date));
    return null;
  }

  function changeTime(day: WorkingDay, lessonId: string, text: string): string | null {
    const start = text.trim().padStart(5, '0');
    if (!isValidTime(start)) return 'Enter a time such as 13:55.';
    if (day.lessons.some((lesson) => lesson.start === start)) {
      return `There is already a lesson at ${start}.`;
    }
    change((current) => changeLessonTime(current, lessonId, start));
    return null;
  }

  return (
    <section className="panel" aria-labelledby="days-heading">
      <h2 id="days-heading">Working days</h2>
      <AddDaysForm project={project} change={change} />
      <ul className="rows days">
        {project.days.map((day) => (
          <li key={day.id}>
            <span className="week">Week {isoWeek(day.date)}</span>
            <CommitInput
              label={`Date of ${formatDate(day.date)}`}
              hideLabel
              type="date"
              value={day.date}
              onCommit={(date) => moveDay(day, date)}
            />
            <div className="lessons">
              {day.lessons.map((lesson) => (
                <span key={lesson.id} className="lesson-time">
                  <CommitInput
                    label={`Lesson at ${lesson.start} on ${formatDate(day.date)}`}
                    hideLabel
                    size={5}
                    value={lesson.start}
                    onCommit={(start) => changeTime(day, lesson.id, start)}
                  />
                  {day.lessons.length > 1 && (
                    <button
                      type="button"
                      className="quiet"
                      aria-label={`Delete the lesson at ${lesson.start} on ${formatDate(day.date)}`}
                      title="Delete lesson"
                      onClick={() =>
                        requestDelete(
                          `Delete the lesson at ${lesson.start}?`,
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
                title="Add a lesson"
                aria-label={`Add a lesson on ${formatDate(day.date)}`}
                onClick={() => change((current) => addLesson(current, day.id, nextLessonTime(day)))}
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => deleteDay(day)}
              aria-label={`Delete ${formatDate(day.date)}`}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      {pending && (
        <ConfirmDialog
          title={pending.title}
          text={pending.text}
          confirmLabel="Delete"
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
