import ExcelJS, { type Cell, type CellValue, type Worksheet } from 'exceljs';
import {
  availableHours,
  availableOnDay,
  dayHours,
  difference,
  headcount,
  hoursPerPerson,
  personHours,
  phaseHours,
  reserve,
  totalHours,
  unassignedHours,
  type Hours,
} from '../domain/calculations';
import { isoWeek } from '../domain/dates';
import { PHASES } from '../domain/phases';
import { allLessons } from '../domain/project';
import {
  EVERYONE,
  type Activity,
  type Milestone,
  type Project,
  type WorkingDay,
} from '../domain/types';
import { currentLanguage, t, type Text } from '../language/language';
import { COLOURS, columnName, COLUMNS, LAYOUT } from './excelLayout';

const { parameterRow, weekRow, dateRow, timeRow, firstActivityRow, firstLessonColumn } = LAYOUT;
const HOURS_FORMAT = '0.00';
const DIFFERENCE_FORMAT = '+0.00;-0.00;0.00';
/** The codes ask for English or Swiss German names, whatever language Excel uses. */
const DATE_FORMATS = { en: '[$-809]ddd d mmm yyyy', de: '[$-807]ddd d.m.yyyy' };

/** Fixed cells that many formulas use. */
const HOURS_PER_LESSON = '$H$2';
const TEAM_SIZE = '$J$2';

/** Columns of one working day in the chart. */
interface DayColumns {
  day: WorkingDay;
  first: number;
  last: number;
}

/** Column of a milestone, with a short code such as "M1". */
interface MilestoneColumn {
  milestone: Milestone;
  code: string;
  column: number;
}

/** Everything that the parts of the export need to know about the sheet. */
interface Context {
  project: Project;
  sheet: Worksheet;
  days: DayColumns[];
  milestones: MilestoneColumn[];
  lastColumn: number;
  /** The last row of the activities. It is known once they are written. */
  lastActivityRow: number;
}

/** Creates the Excel file of a project, with labels in the current language. */
export async function exportExcel(project: Project): Promise<ArrayBuffer> {
  const workbook = buildWorkbook(project);
  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}

function buildWorkbook(project: Project): ExcelJS.Workbook {
  const workbook = new ExcelJS.Workbook();
  // Excel calculates everything again when it opens the file.
  workbook.calcProperties.fullCalcOnLoad = true;
  const sheet = workbook.addWorksheet(t('Schedule'));

  const context = planColumns(project, sheet);
  writeHeader(context);
  writeActivities(context);
  writeChartFormatting(context);
  writeTotals(context);
  setUpPage(context);
  return workbook;
}

/** Gives every lesson a column and puts each milestone after its day. */
function planColumns(project: Project, sheet: Worksheet): Context {
  const days: DayColumns[] = [];
  const milestones: MilestoneColumn[] = [];
  let column = firstLessonColumn;
  for (const day of project.days) {
    days.push({ day, first: column, last: column + day.lessons.length - 1 });
    column += day.lessons.length;
    for (const milestone of project.milestones.filter((item) => item.afterDayId === day.id)) {
      milestones.push({ milestone, code: `M${milestones.length + 1}`, column });
      column += 1;
    }
  }
  // Without any day, one empty column remains so that the formulas stay valid.
  const lastColumn = Math.max(firstLessonColumn, column - 1);
  return { project, sheet, days, milestones, lastColumn, lastActivityRow: firstActivityRow };
}

// ---------------------------------------------------------------- small helpers

