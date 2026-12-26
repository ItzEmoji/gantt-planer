import { expect, test } from 'vitest';
import { columnName } from './excelLayout';

test('columns are named like in Excel', () => {
  expect([1, 11, 26, 27, 52, 53, 702, 703].map(columnName)).toEqual([
    'A',
    'K',
    'Z',
    'AA',
    'AZ',
    'BA',
    'ZZ',
    'AAA',
  ]);
});
