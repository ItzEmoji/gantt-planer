import { expect, test } from 'vitest';
import { toFileName } from './download';

test('file names keep umlauts but lose forbidden characters', () => {
  expect(toFileName('Demo: Größe / Übung?')).toBe('Demo Größe Übung');
  expect(toFileName('Version 1.')).toBe('Version 1');
  expect(toFileName(' ../ ')).toBe('schedule');
});