function fill(cell: Cell, colour: string) {
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${colour}` } };
}

function addBorder(cell: Cell) {
  const line = { style: 'thin' as const, color: { argb: 'FFBFBFBF' } };
  cell.border = { top: line, left: line, bottom: line, right: line };
}

/** Writes a formula together with its result, for programs that do not calculate. */
function formula(text: string, result: number | string | Date): CellValue {
  return { formula: text, result };
}

/** Excel stores a date as a day number. UTC keeps it from shifting. */
function toExcelDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

/** Excel stores a time as a fraction of a day, so 12:00 is 0.5. */
function toExcelTime(time: string): number {
  return (Number(time.slice(0, 2)) * 60 + Number(time.slice(3))) / (24 * 60);
}

// ---------------------------------------------------------------- header block

function writeHeader({ project, sheet, days, milestones }: Context) {
  const title = sheet.getCell('A1');
  title.value = project.title;
  title.font = { size: 16, bold: true };
  sheet.getRow(1).height = 24;

  sheet.getCell(parameterRow, 7).value = t('Hours per lesson');
  sheet.getCell(parameterRow, 8).value = project.hoursPerLesson;
  sheet.getCell(parameterRow, 9).value = t('People');
  sheet.getCell(parameterRow, 10).value = project.people.length;
  for (const column of [7, 9]) {
    sheet.getCell(parameterRow, column).alignment = { horizontal: 'right' };
  }
  fill(sheet.getCell(parameterRow, 8), COLOURS.input);
  addBorder(sheet.getCell(parameterRow, 8));
  addBorder(sheet.getCell(parameterRow, 10));

  COLUMNS.forEach(({ heading, width }, index) => {
    const column = index + 1;
    sheet.getColumn(column).width = width;
    sheet.mergeCells(weekRow, column, timeRow, column);
    writeHeading(sheet.getCell(weekRow, column), t(heading));
  });

  for (const { day, first, last } of days) {
    if (last > first) {
      sheet.mergeCells(weekRow, first, weekRow, last);
      sheet.mergeCells(dateRow, first, dateRow, last);
    }
    const dateCell = `${columnName(first)}${dateRow}`;
    // Excel knows ISOWEEKNUM since 2013. In the file it needs this prefix.
    writeHeading(
      sheet.getCell(weekRow, first),
      formula(`_xlfn.ISOWEEKNUM(${dateCell})`, isoWeek(day.date)),
      `"${t('Week {number}', { number: '' })}"0`,
    );
    writeHeading(
      sheet.getCell(dateRow, first),
      toExcelDate(day.date),
      DATE_FORMATS[currentLanguage()],
    );
    day.lessons.forEach((lesson, index) => {
      const column = first + index;
      // The date needs about 16 characters, shared by all lessons of the day.
      sheet.getColumn(column).width = Math.max(6.5, 17 / day.lessons.length);
      writeHeading(sheet.getCell(timeRow, column), toExcelTime(lesson.start), 'hh:mm');
    });
  }

  for (const { code, column } of milestones) {
    sheet.getColumn(column).width = 5;
    sheet.mergeCells(weekRow, column, timeRow, column);
    const cell = sheet.getCell(weekRow, column);
    writeHeading(cell, code);
    fill(cell, COLOURS.milestone);
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  }
}

function writeHeading(cell: Cell, value: CellValue, numberFormat?: string) {
  cell.value = value;
  if (numberFormat) cell.numFmt = numberFormat;
  cell.font = { bold: true };
  cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  fill(cell, COLOURS.columnHeading);
  addBorder(cell);
}

// ---------------------------------------------------------------- activities

function writeActivities(context: Context) {
  const { project, sheet, lastColumn } = context;
  let row = firstActivityRow;
  for (const phase of PHASES) {
    sheet.getCell(row, 1).value = t(phase.name);
    for (let column = 1; column <= lastColumn; column += 1) {
      const cell = sheet.getCell(row, column);
      fill(cell, COLOURS.phaseHeading);
      cell.font = { bold: true };
    }
    row += 1;
    for (const activity of project.activities.filter((item) => item.phase === phase.id)) {
      writeActivity(context, activity, t(phase.name), row);
      row += 2;
    }
  }
  context.lastActivityRow = row - 1;

  for (const { milestone, column } of context.milestones) {
    sheet.mergeCells(firstActivityRow, column, context.lastActivityRow, column);
    const cell = sheet.getCell(firstActivityRow, column);
    // The symbol also keeps a milestone called "x" from counting as a lesson.
    cell.value = `◆ ${milestone.name}`;
    cell.alignment = { textRotation: 90, horizontal: 'center', vertical: 'top' };
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    fill(cell, COLOURS.milestone);
  }
}

/** Writes the planned row of an activity and the actual row below it. */
function writeActivity(context: Context, activity: Activity, phaseName: string, row: number) {
  const { project, sheet, lastColumn } = context;
  const nameOf = (id: string) => project.people.find((person) => person.id === id)?.name ?? '';
  const responsible =
    activity.responsible === EVERYONE ? t('Everyone') : nameOf(activity.responsible ?? '');
  const people = headcount(activity, project.people.length);
  const hours = hoursPerPerson(project, activity);
  const details = [
    phaseName,
    activity.label,
    activity.name,
    responsible,
    activity.contributorIds.map(nameOf).join(', '),
  ];

  details.forEach((text, index) => {
    const column = index + 1;
    const source = `${columnName(column)}${row}`;
    sheet.getCell(row, column).value = text === '' ? null : text;
    // The actual row repeats the details, so that each row can be read alone.
    const repeated = sheet.getCell(row + 1, column);
    repeated.value = formula(`IF(${source}="","",${source})`, text);
    repeated.font = { color: { argb: 'FF595959' } };
  });

  sheet.getCell(row, 6).value = formula(headcountFormula(row), people);
  sheet.getCell(row + 1, 6).value = formula(`F${row}`, people);
  sheet.getCell(row + 1, 6).font = { color: { argb: 'FF595959' } };
  sheet.getCell(row, 7).value = t('Planned');
  sheet.getCell(row + 1, 7).value = t('Actual');

  const countLessons = (chartRow: number) =>
    `COUNTIF($K${chartRow}:$${columnName(lastColumn)}${chartRow},"x")*${HOURS_PER_LESSON}`;
  sheet.getCell(row, 8).value = formula(countLessons(row), hours.planned);
  sheet.getCell(row + 1, 9).value = formula(countLessons(row + 1), hours.actual);
  sheet.getCell(row + 1, 10).value = formula(`I${row + 1}-H${row}`, difference(hours));

  for (const { day, first } of context.days) {
    day.lessons.forEach((lesson, index) => {
      if (activity.planned.includes(lesson.id)) sheet.getCell(row, first + index).value = 'x';
      if (activity.actual.includes(lesson.id)) sheet.getCell(row + 1, first + index).value = 'x';
    });
  }

  for (const chartRow of [row, row + 1]) {
    for (let column = 1; column <= lastColumn; column += 1) {
      const cell = sheet.getCell(chartRow, column);
      addBorder(cell);
      const isText = column >= 3 && column <= 5;
      cell.alignment = {
        vertical: 'middle',
        horizontal: isText || column < 3 ? 'left' : 'center',
        wrapText: isText,
      };
    }
    sheet.getCell(chartRow, 8).numFmt = HOURS_FORMAT;
    sheet.getCell(chartRow, 9).numFmt = HOURS_FORMAT;
    sheet.getCell(chartRow, 10).numFmt = DIFFERENCE_FORMAT;
  }
}

/**
 * Counts the distinct people of an activity. The commas are counted to find the
 * number of contributors. The responsible person is added unless they are also a
 * contributor.
 */
function headcountFormula(row: number): string {
  const contributors = `IF(E${row}="",0,LEN(E${row})-LEN(SUBSTITUTE(E${row},",",""))+1)`;
  const responsible = `IF(OR(D${row}="",${isInList(`D${row}`, `E${row}`)}),0,1)`;
  return `IF(D${row}="${t('Everyone')}",${TEAM_SIZE},MAX(1,${contributors}+${responsible}))`;
}

/**
 * Looks for a whole name in a comma-separated list. The commas around both texts
 * make sure that "Sam" is not found inside "Sam Example".
 */
function isInList(name: string, list: string): string {
  return `ISNUMBER(FIND(","&${name}&",",","&SUBSTITUTE(${list},", ",",")&","))`;
}

// ---------------------------------------------------------------- colours of the chart

function writeChartFormatting({ sheet, lastColumn, lastActivityRow }: Context) {
  const firstCell = `K${firstActivityRow}`;
  const lane = (marker: string, colour: string, textColour: string, priority: number) => ({
    type: 'expression' as const,
    priority,
    formulae: [`AND(${firstCell}="x",$G${firstActivityRow}="${marker}")`],
    style: {
      fill: {
        type: 'pattern' as const,
        pattern: 'solid' as const,
        bgColor: { argb: `FF${colour}` },
      },
      font: { color: { argb: `FF${textColour}` } },
    },
  });
  sheet.addConditionalFormatting({
    ref: `${firstCell}:${columnName(lastColumn)}${lastActivityRow}`,
    rules: [
      lane(t('Planned'), COLOURS.planned, '000000', 1),
      lane(t('Actual'), COLOURS.actual, 'FFFFFF', 2),
    ],
  });
  addPlanColours(sheet, `J${firstActivityRow}:J${lastActivityRow}`, 'above', 3);
}

/** Colours numbers green, or red when they are above or below zero. */
function addPlanColours(
  sheet: Worksheet,
  ref: string,
  redWhen: 'above' | 'below',
  priority: number,
) {
  const cell = ref.split(':')[0] ?? ref;
  const isRed = redWhen === 'above' ? `${cell}>0` : `${cell}<0`;
  const rule = (condition: string, colour: string, rulePriority: number) => ({
    type: 'expression' as const,
    priority: rulePriority,
    formulae: [`AND(ISNUMBER(${cell}),${condition})`],
    style: {
      fill: {
        type: 'pattern' as const,
        pattern: 'solid' as const,
        bgColor: { argb: `FF${colour}` },
      },
    },
  });
  sheet.addConditionalFormatting({
    ref,
    rules: [
      rule(isRed, COLOURS.overPlan, priority),
      rule(`NOT(${isRed})`, COLOURS.withinPlan, priority + 1),
    ],
  });
}

// ---------------------------------------------------------------- totals and legend

function writeTotals(context: Context) {
  const { project, sheet, lastActivityRow } = context;
  /** The part of a column that belongs to the activities. */
  const range = (column: string) => `$${column}$${firstActivityRow}:$${column}$${lastActivityRow}`;

  let row = lastActivityRow + 2;
  row = writeDayTotals(context, row, range) + 1;

  writeSectionHeading(sheet, row, t('Totals per phase'));
  const firstPhaseRow = row + 1;
  PHASES.forEach((phase, index) => {
    const phaseRow = firstPhaseRow + index;
    const team = (hours: string) =>
      `SUMPRODUCT(--(${range('A')}=$A${phaseRow}),${range('F')},${range(hours)})`;
    writeTotalRow(sheet, phaseRow, t(phase.name), phaseHours(project, phase.id), team);
  });
  row = firstPhaseRow + PHASES.length;
  const lastPhaseRow = row - 1;
  writeTotalRow(
    sheet,
    row,
    t('Total team hours'),
    totalHours(project),
    (hours) => `SUM(${hours}${firstPhaseRow}:${hours}${lastPhaseRow})`,
  );
  for (const column of [1, 8, 9, 10]) sheet.getCell(row, column).font = { bold: true };
  row += 2;

  writeSectionHeading(sheet, row, t('Totals per person'));
  row += 1;
  const firstPersonRow = row;
  for (const person of project.people) {
    const name = `$A${row}`;
    const isInvolved =
      `(${range('D')}="${t('Everyone')}")+(${range('D')}=${name})+` + isInList(name, range('E'));
    writeTotalRow(
      sheet,
      row,
      person.name,
      personHours(project, person.id),
      (hours) => `SUMPRODUCT(--((${isInvolved})>0),${range(hours)})`,
    );
    row += 1;
  }
  if (project.people.length > 0) {
    // Counting the names keeps the team size right when a person is added in Excel.
    sheet.getCell(parameterRow, 10).value = formula(
      `COUNTA($A$${firstPersonRow}:$A$${row - 1})`,
      project.people.length,
    );
  }
  writeTotalRow(
    sheet,
    row,
    t('Unassigned'),
    unassignedHours(project),
    (hours) =>
      `SUMPRODUCT(--(${range('D')}=""),--(${range('E')}=""),${range('F')},${range(hours)})`,
  );
  row += 2;

  row = writeMilestoneList(context, row);
  writeLegend(sheet, row);
}

function writeSectionHeading(sheet: Worksheet, row: number, title: string) {
  const texts: Record<number, string> = {
    1: title,
    8: t('Planned h'),
    9: t('Actual h'),
    10: t('Difference'),
  };
  sheet.mergeCells(row, 1, row, 7);
  for (const column of [1, 8, 9, 10]) {
    writeHeading(sheet.getCell(row, column), texts[column] ?? '');
  }
  sheet.getCell(row, 1).alignment = { horizontal: 'left' };
}

/** Writes a label with planned hours, actual hours and their difference. */
function writeTotalRow(
  sheet: Worksheet,
  row: number,
  label: string,
  hours: Hours,
  toFormula: (hoursColumn: 'H' | 'I') => string,
) {
  sheet.mergeCells(row, 1, row, 7);
  sheet.getCell(row, 1).value = label;
  sheet.getCell(row, 8).value = formula(toFormula('H'), hours.planned);
  sheet.getCell(row, 9).value = formula(toFormula('I'), hours.actual);
  sheet.getCell(row, 10).value = formula(`I${row}-H${row}`, difference(hours));
  for (const column of [1, 8, 9, 10]) addBorder(sheet.getCell(row, column));
  for (const column of [8, 9, 10]) {
    const cell = sheet.getCell(row, column);
    cell.numFmt = column === 10 ? DIFFERENCE_FORMAT : HOURS_FORMAT;
    cell.alignment = { horizontal: 'center' };
  }
  addPlanColours(sheet, `J${row}`, 'above', row * 10);
}

/** Writes the hours of every day below the chart and returns the next free row. */
function writeDayTotals(
  { project, sheet, days, lastColumn, lastActivityRow }: Context,
  startRow: number,
  range: (column: string) => string,
): number {
  writeSectionHeading(sheet, startRow, t('Totals per day'));
  const plannedRow = startRow + 1;
  const actualRow = startRow + 2;
  const availableRow = startRow + 3;
  const plannedReserveRow = startRow + 4;
  const actualReserveRow = startRow + 5;
  const labels: Text[] = [
    'Planned team hours',
    'Actual team hours',
    'Available time',
    'Reserve (available − planned)',
    'Reserve (available − actual)',
  ];
  labels.forEach((label, index) => {
    const row = plannedRow + index;
    sheet.mergeCells(row, 1, row, 7);
    sheet.getCell(row, 1).value = t(label);
    addBorder(sheet.getCell(row, 1));
  });

  const write = (row: number, column: number, text: string, result: number, span = 1) => {
    if (span > 1) sheet.mergeCells(row, column, row, column + span - 1);
    const cell = sheet.getCell(row, column);
    cell.value = formula(text, result);
    cell.numFmt = HOURS_FORMAT;
    cell.alignment = { horizontal: 'center' };
    addBorder(cell);
  };

  // Totals of the whole project in the columns for planned and actual hours.
  const total = totalHours(project);
  const left = reserve(project);
  const lessons = `COUNT($K$${timeRow}:$${columnName(lastColumn)}$${timeRow})`;
  const available = `${lessons}*${HOURS_PER_LESSON}*${TEAM_SIZE}`;
  write(plannedRow, 8, `SUMPRODUCT(${range('F')},${range('H')})`, total.planned);
  write(actualRow, 9, `SUMPRODUCT(${range('F')},${range('I')})`, total.actual);
  write(availableRow, 8, available, availableHours(project));
  write(availableRow, 9, available, availableHours(project));
  write(plannedReserveRow, 8, `H${availableRow}-H${plannedRow}`, left.planned);
  write(actualReserveRow, 9, `I${availableRow}-I${actualRow}`, left.actual);

  for (const { day, first, last } of days) {
    const from = columnName(first);
    const to = columnName(last);
    const span = last - first + 1;
    const hours = dayHours(project, day);
    const availableToday = availableOnDay(project, day);
    const marked = (marker: string) =>
      `SUMPRODUCT((${from}$${firstActivityRow}:${to}$${lastActivityRow}="x")` +
      `*(${range('G')}="${marker}")*${range('F')})*${HOURS_PER_LESSON}`;
    write(plannedRow, first, marked(t('Planned')), hours.planned, span);
    write(actualRow, first, marked(t('Actual')), hours.actual, span);
    write(
      availableRow,
      first,
      `COUNT(${from}$${timeRow}:${to}$${timeRow})*${HOURS_PER_LESSON}*${TEAM_SIZE}`,
      availableToday,
      span,
    );
    const rest = (row: number) => `${from}${availableRow}-${from}${row}`;
    write(plannedReserveRow, first, rest(plannedRow), availableToday - hours.planned, span);
    write(actualReserveRow, first, rest(actualRow), availableToday - hours.actual, span);
  }
  addPlanColours(
    sheet,
    `H${plannedReserveRow}:${columnName(lastColumn)}${actualReserveRow}`,
    'below',
    5,
  );
  return actualReserveRow + 1;
}

function writeMilestoneList({ sheet, days, milestones }: Context, startRow: number): number {
  if (milestones.length === 0) return startRow;
  sheet.mergeCells(startRow, 1, startRow, 7);
  sheet.mergeCells(startRow, 8, startRow, 10);
  writeHeading(sheet.getCell(startRow, 1), t('Milestones'));
  sheet.getCell(startRow, 1).alignment = { horizontal: 'left' };
  writeHeading(sheet.getCell(startRow, 8), t('After'));
  milestones.forEach(({ milestone, code, column }, index) => {
    const row = startRow + 1 + index;
    sheet.mergeCells(row, 2, row, 7);
    sheet.mergeCells(row, 8, row, 10);
    const codeCell = sheet.getCell(row, 1);
    codeCell.value = code;
    codeCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    fill(codeCell, COLOURS.milestone);
    sheet.getCell(row, 2).value = milestone.name;
    const day = days.filter((item) => item.last < column).at(-1);
    const date = sheet.getCell(row, 8);
    if (day) {
      const source = `${columnName(day.first)}$${dateRow}`;
      date.value = formula(source, toExcelDate(day.day.date));
    }
    date.numFmt = DATE_FORMATS[currentLanguage()];
    date.alignment = { horizontal: 'center' };
    for (const cellColumn of [1, 2, 8]) addBorder(sheet.getCell(row, cellColumn));
  });
  return startRow + milestones.length + 2;
}

function writeLegend(sheet: Worksheet, startRow: number) {
  sheet.mergeCells(startRow, 1, startRow, 7);
  writeHeading(sheet.getCell(startRow, 1), t('Legend'));
  sheet.getCell(startRow, 1).alignment = { horizontal: 'left' };
  const entries: [sample: string, colour: string, text: Text][] = [
    ['x', COLOURS.planned, 'Planned lesson'],
    ['x', COLOURS.actual, 'Lesson in which the work was done'],
    ['M', COLOURS.milestone, 'Milestone'],
    ['', COLOURS.input, 'Value that can be changed'],
    ['', COLOURS.withinPlan, 'Within the plan or the available time'],
    ['', COLOURS.overPlan, 'Over the plan or the available time'],
  ];
  entries.forEach(([sample, colour, text], index) => {
    const row = startRow + 1 + index;
    const sampleCell = sheet.getCell(row, 1);
    sampleCell.value = sample || null;
    sampleCell.alignment = { horizontal: 'center' };
    fill(sampleCell, colour);
    addBorder(sampleCell);
    if (colour === COLOURS.actual || colour === COLOURS.milestone) {
      sampleCell.font = { color: { argb: 'FFFFFFFF' } };
    }
    sheet.mergeCells(row, 2, row, 7);
    sheet.getCell(row, 2).value = t(text);
  });
}

// ---------------------------------------------------------------- page

function setUpPage({ project, sheet }: Context) {
  // Keep the headings, the IDs and the activity names visible while scrolling.
  sheet.views = [{ state: 'frozen', xSplit: 3, ySplit: timeRow, showGridLines: false }];
  sheet.pageSetup = {
    paperSize: 8 as ExcelJS.PaperSize, // The number 8 stands for A3.
    orientation: 'landscape',
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0, // As many pages below each other as necessary.
    printTitlesRow: `${weekRow}:${timeRow}`,
    margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 },
  };
  sheet.headerFooter.oddFooter = t('Page &P of &N');
  // Without lessons, the chart consists of one narrow empty column.
  if (allLessons(project).length === 0) sheet.getColumn(firstLessonColumn).width = 6.5;
}
