import type { Activity, Project } from './types';

/** Builds an activity for tests. Everything that is not given stays empty. */
export function testActivity(values: Partial<Activity>): Activity {
  return {
    id: 'a1',
    phase: 'inform',
    label: '',
    name: 'Test activity',
    responsible: null,
    contributorIds: [],
    planned: [],
    actual: [],
    ...values,
  };
}

/**
 * Builds a project for tests: two people and two days on either side of the new
 * year. The lessons are called l1 to l3 (31 December) and l4 to l6 (7 January).
 */
export function testProject(activities: Activity[]): Project {
  return {
    formatVersion: 1,
    title: 'Test',
    hoursPerLesson: 0.75,
    people: [
      { id: 'noah', name: 'Noah' },
      { id: 'noah-example', name: 'Noah Example' },
    ],
    days: [
      {
        id: 'd1',
        date: '2026-12-31',
        lessons: [
          { id: 'l1', start: '13:55' },
          { id: 'l2', start: '14:45' },
          { id: 'l3', start: '15:35' },
        ],
      },
      {
        id: 'd2',
        date: '2027-01-07',
        lessons: [
          { id: 'l4', start: '13:55' },
          { id: 'l5', start: '14:45' },
          { id: 'l6', start: '15:35' },
        ],
      },
    ],
    milestones: [],
    activities,
  };
}
