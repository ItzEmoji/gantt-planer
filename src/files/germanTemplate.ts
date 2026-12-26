import ExcelJS from 'exceljs';

/** Values of one activity in the test template. Lessons are column letters. */
interface TemplateActivity {
  id?: string;
  name?: string;
  responsible?: string;
  contributors?: string;
  planned?: string[];
  actual?: string[];
}

/**
 * Builds a workbook with the structure of the German IPERKA template and invented
 * names. It contains the traps of the real file: empty rows, missing IDs, formulas
 * in the actual rows, a holiday gap and a milestone between two days.
 */
export async function buildGermanTemplate(): Promise<ArrayBuffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Zeitplan');
  sheet.getCell('A1').value = 'Zeitplan Musterprojekt';
  sheet.getCell('G2').value = 'Stunden pro Lektion';
  sheet.getCell('H2').value = 0.75;
  sheet.getCell('I2').value = 'Anzahl Personen';
  sheet.getCell('J2').value = 3;

  const headings = [
    'Phase',
    'ID',
    'Aktivität',
    'Verantwortlich',
    'Mitwirkende',
    'Anzahl',
    'Soll / Ist',
    'Soll (h)',
    'Ist (h)',
    'Differenz',
  ];
  headings.forEach((heading, index) => (sheet.getCell(3, index + 1).value = heading));

  // K to M and O to Q are lessons. N is a milestone.
  const days: [first: number, date: string, week: number][] = [
    [11, '2026-12-17', 51],
    [15, '2027-01-07', 1],
  ];
  for (const [first, date, week] of days) {
    sheet.getCell(3, first).value = `KW ${week}`;
    sheet.getCell(4, first).value = new Date(`${date}T00:00:00Z`);
    sheet.getCell(4, first).numFmt = 'dd.mm.yyyy';
    sheet.mergeCells(4, first, 4, first + 2);
    ['13:55', '14:45', '15:35'].forEach((time, index) => {
      const cell = sheet.getCell(5, first + index);
      cell.value = (Number(time.slice(0, 2)) * 60 + Number(time.slice(3))) / 1440;
      cell.numFmt = 'hh:mm';
    });
  }

  const phases: [name: string, activities: TemplateActivity[]][] = [
    [
      'Informieren',
      [
        {
          id: 'I1',
          name: 'Auftrag für Zürich prüfen',
          responsible: 'Alle',
          planned: ['K'],
          actual: ['K'],
        },
        {},
        {
          id: 'I7',
          name: 'Fragen klären',
          responsible: 'Mia Sample',
          contributors: 'Mia Sample,  Noah Example',
          planned: ['L', 'M'],
          actual: ['L', 'M', 'O'],
        },
      ],
    ],
    ['Planen', [{ name: 'Ohne ID', responsible: 'Tim Testcase', planned: ['P'] }, {}, {}]],
    ['Entscheiden', [{ id: 'E1', name: 'Noch ohne Lektionen' }]],
    ['Realisieren', [{}]],
    ['Kontrollieren', [{}]],
    ['Auswerten', [{ id: 'A1', name: 'Fazit', contributors: 'Lena Placeholder', planned: ['Q'] }]],
    ['Administratives', [{ name: 'Pufferzeit', planned: ['Q'] }]],
  ];

  let row = 6;
  for (const [phase, activities] of phases) {
    sheet.getCell(row, 1).value = phase;
    row += 1;
    for (const activity of activities) {
      sheet.getCell(row, 2).value = activity.id ?? null;
      sheet.getCell(row, 3).value = activity.name ?? null;
      sheet.getCell(row, 4).value = activity.responsible ?? null;
      sheet.getCell(row, 5).value = activity.contributors ?? null;
      for (const column of ['B', 'C', 'D', 'E']) {
        const result = sheet.getCell(`${column}${row}`).value as string | null;
        // An empty cell is repeated as 0, which must not become a name.
        sheet.getCell(`${column}${row + 1}`).value = {
          formula: `${column}${row}`,
          result: result ?? 0,
        };
      }
      sheet.getCell(row, 7).value = 'Soll';
      sheet.getCell(row + 1, 7).value = 'Ist';
      for (const column of activity.planned ?? []) sheet.getCell(`${column}${row}`).value = 'x';
      for (const column of activity.actual ?? []) sheet.getCell(`${column}${row + 1}`).value = 'X';
      row += 2;
    }
  }
  for (let green = 3; green < row; green += 1) {
    sheet.getCell(green, 14).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF548235' },
    };
  }

  row += 1;
  const below: (string | null)[] = [
    'Total pro Tag',
    null,
    'Stunden pro Person',
    'Noah Example',
    'Mia Sample',
    'Tim Testcase',
    'Total',
    null,
    'Legende',
    'Geplant',
    null,
    'Meilensteine',
    'Planung abgeschlossen',
  ];
  below.forEach((text, index) => (sheet.getCell(row + index, 1).value = text));

  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}
