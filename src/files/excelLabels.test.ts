import { expect, test } from 'vitest';
import {
  ANY_SECTION,
  COLUMN_LABELS,
  EVERYONE_LABEL,
  HOURS_PER_LESSON_LABEL,
  PEOPLE_SECTION,
} from './excelLabels';

test('German and English column headings are recognised', () => {
  expect(COLUMN_LABELS.name.test('Aktivität')).toBe(true);
  expect(COLUMN_LABELS.name.test('Activity')).toBe(true);
  expect(COLUMN_LABELS.responsible.test('Verantwortliche Person')).toBe(true);
  expect(COLUMN_LABELS.marker.test('Soll / Ist')).toBe(true);
  expect(COLUMN_LABELS.marker.test('Planned / Actual')).toBe(true);
  expect(COLUMN_LABELS.label.test('Identity')).toBe(false);
});

test('the parts below the chart are recognised', () => {
  expect(ANY_SECTION.test('Totals per phase')).toBe(true);
  expect(ANY_SECTION.test('Stunden pro Person')).toBe(true);
  expect(ANY_SECTION.test('Totally new idea')).toBe(false);
  expect(PEOPLE_SECTION.test('Totals per person')).toBe(true);
  expect(PEOPLE_SECTION.test('Totals per phase')).toBe(false);
});

test('other fixed words are recognised', () => {
  expect(HOURS_PER_LESSON_LABEL.test('Stunden pro Lektion:')).toBe(true);
  expect(EVERYONE_LABEL.test('Alle')).toBe(true);
  expect(EVERYONE_LABEL.test('Alleine')).toBe(false);
});
