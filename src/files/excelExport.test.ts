import ExcelJS, { type Worksheet } from 'exceljs';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { totalHours } from '../domain/calculations';
import { createDemoProject } from '../domain/demo';
import { createEmptyProject } from '../domain/project';
import { testActivity, testProject } from '../domain/testing';
import { EVERYONE, type Project } from '../domain/types';
import { GERMAN } from '../language/german';
import { setLanguage } from '../language/language';
import { exportExcel } from './excelExport';

/** Exports a project and reads the file again, like Excel would. */
async function exportAndRead(project: Project, sheetName = 'Schedule'): Promise<Worksheet> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await exportExcel(project));
  const sheet = workbook.getWorksheet(sheetName);
  if (!sheet) throw new Error('The sheet is missing.');
  return sheet;
}

/** Finds the first row with a text in column A. */
function rowOf(sheet: Worksheet, text: string): number {
  for (let row = 1; row <= sheet.rowCount; row += 1) {
    if (sheet.getCell(row, 1).value === text) return row;
  }
  throw new Error(`"${text}" is missing.`);
}

const project = testProject([
  testActivity({
    label: 'I1',
    name: 'Prüfung für Zürich',
    responsible: 'sam',
    contributorIds: ['sam', 'sam-example'],
    planned: ['l1', 'l2'],
    actual: ['l1', 'l2', 'l4'],
  }),
  testActivity({ id: 'a2', phase: 'plan', responsible: EVERYONE, planned: ['l4'] }),
  testActivity({ id: 'a3', phase: 'plan', planned: ['l5'] }),
]);
project.milestones = [{ id: 'm1', name: 'New year', afterDayId: 'd1' }];

describe('the exported schedule', () => {
  let sheet: Worksheet;
  beforeAll(async () => {
    sheet = await exportAndRead(project);
  });

  test('has English headings and the two input values', () => {
    const headings = Array.from({ length: 10 }, (_, index) => sheet.getCell(3, index + 1).value);
    expect(headings).toEqual([
      'Phase',
      'ID',
      'Activity',
      'Responsible',
      'Contributors',
      'Headcount',
      'Planned / Actual',
      'Planned h per person',
      'Actual h per person',
      'Difference',
    ]);
    expect(sheet.getCell('H2').value).toBe(0.75);
    expect(sheet.getCell('J2').result).toBe(2);
  });

  test('contains real dates and times across the new year', () => {
    expect(sheet.getCell('K3').result).toBe(53);
    expect(sheet.getCell('K4').value).toEqual(new Date('2026-12-31T00:00:00Z'));
    expect(sheet.getCell('O4').value).toEqual(new Date('2027-01-07T00:00:00Z'));
    const time = sheet.getCell('K5').value;
    expect(time).toBeInstanceOf(Date);
    expect((time as Date).toISOString()).toContain('T13:55:00');
  });

  test('puts the milestone in its own column after its day', () => {
    expect(sheet.getCell('N3').value).toBe('M1');
    expect(sheet.getCell('N6').value).toBe('◆ New year');
  });

  test('has a planned and an actual row with marked lessons', () => {
    expect(sheet.getCell('A7').value).toBe('Inform');
    expect(sheet.getCell('C7').value).toBe('Prüfung für Zürich');
    expect(sheet.getCell('E7').value).toBe('Sam, Sam Example');
    expect([sheet.getCell('G7').value, sheet.getCell('G8').value]).toEqual(['Planned', 'Actual']);
    expect(['K7', 'L7', 'M7', 'O7'].map((cell) => sheet.getCell(cell).value)).toEqual([
      'x',
      'x',
      null,
      null,
    ]);
    expect(sheet.getCell('O8').value).toBe('x');
  });

  test('calculates with live formulas that already contain their results', () => {
    expect(sheet.getCell('H7').value).toMatchObject({
      formula: 'COUNTIF($K7:$Q7,"x")*$H$2',
      result: 1.5,
    });
    expect(sheet.getCell('F7').result).toBe(2);
    expect(sheet.getCell('I8').result).toBe(2.25);
    expect(sheet.getCell('J8').value).toMatchObject({ formula: 'I8-H7', result: 0.75 });
  });

  test('has totals per phase, person and day', () => {
    const results = (row: number) => [8, 9, 10].map((column) => sheet.getCell(row, column).result);
    expect(results(rowOf(sheet, 'Total team hours'))).toEqual([5.25, 4.5, -0.75]);
    expect(results(rowOf(sheet, 'Sam'))).toEqual([2.25, 2.25, 0]);
    expect(results(rowOf(sheet, 'Unassigned'))).toEqual([0.75, 0, -0.75]);
    expect(sheet.getCell(rowOf(sheet, 'Planned team hours'), 11).result).toBe(3);
    expect(sheet.getCell(rowOf(sheet, 'Reserve (available − planned)'), 8).result).toBe(3.75);
  });

  test('colours lessons through conditional formatting', () => {
    const formats = (
      sheet as unknown as {
        conditionalFormattings: { ref: string; rules: { formulae: string[] }[] }[];
      }
    ).conditionalFormattings;
    const chart = formats.find((format) => format.ref.startsWith('K6:Q'));
    expect(chart?.rules.map((rule) => rule.formulae[0])).toEqual([
      'AND(K6="x",$G6="Planned")',
      'AND(K6="x",$G6="Actual")',
    ]);
  });

  test('freezes the headings and prints on A3 landscape, one page wide', () => {
    expect(sheet.views[0]).toMatchObject({ state: 'frozen', xSplit: 3, ySplit: 5 });
    expect(sheet.pageSetup).toMatchObject({
      paperSize: 8,
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: '3:5',
    });
  });
});

