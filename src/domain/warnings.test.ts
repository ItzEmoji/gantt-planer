import { expect, test } from 'vitest';
import { createEmptyProject } from './project';
import { testActivity, testProject } from './testing';
import { EVERYONE } from './types';
import { findWarnings } from './warnings';

test('an empty project has no warnings', () => {
  expect(findWarnings(createEmptyProject())).toEqual([]);
});

test('a well planned activity has no warnings', () => {
  const activity = testActivity({ responsible: 'noah', planned: ['l1'], actual: ['l1'] });
  expect(findWarnings(testProject([activity]))).toEqual([]);
});

test('a person in two activities during the same lesson is reported', () => {
  const warnings = findWarnings(
    testProject([
      testActivity({ id: 'a1', label: 'I1', responsible: 'noah', planned: ['l1'] }),
      testActivity({ id: 'a2', label: 'I2', responsible: EVERYONE, planned: ['l1', 'l2'] }),
    ]),
  );
  expect(warnings).toEqual([
    {
      kind: 'person-double-booked',
      message:
        'Noah is planned for 2 activities at the same time on Thu 31 Dec 2026, 13:55: ' +
        'I1 Test activity, I2 Test activity.',
      activityIds: ['a1', 'a2'],
    },
  ]);
});

test('a day with more planned hours than time is reported', () => {
  const everything = { responsible: EVERYONE, planned: ['l1', 'l2', 'l3'] };
  const warnings = findWarnings(
    testProject([
      testActivity({ id: 'a1', ...everything }),
      testActivity({ id: 'a2', responsible: null, planned: ['l1'] }),
    ]),
  );
  expect(warnings.map((warning) => warning.kind)).toEqual(['day-overbooked', 'no-responsible']);
  expect(warnings[0]?.message).toContain('5.25 h are planned, but the team has only 4.5 h');
});

test('contributors do not replace a responsible person', () => {
  const warnings = findWarnings(testProject([testActivity({ contributorIds: ['noah'] })]));
  expect(warnings.map((warning) => warning.kind)).toEqual(['no-responsible']);
});

test('an activity that took longer than planned is reported', () => {
  const warnings = findWarnings(
    testProject([testActivity({ responsible: 'noah', planned: ['l1'], actual: ['l1', 'l2'] })]),
  );
  expect(warnings).toMatchObject([{ kind: 'over-plan' }]);
  expect(warnings[0]?.message).toContain('0.75 h per person longer');
});
