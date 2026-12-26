import { afterEach, expect, test } from 'vitest';
import { GERMAN } from './german';
import { setLanguage, t } from './language';

afterEach(() => {
  setLanguage('en');
});

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

test('values are filled in, wherever they stand in the sentence', () => {
  expect(t('Delete {name}?', { name: 'Mia Sample' })).toBe('Delete Mia Sample?');
  setLanguage('de');
  expect(t('Delete {name}?', { name: 'Mia Sample' })).toBe('Mia Sample löschen?');
});

test('a value that looks like a placeholder stays as it is', () => {
  expect(t('{name} (copy)', { name: '{name} $1' })).toBe('{name} $1 (copy)');
});

test.each(Object.entries(GERMAN))('"%s" has the same values in German', (english, german) => {
  expect(placeholders(german)).toEqual(placeholders(english));
  // Swiss spelling uses "ss".
  expect(german).not.toContain('ß');
});
