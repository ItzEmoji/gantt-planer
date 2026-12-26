import { expect, test } from 'vitest';
import { findPerson, personNameProblem } from './names';

const people = [
  { id: 'noah', name: 'Noah Example' },
  { id: 'juerg', name: 'Jürg Müller-Muster' },
];

test('a duplicate name is refused, ignoring case and surrounding spaces', () => {
  expect(personNameProblem('  noah EXAMPLE ', people)).toContain('already in the team');
  expect(personNameProblem('JÜRG müller-muster', people)).toContain('already in the team');
});

test('a name that is contained in another name is allowed', () => {
  expect(personNameProblem('Noah', people)).toBeNull();
  expect(findPerson(people, 'Noah')).toBeUndefined();
});

test('a person can keep or change the spelling of their own name', () => {
  expect(personNameProblem('noah example', people, 'noah')).toBeNull();
});

test('names that would break the Excel file are refused', () => {
  expect(personNameProblem(' ', people)).toBe('Enter a name.');
  expect(personNameProblem('Example, Noah', people)).toContain('comma');
  expect(personNameProblem('everyone', people)).toContain('whole team');
});