test('text that looks like a formula stays text', async () => {
  const texts = ['=1+1', '+49', '-5', '@SUM(A1)'];
  const sheet = await exportAndRead(
    testProject(texts.map((name, index) => testActivity({ id: `a${index}`, name }))),
  );
  texts.forEach((text, index) => {
    const cell = sheet.getCell(7 + index * 2, 3);
    expect(cell.value).toBe(text);
    expect(cell.type).toBe(ExcelJS.ValueType.String);
  });
});

test('an empty project gives a valid file', async () => {
  const sheet = await exportAndRead(createEmptyProject('Empty'));
  expect(sheet.getCell('A1').value).toBe('Empty');
  expect(sheet.getCell('J2').value).toBe(0);
});

test('the total of the demo project matches the application', async () => {
  const demo = createDemoProject();
  const sheet = await exportAndRead(demo);
  expect(sheet.getCell(rowOf(sheet, 'Total team hours'), 8).result).toBe(totalHours(demo).planned);
});

describe('in German', () => {
  afterEach(() => {
    setLanguage('en');
  });

  test('every label and every formula is in German', async () => {
    const english = await exportAndRead(project);
    setLanguage('de');
    const german = await exportAndRead(project, 'Zeitplan');
    expect(german.getCell('G3').value).toBe('Soll / Ist');
    expect(german.getCell('A7').value).toBe('Informieren');
    expect([german.getCell('G7').value, german.getCell('G8').value]).toEqual(['Soll', 'Ist']);
    expect(german.getCell('K3').numFmt).toBe('"KW "0');
    expect(german.getCell('K4').numFmt).toBe('[$-807]ddd d.m.yyyy');

    const words = Object.entries(GERMAN).filter(([text, translation]) => text !== translation);
    const labels = new Set(words.map(([text]) => text));
    english.eachRow((row, rowNumber) => {
      row.eachCell((cell, column) => {
        const other = german.getCell(rowNumber, column);
        // The numbers are the same, and no English label is left.
        if (typeof cell.result === 'number') expect(other.result).toBe(cell.result);
        if (typeof other.value === 'string') expect(labels).not.toContain(other.value);
        expect(other.formula ?? '').not.toMatch(/"(Planned|Actual|Everyone)"/);
      });
    });
  });
});
