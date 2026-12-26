import { expect, test } from 'vitest';
import { activitiesNaming, addPerson, removePerson, renamePerson } from './editPeople';
import { testActivity, testProject } from './testing';
import { EVERYONE } from './types';

const project = testProject([
  testActivity({ id: 'a1', responsible: 'noah', contributorIds: ['noah-example'] }),
  testActivity({ id: 'a2', responsible: EVERYONE, contributorIds: ['noah'] }),
]);

test('a new person gets a name without surrounding spaces', () => {
  expect(addPerson(project, '  Zoë Müller ').people.at(-1)?.name).toBe('Zoë Müller');
});

test('renaming a person keeps all assignments', () => {
  const changed = renamePerson(project, 'noah', 'Noel');
  expect(changed.people[0]).toEqual({ id: 'noah', name: 'Noel' });
  expect(changed.activities).toEqual(project.activities);
});

test('deleting a person removes them from every activity', () => {
  expect(activitiesNaming(project, 'noah').map((activity) => activity.id)).toEqual(['a1']);
  const changed = removePerson(project, 'noah');
  expect(changed.people.map((person) => person.id)).toEqual(['noah-example']);
  expect(changed.activities).toMatchObject([
    { responsible: null, contributorIds: ['noah-example'] },
    { responsible: EVERYONE, contributorIds: [] },
  ]);
});
