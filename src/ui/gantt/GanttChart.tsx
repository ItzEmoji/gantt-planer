import {
  Fragment,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { formatHours, hoursPerPerson, phaseHours } from '../../domain/calculations';
import { formatDate, isoWeek } from '../../domain/dates';
import {
  activitiesOf,
  duplicateActivity,
  moveActivity,
  removeActivity,
  setLessons,
  type Lane,
} from '../../domain/editActivities';
import { PHASES } from '../../domain/phases';
import { EVERYONE, type Activity, type PhaseId, type Project } from '../../domain/types';
import { findWarnings } from '../../domain/warnings';
import { t, type Text } from '../../language/language';
import { barShape, buildTimeline, type Segment, type TimelineLesson } from './timeline';

const LANES: { id: Lane; name: Text }[] = [
  { id: 'planned', name: 'Planned' },
  { id: 'actual', name: 'Actual' },
];

interface Props {
  project: Project;
  change: (edit: (project: Project) => Project) => void;
  /** Opens the form for a new activity. */
  onAdd: (phase: PhaseId) => void;
  /** Opens the form for an existing activity. */
  onEdit: (activity: Activity) => void;
}

/** A place in the chart. Every activity has two rows, one per lane. */
interface Position {
  row: number;
  lesson: number;
}

/** Lessons between the first and the current cell while the mouse is pressed. */
interface Drag {
  row: number;
  from: number;
  to: number;
  marked: boolean;
}

/** The main view: activities on the left, their lessons on a time axis. */
export function GanttChart({ project, change, onAdd, onEdit }: Props) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const [active, setActive] = useState<Position>({ row: 0, lesson: 0 });
  const table = useRef<HTMLTableElement>(null);
  const warnings = findWarnings(project);

  const timeline = buildTimeline(project);
  const lessons = timeline.flatMap((segment) => (segment.kind === 'day' ? segment.lessons : []));
  const activities = PHASES.flatMap((phase) => activitiesOf(project, phase.id));
  const rowCount = activities.length * 2;
  const bodyRows = PHASES.length + rowCount;

  function marksOf(row: number): string[] {
    const lane = LANES[row % 2]?.id ?? 'planned';
    return activities[Math.floor(row / 2)]?.[lane] ?? [];
  }

  function isMarked({ row, lesson }: Position): boolean {
    return marksOf(row).includes(lessons[lesson]?.id ?? '');
  }

  function mark(row: number, from: number, to: number, marked: boolean) {
    const activity = activities[Math.floor(row / 2)];
    const lane = LANES[row % 2]?.id;
    if (!activity || !lane) return;
    const ids = lessons
      .slice(Math.min(from, to), Math.max(from, to) + 1)
      .map((lesson) => lesson.id);
    change((current) => setLessons(current, activity.id, lane, ids, marked));
  }

  function handlePointerDown(event: PointerEvent) {
    const position = positionOf(event.target);
    if (!position || event.button !== 0) return;
    // Without this, dragging would select the text of the page.
    event.preventDefault();
    focusCell(position);
    event.currentTarget.setPointerCapture(event.pointerId);
    const marked = !isMarked(position);
    setDrag({ row: position.row, from: position.lesson, to: position.lesson, marked });
  }

  function handlePointerMove(event: PointerEvent) {
    if (!drag) return;
    // The row may change while dragging. Only the column matters.
    const position = positionOf(document.elementFromPoint(event.clientX, event.clientY));
    if (position && position.lesson !== drag.to) setDrag({ ...drag, to: position.lesson });
  }

  function handlePointerUp() {
    if (!drag) return;
    mark(drag.row, drag.from, drag.to, drag.marked);
    setDrag(null);
  }

  /** Screen readers click without a pointer. Such clicks have the detail 0. */
  function handleClick(event: MouseEvent) {
    const position = positionOf(event.target);
    if (position && event.detail === 0) {
      mark(position.row, position.lesson, position.lesson, !isMarked(position));
    }
  }

  /** The marks of a row, including those that are being dragged. */
  function visibleMarks(row: number): ReadonlySet<string> {
    const marks = new Set(marksOf(row));
    if (drag?.row !== row) return marks;
    const [first, last] = [Math.min(drag.from, drag.to), Math.max(drag.from, drag.to)];
    for (const lesson of lessons.slice(first, last + 1)) {
      if (drag.marked) marks.add(lesson.id);
      else marks.delete(lesson.id);
    }
    return marks;
  }

  function focusCell(position: Position) {
    setActive(position);
    const selector = `[data-row="${position.row}"][data-lesson="${position.lesson}"]`;
    table.current?.querySelector<HTMLElement>(selector)?.focus();
  }

  function handleKeyDown(event: KeyboardEvent) {
    const position = positionOf(event.target);
    if (!position || event.ctrlKey || event.metaKey || event.altKey) return;
    const { row, lesson } = position;
    const targets: Record<string, Position> = {
      ArrowLeft: { row, lesson: Math.max(0, lesson - 1) },
      ArrowRight: { row, lesson: Math.min(lessons.length - 1, lesson + 1) },
      ArrowUp: { row: Math.max(0, row - 1), lesson },
      ArrowDown: { row: Math.min(rowCount - 1, row + 1), lesson },
      Home: { row, lesson: 0 },
      End: { row, lesson: lessons.length - 1 },
    };
    const target = targets[event.key];
    if (event.key === ' ') {
      mark(row, lesson, lesson, !isMarked(position));
    } else if (target) {
      // With Shift, the neighbour gets the same state, like dragging does.
      if (event.shiftKey && target.row === row)
        mark(row, lesson, target.lesson, isMarked(position));
      focusCell(target);
    } else {
      return;
    }
    event.preventDefault();
  }

  // Deleted rows or lessons must not leave the chart without a cell for the Tab key.
  const tabStop = {
    row: Math.min(active.row, rowCount - 1),
    lesson: Math.min(active.lesson, lessons.length - 1),
  };

  return (
    <div className="gantt">
      <table
        ref={table}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDrag(null)}
        onClick={handleClick}
        role="grid"
        aria-label={t('Gantt chart')}
      >
        <colgroup>
          <col className="activity-column" />
          <col className="lane-column" />
          {timeline.map((segment) =>
            segment.kind === 'day' ? (
              segment.lessons.map((lesson) => <col key={lesson.id} className="lesson-column" />)
            ) : (
              <col key={segment.milestone.id} className="milestone-column" />
            ),
          )}
        </colgroup>
        <TimelineHeader timeline={timeline} />
        <tbody>
          {PHASES.map((phase, phaseIndex) => {
            const hours = phaseHours(project, phase.id);
            return (
              <Fragment key={phase.id}>
                <tr className="phase">
                  <th scope="rowgroup" className="activity-column">
                    {t(phase.name)}
                    <button
                      type="button"
                      className="add"
                      onClick={() => onAdd(phase.id)}
                      aria-label={t('Add an activity to {phase}', { phase: t(phase.name) })}
                    >
                      {t('+ Activity')}
                    </button>
                  </th>
                  <td className="lane-column" title={t('Team hours: planned / actual')}>
                    {formatHours(hours.planned)} / {formatHours(hours.actual)} h
                  </td>
                  {timeline.map((segment) =>
                    segment.kind === 'day' ? (
                      <td key={segment.day.id} colSpan={segment.lessons.length} />
                    ) : (
                      // One tall cell in the first row covers the whole chart.
                      phaseIndex === 0 && (
                        <td key={segment.milestone.id} className="milestone" rowSpan={bodyRows}>
                          <span>◆ {segment.milestone.name}</span>
                        </td>
                      )
                    ),
                  )}
                </tr>
                {activitiesOf(project, phase.id).map((activity) =>
                  LANES.map((lane, laneIndex) => {
                    const row = activities.indexOf(activity) * 2 + laneIndex;
                    return (
                      <tr key={activity.id + lane.id} className={lane.id}>
                        {laneIndex === 0 && (
                          <th scope="rowgroup" rowSpan={2} className="activity-column">
                            <ActivityCell
                              project={project}
                              activity={activity}
                              change={change}
                              onEdit={onEdit}
                              warnings={warnings
                                .filter((warning) => warning.activityIds.includes(activity.id))
                                .map((warning) => warning.message)}
                            />
                          </th>
                        )}
                        <th scope="row" className="lane-column">
                          <span>{t(lane.name)}</span>
                          <span>{formatHours(hoursPerPerson(project, activity)[lane.id])} h</span>
                        </th>
                        <LaneCells
                          timeline={timeline}
                          name={`${activity.label} ${activity.name}, ${t(lane.name).toLowerCase()}`}
                          row={row}
                          marks={visibleMarks(row)}
                          tabStop={tabStop.row === row ? tabStop.lesson : null}
                        />
                      </tr>
                    );
                  }),
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Reads the position of a lesson cell from its data attributes. */
function positionOf(target: EventTarget | null): Position | null {
  const cell = target instanceof Element ? target.closest<HTMLElement>('td[data-lesson]') : null;
  return cell ? { row: Number(cell.dataset.row), lesson: Number(cell.dataset.lesson) } : null;
}

/** Calendar week, date and start times above the chart. */
function TimelineHeader({ timeline }: { timeline: Segment[] }) {
  return (
    <thead>
      <tr>
        <th scope="col" rowSpan={3} className="activity-column">
          {t('Activity')}
        </th>
        <th scope="col" rowSpan={3} className="lane-column">
          {t('Hours per person')}
        </th>
        {timeline.map((segment) =>
          segment.kind === 'day' ? (
            <th key={segment.day.id} colSpan={segment.lessons.length} className="day-start">
              {t('Week {number}', { number: isoWeek(segment.day.date) })}
            </th>
          ) : (
            <th
              key={segment.milestone.id}
              rowSpan={3}
              className="milestone"
              title={t('Milestone: {name}', { name: segment.milestone.name })}
              aria-label={t('Milestone: {name}', { name: segment.milestone.name })}
            >
              ◆
            </th>
          ),
        )}
      </tr>
      <tr>
        {timeline.map(
          (segment) =>
            segment.kind === 'day' && (
              <th key={segment.day.id} colSpan={segment.lessons.length} className="day-start">
                {formatDate(segment.day.date)}
              </th>
            ),
        )}
      </tr>
      <tr className="times">
        {timeline.map(
          (segment) =>
            segment.kind === 'day' &&
            segment.lessons.map((lesson) => (
              <th key={lesson.id} className={lesson.isFirstOfDay ? 'day-start' : undefined}>
                {lesson.start}
              </th>
            )),
        )}
      </tr>
    </thead>
  );
}

interface ActivityCellProps {
  project: Project;
  activity: Activity;
  change: Props['change'];
  onEdit: Props['onEdit'];
  /** Messages about this activity. */
  warnings: string[];
}

/** Visible ID, name and people of an activity, with buttons to change it. */
function ActivityCell({ project, activity, change, onEdit, warnings }: ActivityCellProps) {
  const people = describePeople(project, activity);
  const name = activity.name || t('Activity without a name');
  const siblings = activitiesOf(project, activity.phase);
  const tools = [
    {
      symbol: '↑',
      label: t('Move up'),
      disabled: siblings[0] === activity,
      edit: (current: Project) => moveActivity(current, activity.id, -1),
    },
    {
      symbol: '↓',
      label: t('Move down'),
      disabled: siblings.at(-1) === activity,
      edit: (current: Project) => moveActivity(current, activity.id, 1),
    },
    {
      symbol: '⧉',
      label: t('Duplicate'),
      disabled: false,
      edit: (current: Project) => duplicateActivity(current, activity.id),
    },
    {
      symbol: '✕',
      label: t('Delete'),
      disabled: false,
      edit: (current: Project) => removeActivity(current, activity.id),
    },
  ];
  return (
    <div className="activity">
      <span className="label">{activity.label}</span>
      <button
        type="button"
        className="name"
        title={t('Edit {name}', { name })}
        onClick={() => onEdit(activity)}
      >
        {name}
      </button>
      <div className="second-line">
        {warnings.length > 0 && (
          <span
            className="warning-sign"
            role="img"
            title={warnings.join('\n')}
            aria-label={t('Warning: {text}', { text: warnings.join(' ') })}
          >
            ⚠
          </span>
        )}
        <span className="people" title={people}>
          {people}
        </span>
        <span className="tools">
          {tools.map((tool) => (
            <button
              key={tool.label}
              type="button"
              title={tool.label}
              aria-label={`${tool.label}: ${name}`}
              disabled={tool.disabled}
              onClick={() => change(tool.edit)}
            >
              {tool.symbol}
            </button>
          ))}
        </span>
      </div>
    </div>
  );
}

/** Lists the responsible person first, then the contributors. */
function describePeople(project: Project, activity: Activity): string {
  const nameOf = (id: string) => project.people.find((person) => person.id === id)?.name ?? '';
  const responsible =
    activity.responsible === EVERYONE
      ? t('Everyone')
      : activity.responsible
        ? nameOf(activity.responsible)
        : t('Nobody responsible');
  const contributors = activity.contributorIds.filter((id) => id !== activity.responsible);
  return contributors.length > 0
    ? `${responsible} + ${contributors.map(nameOf).join(', ')}`
    : responsible;
}

interface LaneProps {
  timeline: Segment[];
  /** Describes the row for screen readers. */
  name: string;
  row: number;
  marks: ReadonlySet<string>;
  /** The lesson that the Tab key reaches, if it is in this row. */
  tabStop: number | null;
}

/** The lesson cells of one row. */
function LaneCells(props: LaneProps) {
  const { timeline, name, row, marks } = props;
  return timeline.map(
    (segment) =>
      segment.kind === 'day' &&
      segment.lessons.map((lesson: TimelineLesson, position) => {
        const shape = barShape(segment.lessons, position, marks);
        const classes = ['bar', shape?.startsHere ? 'starts' : '', shape?.endsHere ? 'ends' : ''];
        return (
          <td
            key={lesson.id}
            role="gridcell"
            className={lesson.isFirstOfDay ? 'lesson day-start' : 'lesson'}
            data-row={row}
            data-lesson={lesson.index}
            aria-selected={shape !== null}
            aria-label={`${name}, ${formatDate(lesson.day.date)}, ${lesson.start}`}
            tabIndex={props.tabStop === lesson.index ? 0 : -1}
          >
            {shape && <div className={classes.join(' ').trim()} />}
          </td>
        );
      }),
  );
}
