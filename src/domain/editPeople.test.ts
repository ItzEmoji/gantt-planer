import { expect, test } from 'vitest';
import { activitiesNaming, addPerson, removePerson, renamePerson } from './editPeople';
import { testActivity, testProject } from './testing';
import { EVERYONE } from './types';

const project = testProject([
  testActivity({ id: 'a1', responsible: 'sam', contributorIds: ['sam-example'] }),
  testActivity({ id: 'a2', responsible: EVERYONE, contributorIds: ['sam'] }),
]);

test('a new person gets a name without surrounding spaces', () => {
  expect(addPerson(project, '  Zoë Müller ').people.at(-1)?.name).toBe('Zoë Müller');
});

test('renaming a person keeps all assignments', () => {
  const changed = renamePerson(project, 'sam', 'Samuel');
  expect(changed.people[0]).toEqual({ id: 'sam', name: 'Samuel' });
  expect(changed.activities).toEqual(project.activities);
});

test('deleting a person removes them from every activity', () => {
  expect(activitiesNaming(project, 'sam').map((activity) => activity.id)).toEqual(['a1']);
  const changed = removePerson(project, 'sam');
  expect(changed.people.map((person) => person.id)).toEqual(['sam-example']);
  expect(changed.activities).toMatchObject([
    { responsible: null, contributorIds: ['sam-example'] },
    { responsible: EVERYONE, contributorIds: [] },
  ]);
});
