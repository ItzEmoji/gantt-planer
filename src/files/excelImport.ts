import ExcelJS, { type Cell, type Worksheet } from 'exceljs';
import { formatDate, isValidDate, isValidTime } from '../domain/dates';
import { createId } from '../domain/ids';
import { findPerson } from '../domain/names';
import { createEmptyProject, DEFAULT_HOURS_PER_LESSON } from '../domain/project';
import {
  EVERYONE,
  type Activity,
  type Person,
  type PhaseId,
  type Project,
  type WorkingDay,
} from '../domain/types';
import { t } from '../language/language';
import {
  ACTUAL_MARKER,
  ANY_SECTION,
  COLUMN_LABELS,
  EVERYONE_LABEL,
  HOURS_PER_LESSON_LABEL,
  MILESTONE_SECTION,
  NOT_A_PERSON,
  PEOPLE_SECTION,
  PHASE_LABELS,
  PLANNED_MARKER,
  type DetailField,
} from './excelLabels';
import { COLOURS } from './excelLayout';
import { FileError } from './fileError';

/** The project found in a file, and everything the user should know about it. */
export interface ImportResult {
  project: Project;
  /** What was skipped, added or unclear. */
  notes: string[];
}

/** Headings are searched only at the top of the sheet. */
const MAX_HEADING_ROW = 30;
/** Limits that keep a damaged file from blocking the browser. */
const MAX_ROWS = 5000;
const MAX_COLUMNS = 2000;

type DetailColumns = Partial<Record<DetailField, number>> & { name: number; marker: number };

/** The sheet together with everything that has been found out about it. */
interface Source {
  sheet: Worksheet;
  rows: number;
  columns: number;
  details: DetailColumns;
  firstActivityRow: number;
  /** The first row below the activities. */
  endRow: number;
  notes: string[];
}

/** One lesson column of the chart. */
interface LessonColumn {
  column: number;
  dayId: string;
  lessonId: string;
}

/** Reads a schedule exported by this application or the German IPERKA template. */
export async function importExcel(data: ArrayBuffer): Promise<ImportResult> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(data);
  } catch {
    throw new FileError(
      t(
        'This file is not a readable Excel file. It may be damaged, protected by a password or saved in the old .xls format. Open it in Excel, save it as .xlsx and try again.',
      ),
    );
  }

  const source = findSchedule(workbook);
  const project = createEmptyProject(readTitle(source));
  project.hoursPerLesson = readHoursPerLesson(source);
  const lessons = readDays(source, project);
  readPeople(source, project);
  readActivities(source, project, lessons);
  readMilestones(source, project, lessons);
  return { project, notes: source.notes };
}

// ---------------------------------------------------------------- reading cells

/** Returns the content of a cell. For a formula, this is its stored result. */
function contentOf(cell: Cell): unknown {
  const { value } = cell;
  if (typeof value !== 'object' || value === null || value instanceof Date) return value;
  if ('richText' in value) return value.richText.map((part) => part.text).join('');
  if ('text' in value) return value.text;
  if ('result' in value) return value.result;
  return undefined;
}

function textAt(sheet: Worksheet, row: number, column: number | undefined): string {
  if (!column) return '';
  const cell = sheet.getCell(row, column);
  // Every part of a merged cell returns its text. Only the first column counts.
  if (cell.master.col !== cell.col) return '';
  const content = contentOf(cell);
  if (typeof content === 'string') return content.trim();
  return typeof content === 'number' ? String(content) : '';
}

