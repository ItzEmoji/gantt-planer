import { expect, test } from 'vitest';
import { createEmptyProject } from '../domain/project';
import { recordChange, redo, startHistory, undo } from './history';

const [one, two, three] = ['One', 'Two', 'Three'].map(createEmptyProject) as [
  ReturnType<typeof createEmptyProject>,
  ReturnType<typeof createEmptyProject>,
  ReturnType<typeof createEmptyProject>,
];

test('changes can be undone and repeated in order', () => {
  const history = recordChange(recordChange(startHistory(one), two), three);
  const undone = undo(undo(history));
  expect(undone.present).toBe(one);
  expect(redo(undone).present).toBe(two);
  expect(redo(redo(undone)).present).toBe(three);
});

test('a new change after undo replaces the undone versions', () => {
  const history = recordChange(undo(recordChange(startHistory(one), two)), three);
  expect(history.present).toBe(three);
  expect(redo(history)).toBe(history);
  expect(undo(history).present).toBe(one);
});

test('nothing happens at both ends and without a real change', () => {
  const history = startHistory(one);
  expect(undo(history)).toBe(history);
  expect(redo(history)).toBe(history);
  expect(recordChange(history, one)).toBe(history);
});
