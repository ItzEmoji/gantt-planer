import { expect, test } from 'vitest';
import { createId } from './ids';

test('identifiers are long and do not repeat', () => {
  const ids = Array.from({ length: 1000 }, createId);
  expect(new Set(ids).size).toBe(1000);
  expect(ids[0]).toMatch(/^[0-9a-f]{24}$/);
});