/** Reads a date cell, or a text such as "5.11.2026". */
function dateAt(sheet: Worksheet, row: number, column: number): string | null {
  const content = contentOf(sheet.getCell(row, column));
  let date = '';
  if (content instanceof Date) {
    // Times without a date belong to the year 1899 in Excel.
    if (content.getUTCFullYear() > 1950) date = content.toISOString().slice(0, 10);
  } else if (typeof content === 'string') {
    const [, day = '', month = '', year = ''] =
      /(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(content.trim()) ?? [];
    date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return isValidDate(date) ? date : null;
}

/** Reads a time cell, or a text such as "13:55". */
function timeAt(sheet: Worksheet, row: number, column: number): string | null {
  const content = contentOf(sheet.getCell(row, column));
  let minutes = Number.NaN;
  if (content instanceof Date && content.getUTCFullYear() < 1950) {
    // Excel stores fractions of a day, so the result has to be rounded.
    minutes = Math.round(content.getTime() / 60_000);
  } else if (typeof content === 'number' && content > 0 && content < 1) {
    minutes = Math.round(content * 24 * 60);
  } else if (typeof content === 'string') {
    // The last part keeps the date "05.11.2026" from being read as 05:11.
    const [, hour, minute] = /^(\d{1,2})[:.](\d{2})(?![\d.])/.exec(content.trim()) ?? [];
    minutes = Number(hour) * 60 + Number(minute);
  }
  if (Number.isNaN(minutes)) return null;
  const minuteOfDay = ((minutes % 1440) + 1440) % 1440;
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  const time = `${twoDigits(Math.floor(minuteOfDay / 60))}:${twoDigits(minuteOfDay % 60)}`;
  return isValidTime(time) ? time : null;
}

/** Lists the numbers from one value to another, both included. */
function numbers(from: number, to: number): number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
}

// ---------------------------------------------------------------- finding the parts

/** Looks for the sheet and the columns by their headings. */
function findSchedule(workbook: ExcelJS.Workbook): Source {
  for (const sheet of workbook.worksheets) {
    const rows = Math.min(sheet.rowCount, MAX_ROWS);
    const columns = Math.min(sheet.columnCount, MAX_COLUMNS);
    const details = findDetailColumns(sheet, rows, columns);
    if (!details) continue;

    const isMarked = (row: number) => PLANNED_MARKER.test(textAt(sheet, row, details.marker));
    const isEnd = (row: number) => {
      const texts = numbers(1, details.name).map((column) => textAt(sheet, row, column));
      // The first column of an activity holds its phase, never a section heading.
      return (
        ANY_SECTION.test(texts[0] ?? '') ||
        (textAt(sheet, row, details.marker) === '' && texts.some((text) => ANY_SECTION.test(text)))
      );
    };
    const firstPlannedRow = numbers(1, rows).find(isMarked) ?? rows + 1;
    const endRow = numbers(firstPlannedRow, rows).find(isEnd) ?? rows + 1;
    return { sheet, rows, columns, details, firstActivityRow: firstPlannedRow, endRow, notes: [] };
  }
  throw new FileError(
    t(
      'This file has no column called "Activity" or "Aktivität" next to a "Planned / Actual" column. Check that you selected a schedule exported from this application or the IPERKA template.',
    ),
  );
}

function findDetailColumns(sheet: Worksheet, rows: number, columns: number): DetailColumns | null {
  for (const row of numbers(1, Math.min(rows, MAX_HEADING_ROW))) {
    const nameColumn = numbers(1, columns).find((column) =>
      COLUMN_LABELS.name.test(textAt(sheet, row, column)),
    );
    if (!nameColumn) continue;

    const found: Partial<Record<DetailField, number>> = {};
    for (const field of Object.keys(COLUMN_LABELS) as DetailField[]) {
      found[field] = numbers(1, columns).find((column) =>
        // Some headings may be one or two rows higher or lower.
        numbers(Math.max(1, row - 2), row + 2).some((headingRow) =>
          COLUMN_LABELS[field].test(textAt(sheet, headingRow, column)),
        ),
      );
    }
    const marker = found.marker ?? findMarkerColumn(sheet, rows, columns);
    if (marker) return { ...found, name: nameColumn, marker };
  }
  return null;
}

/** Finds the column with "Planned" or "Soll" if it has an unknown heading. */
function findMarkerColumn(sheet: Worksheet, rows: number, columns: number): number | undefined {
  return numbers(1, Math.min(columns, 30)).find((column) =>
    numbers(1, rows - 1).some(
      (row) =>
        PLANNED_MARKER.test(textAt(sheet, row, column)) &&
        ACTUAL_MARKER.test(textAt(sheet, row + 1, column)),
    ),
  );
}

/** Finds a heading below the activities. */
function findSection({ sheet, rows, columns, endRow }: Source, heading: RegExp) {
  for (const row of numbers(endRow, rows)) {
    const column = numbers(1, columns).find((item) => heading.test(textAt(sheet, row, item)));
    if (column) return { row, column };
  }
  return null;
}

// ---------------------------------------------------------------- general values

function readTitle({ sheet }: Source): string {
  return textAt(sheet, 1, 1) || t('Imported schedule');
}

function readHoursPerLesson({ sheet, columns, firstActivityRow, notes }: Source): number {
  for (const row of numbers(1, firstActivityRow - 1)) {
    const label = numbers(1, columns).find((column) =>
      HOURS_PER_LESSON_LABEL.test(textAt(sheet, row, column)),
    );
    if (!label) continue;
    const value = numbers(label + 1, label + 5)
      .map((column) => contentOf(sheet.getCell(row, column)))
      .find((content) => typeof content === 'number');
    if (typeof value === 'number' && value > 0 && value <= 24) return value;
  }
  // The template keeps this value in H2, whatever the label next to it says.
  const fallback = contentOf(sheet.getCell('H2'));
  if (typeof fallback === 'number' && fallback > 0 && fallback <= 24) return fallback;
  notes.push(t('The hours per lesson were not found. 0.75 hours (45 minutes) are used.'));
  return DEFAULT_HOURS_PER_LESSON;
}

// ---------------------------------------------------------------- days

/** Reads the working days and returns the lesson of every chart column. */
function readDays(source: Source, project: Project): LessonColumn[] {
  const { sheet, columns, details, firstActivityRow, notes } = source;
  const chartColumns = numbers(details.marker + 1, columns);
  const headerRows = numbers(1, firstActivityRow - 1);
  const dateRow = rowWithMost(
    headerRows,
    (row) => chartColumns.filter((column) => dateAt(sheet, row, column)).length,
  );
  const timeRow = rowWithMost(
    headerRows,
    (row) => chartColumns.filter((column) => timeAt(sheet, row, column)).length,
  );
  if (!dateRow || !timeRow) {
    notes.push(t('No working days were found. Add them in the settings.'));
    return [];
  }

  const lessons: LessonColumn[] = [];
  let date: string | null = null;
  for (const column of chartColumns) {
    // The date stands above the first lesson and counts until the next date.
    date = dateAt(sheet, dateRow, column) ?? date;
    const start = timeAt(sheet, timeRow, column);
    if (!start || !date) continue;
    const day = findOrAddDay(project.days, date);
    const lessonId = createId();
    day.lessons.push({ id: lessonId, start });
    lessons.push({ column, dayId: day.id, lessonId });
  }
  project.days.sort((a, b) => a.date.localeCompare(b.date));
  return lessons;
}

/** Returns the row with the highest count, or null if every count is zero. */
function rowWithMost(rows: number[], count: (row: number) => number): number | null {
  let best: number | null = null;
  let highest = 0;
  for (const row of rows) {
    const current = count(row);
    if (current > highest) {
      best = row;
      highest = current;
    }
  }
  return best;
}

function findOrAddDay(days: WorkingDay[], date: string): WorkingDay {
  const existing = days.find((day) => day.date === date);
  if (existing) return existing;
  const day: WorkingDay = { id: createId(), date, lessons: [] };
  days.push(day);
  return day;
}

// ---------------------------------------------------------------- people

function readPeople(source: Source, project: Project) {
  const section = findSection(source, PEOPLE_SECTION);
  if (!section) return;
  for (const row of numbers(section.row + 1, source.rows)) {
    const name = textAt(source.sheet, row, section.column);
    if (name === '' || ANY_SECTION.test(name)) return;
    if (
      !NOT_A_PERSON.test(name) &&
      !EVERYONE_LABEL.test(name) &&
      !findPerson(project.people, name)
    ) {
      project.people.push({ id: createId(), name });
    }
  }
}

/** Splits a cell with one or several names. A dash means nobody. */
function splitNames(text: string): string[] {
  return text
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name !== '' && !/^[-–]$/.test(name));
}

