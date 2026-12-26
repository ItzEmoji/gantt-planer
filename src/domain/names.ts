import type { Person } from './types';

/** Words that mean the whole team and are therefore not allowed as names. */
const RESERVED_NAMES = ['everyone', 'alle'];

/** Simplifies a name so that upper case and surrounding spaces do not matter. */
export function nameKey(name: string): string {
  return name.trim().toLowerCase();
}

/** Finds a person by name, ignoring case and surrounding spaces. */
export function findPerson(people: Person[], name: string): Person | undefined {
  return people.find((person) => nameKey(person.name) === nameKey(name));
}

/**
 * Checks the name of a person and explains the problem, or returns null when the
 * name is fine. Pass the person's own ID when an existing person is renamed.
 */
export function personNameProblem(name: string, people: Person[], ownId?: string): string | null {
  if (name.trim() === '') return 'Enter a name.';
  if (name.includes(',')) {
    return 'A name cannot contain a comma, because commas separate the contributors in Excel.';
  }
  if (RESERVED_NAMES.includes(nameKey(name))) {
    return `"${name.trim()}" means the whole team. Choose a different name.`;
  }
  const existing = findPerson(people, name);
  if (existing && existing.id !== ownId) {
    return `"${existing.name}" is already in the team. Add something that tells them apart.`;
  }
  return null;
}
