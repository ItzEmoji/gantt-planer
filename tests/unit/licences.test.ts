import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

/** Licences that may be combined with the GNU GPL version 3. */
const COMPATIBLE = [
  'MIT',
  'ISC',
  'BSD-3-Clause',
  'MIT OR GPL-3.0-or-later',
  'MIT AND BSD-3-Clause',
];

/** Name, licence and text of every package in the notices. */
const notices = readFileSync('public/THIRD-PARTY-LICENSES.txt', 'utf8')
  .split(`\n\n${'-'.repeat(72)}\n\n`)
  .slice(1)
  .map((part) => {
    const [heading = '', ...text] = part.split('\n\n');
    const [, name, licence] = /^(\S+) \((.+)\)$/.exec(heading) ?? [];
    return { name, licence, text: text.join('\n\n') };
  });

/** ExcelJS lists the source files of its browser version in a source map. */
function packagesInsideExcelJs(): string[] {
  const map = JSON.parse(readFileSync('node_modules/exceljs/dist/exceljs.min.js.map', 'utf8')) as {
    sources: string[];
  };
  const names = map.sources.flatMap(
    (source) => /.*node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(source)?.[1] ?? [],
  );
  return [...new Set(names)];
}

test('the notices list exactly the packages that users receive', () => {
  const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8')) as {
    dependencies: Record<string, string>;
  };
  // React DOM needs the package "scheduler".
  const expected = [...Object.keys(dependencies), 'scheduler', ...packagesInsideExcelJs()];
  expect(notices.map((notice) => notice.name).sort()).toEqual(expected.sort());
});

test('every licence has a text and is compatible with the GPL version 3', () => {
  for (const { name, licence, text } of notices) {
    expect(COMPATIBLE, name).toContain(licence);
    expect(text, name).toMatch(/copyright/i);
  }
});