// ---------------------------------------------------------------- activities

function readActivities(source: Source, project: Project, lessons: LessonColumn[]) {
  const { sheet, details, endRow, notes } = source;
  const addedPeople: string[] = [];
  const found: { activity: Activity; responsible: string[]; contributors: string[] }[] = [];
  let phase: PhaseId | null = null;
  let emptyPairs = 0;

  for (const row of numbers(1, endRow - 1)) {
    phase = readPhase(source, row) ?? phase;
    if (!PLANNED_MARKER.test(textAt(sheet, row, details.marker))) continue;

    // Only the planned row is read, because the actual row repeats it by formula.
    const name = textAt(sheet, row, details.name);
    const hasActualRow = ACTUAL_MARKER.test(textAt(sheet, row + 1, details.marker));
    const planned = readMarks(source, row, lessons);
    const actual = hasActualRow ? readMarks(source, row + 1, lessons) : [];
    if (name === '' && planned.length === 0 && actual.length === 0) {
      emptyPairs += 1;
      continue;
    }
    const title = name || t('The activity in row {row}', { row });
    if (name === '')
      notes.push(
        t('{activity} has marked lessons but no name. It was imported.', { activity: title }),
      );
    if (!hasActualRow)
      notes.push(t('{activity}: the row for the actual lessons is missing.', { activity: title }));
    if (!phase)
      notes.push(
        t('{activity}: the phase is unknown. It was added to Administration.', { activity: title }),
      );

    found.push({
      activity: {
        id: createId(),
        phase: phase ?? 'administration',
        label: textAt(sheet, row, details.label),
        name,
        responsible: null,
        contributorIds: [],
        planned,
        actual,
      },
      responsible: splitNames(textAt(sheet, row, details.responsible)),
      contributors: splitNames(textAt(sheet, row, details.contributors)),
    });
  }

  const toPersonId = (name: string): string => {
    const known = findPerson(project.people, name);
    if (known) return known.id;
    const person: Person = { id: createId(), name };
    project.people.push(person);
    addedPeople.push(name);
    return person.id;
  };
  // First collect all names, so that "Everyone" really includes everyone.
  for (const { responsible, contributors } of found) {
    for (const name of [...responsible, ...contributors]) {
      if (!EVERYONE_LABEL.test(name)) toPersonId(name);
    }
  }
  for (const { activity, responsible, contributors } of found) {
    const [first, ...others] = responsible;
    if (first) activity.responsible = EVERYONE_LABEL.test(first) ? EVERYONE : toPersonId(first);
    if (others.length > 0) {
      notes.push(
        t(
          '{activity}: several people are responsible. {person} was kept, and the others became contributors.',
          { activity: activity.name, person: first ?? '' },
        ),
      );
    }
    const ids = [...others, ...contributors].flatMap((name) =>
      EVERYONE_LABEL.test(name) ? project.people.map((person) => person.id) : [toPersonId(name)],
    );
    activity.contributorIds = [...new Set(ids)];
    project.activities.push(activity);
  }

  if (emptyPairs > 0) {
    notes.push(
      t(
        emptyPairs === 1
          ? '{count} empty activity row was skipped.'
          : '{count} empty activity rows were skipped.',
        { count: emptyPairs },
      ),
    );
  }
  if (addedPeople.length > 0) {
    notes.push(
      t('Added to the team, because they appear only in activities: {people}.', {
        people: addedPeople.join(', '),
      }),
    );
  }
}

