import type { Text } from '../language/language';

/** Colours of the schedule, taken from the reference workbook. */
export const COLOURS = {
  planned: 'FABF8F',
  actual: '7F7F7F',
  milestone: '548235',
  phaseHeading: 'DDEBF7',
  columnHeading: 'D9D9D9',
  input: 'FFF2CC',
  withinPlan: 'C6EFCE',
  overPlan: 'FFC7CE',
};

/** Rows and columns of the exported sheet. Excel counts both from 1. */
export const LAYOUT = {
  /** Hours per lesson and the number of people. */
  parameterRow: 2,
  /** Calendar week, date and start time. The column headings span these rows. */
  weekRow: 3,
  dateRow: 4,
  timeRow: 5,
  firstActivityRow: 6,
  /** The first lesson is in column K. */
  firstLessonColumn: 11,
};

/** The columns to the left of the chart, in order. */
export const COLUMNS: { heading: Text; width: number }[] = [
  { heading: 'Phase', width: 15 },
  { heading: 'ID', width: 7 },
  { heading: 'Activity', width: 36 },
  { heading: 'Responsible', width: 20 },
  { heading: 'Contributors', width: 28 },
  { heading: 'Headcount', width: 11 },
  { heading: 'Planned / Actual', width: 10 },
  { heading: 'Planned h per person', width: 12 },
  { heading: 'Actual h per person', width: 12 },
  { heading: 'Difference', width: 11 },
];

/** Turns a column number into letters, for example 27 into "AA". */
export function columnName(column: number): string {
  let name = '';
  for (let rest = column; rest > 0; rest = Math.floor((rest - 1) / 26)) {
    name = String.fromCharCode(65 + ((rest - 1) % 26)) + name;
  }
  return name;
}
