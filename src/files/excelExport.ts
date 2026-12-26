import ExcelJS, { type Cell, type CellValue, type Worksheet } from 'exceljs';
import { difference, headcount, hoursPerPerson } from '../domain/calculations';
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
import { COLOURS, columnName, COLUMNS, LAYOUT } from './excelLayout';

const { parameterRow, weekRow, dateRow, timeRow, firstActivityRow, firstLessonColumn } = LAYOUT;
const HOURS_FORMAT = '0.00';
const DIFFERENCE_FORMAT = '+0.00;-0.00;0.00';
// The code 809 asks for English names, whatever language Excel uses.
const DATE_FORMAT = '[$-809]ddd d mmm yyyy';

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

/** Creates the Excel file of a project. */
export async function exportExcel(project: Project): Promise<ArrayBuffer> {
  const workbook = buildWorkbook(project);
  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}

function buildWorkbook(project: Project): ExcelJS.Workbook {
  const workbook = new ExcelJS.Workbook();
  // Excel calculates everything again when it opens the file.
  workbook.calcProperties.fullCalcOnLoad = true;
  const sheet = workbook.addWorksheet('Schedule');

  const context = planColumns(project, sheet);
  writeHeader(context);
  writeActivities(context);
  writeChartFormatting(context);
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

  sheet.getCell(parameterRow, 7).value = 'Hours per lesson';
  sheet.getCell(parameterRow, 8).value = project.hoursPerLesson;
  sheet.getCell(parameterRow, 9).value = 'People';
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
    writeHeading(sheet.getCell(weekRow, column), heading);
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
      '"Week "0',
    );
    writeHeading(sheet.getCell(dateRow, first), toExcelDate(day.date), DATE_FORMAT);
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
    sheet.getCell(row, 1).value = phase.name;
    for (let column = 1; column <= lastColumn; column += 1) {
      const cell = sheet.getCell(row, column);
      fill(cell, COLOURS.phaseHeading);
      cell.font = { bold: true };
    }
    row += 1;
    for (const activity of project.activities.filter((item) => item.phase === phase.id)) {
      writeActivity(context, activity, phase.name, row);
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
    activity.responsible === EVERYONE ? 'Everyone' : nameOf(activity.responsible ?? '');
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
  sheet.getCell(row, 7).value = 'Planned';
  sheet.getCell(row + 1, 7).value = 'Actual';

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
  return `IF(D${row}="Everyone",${TEAM_SIZE},MAX(1,${contributors}+${responsible}))`;
}

/**
 * Looks for a whole name in a comma-separated list. The commas around both texts
 * make sure that "Noah" is not found inside "Noah Example".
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
      lane('Planned', COLOURS.planned, '000000', 1),
      lane('Actual', COLOURS.actual, 'FFFFFF', 2),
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
  sheet.headerFooter.oddFooter = 'Page &P of &N';
  // Without lessons, the chart consists of one narrow empty column.
  if (allLessons(project).length === 0) sheet.getColumn(firstLessonColumn).width = 6.5;
}