/** Finds the name of a phase in a heading row or in the phase column. */
function readPhase({ sheet, details }: Source, row: number): PhaseId | null {
  const isActivityRow = textAt(sheet, row, details.marker) !== '';
  const columns = isActivityRow ? [details.phase ?? 0] : numbers(1, details.name);
  for (const column of columns) {
    const phase = PHASE_LABELS[textAt(sheet, row, column).toLowerCase()];
    if (phase) return phase;
  }
  return null;
}

/** Returns the lessons that are marked with an x in one row. */
function readMarks({ sheet, notes }: Source, row: number, lessons: LessonColumn[]): string[] {
  return lessons
    .filter(({ column }) => {
      const text = textAt(sheet, row, column);
      if (text === '' || text === '0') return false;
      if (text.toLowerCase() === 'x') return true;
      const { address } = sheet.getCell(row, column);
      notes.push(
        t('Cell {address} contains "{text}" instead of an x. It was ignored.', { address, text }),
      );
      return false;
    })
    .map(({ lessonId }) => lessonId);
}

// ---------------------------------------------------------------- milestones

function readMilestones(source: Source, project: Project, lessons: LessonColumn[]) {
  const { sheet, columns, firstActivityRow, notes } = source;
  const first = lessons[0];
  const last = lessons.at(-1);
  if (!first || !last) return;

  const lessonColumns = new Set(lessons.map((lesson) => lesson.column));
  const listed = readMilestoneList(source);
  let count = 0;
  for (const column of numbers(first.column - 1, columns)) {
    if (lessonColumns.has(column) || column <= source.details.marker) continue;
    const texts = numbers(1, firstActivityRow).map((row) => textAt(sheet, row, column));
    const isMilestone =
      isGreen(sheet.getCell(firstActivityRow, column)) ||
      texts.some((text) => /^(◆|ms? ?\d+$)/i.test(text));
    if (!isMilestone) continue;

    count += 1;
    const code = texts.find((text) => /^ms? ?\d+$/i.test(text)) ?? '';
    const ownName = texts.find((text) => text.startsWith('◆'))?.replace(/^◆\s*/, '');
    const heading = texts.find((text) => text !== '' && text !== code);
    const name =
      ownName ||
      listed.find((entry) => entry.code !== '' && entry.code === code.toLowerCase())?.name ||
      heading ||
      listed[count - 1]?.name;
    if (!name)
      notes.push(
        t('Milestone {number} has no name. Rename it in the settings.', { number: count }),
      );

    const before = lessons.filter((lesson) => lesson.column < column).at(-1);
    if (!before) {
      notes.push(
        t('{milestone} stands before the first day. It was moved after {date}.', {
          milestone: name ?? t('Milestone {number}', { number: count }),
          date: formatDate(project.days.find((day) => day.id === first.dayId)?.date ?? ''),
        }),
      );
    }
    project.milestones.push({
      id: createId(),
      name: name ?? t('Milestone {number}', { number: count }),
      afterDayId: (before ?? first).dayId,
    });
  }
}

/** Reads the list of milestone names below the activities. */
function readMilestoneList(source: Source): { code: string; name: string }[] {
  const section = findSection(source, MILESTONE_SECTION);
  if (!section) return [];
  const entries: { code: string; name: string }[] = [];
  for (const row of numbers(section.row + 1, source.rows)) {
    const texts = numbers(section.column, section.column + 9)
      .map((column) => textAt(source.sheet, row, column))
      .filter((text) => text !== '');
    if (texts.length === 0 || ANY_SECTION.test(texts[0] ?? '')) break;
    // "M1" and the name are in separate cells, or together as in "M1: Name".
    const [, code = '', rest = ''] = /^(ms? ?\d+)\b[:.\s–-]*(.*)$/i.exec(texts[0] ?? '') ?? [];
    const name = code ? rest || texts.find((text) => text !== texts[0]) : texts[0];
    if (name) entries.push({ code: code.toLowerCase(), name });
  }
  return entries;
}

function isGreen(cell: Cell): boolean {
  const { fill } = cell;
  return (
    fill?.type === 'pattern' && (fill.fgColor?.argb ?? '').toUpperCase().endsWith(COLOURS.milestone)
  );
}
