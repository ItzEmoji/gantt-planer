import { expect, test } from 'vitest';
import { findPerson, personNameProblem } from './names';

const people = [
  { id: 'sam', name: 'Sam Example' },
  { id: 'juerg', name: 'Jürg Müller-Muster' },
];

test('a duplicate name is refused, ignoring case and surrounding spaces', () => {
  expect(personNameProblem('  sam EXAMPLE ', people)).toContain('already in the team');
  expect(personNameProblem('JÜRG müller-muster', people)).toContain('already in the team');
});

test('a name that is contained in another name is allowed', () => {
  expect(personNameProblem('Sam', people)).toBeNull();
  expect(findPerson(people, 'Sam')).toBeUndefined();
});

test('a person can keep or change the spelling of their own name', () => {
  expect(personNameProblem('sam example', people, 'sam')).toBeNull();
});

test('names that would break the Excel file are refused', () => {
  expect(personNameProblem(' ', people)).toBe('Enter a name.');
  expect(personNameProblem('Example, Sam', people)).toContain('comma');
  expect(personNameProblem('everyone', people)).toContain('whole team');
});
