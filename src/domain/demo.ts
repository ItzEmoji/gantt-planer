import { t, type Text } from '../language/language';
import { createId } from './ids';
import { createDay } from './project';
import { EVERYONE, type Activity, type PhaseId, type Project } from './types';

/** Creates an example project with invented people, in the current language. */
export function createDemoProject(): Project {
  const [sam, mia, lena, tim] = [
    'Sam Example',
    'Mia Sample',
    'Lena Placeholder',
    'Tim Testcase',
  ].map((name) => ({ id: createId(), name })) as [Named, Named, Named, Named];

  // Thursdays, without lessons during the Christmas holidays.
  const days = [
    '2026-11-05',
    '2026-11-12',
    '2026-11-19',
    '2026-11-26',
    '2026-12-03',
    '2026-12-10',
    '2026-12-17',
    '2027-01-07',
    '2027-01-14',
    '2027-01-21',
  ].map((date) => createDay(date));
  const lessonIds = days.flatMap((day) => day.lessons.map((lesson) => lesson.id));

  /** Lessons are counted from 1 to 30 to keep the list below readable. */
  function activity(
    phase: PhaseId,
    label: string,
    name: Text,
    responsible: Named | typeof EVERYONE | null,
    contributors: Named[],
    planned: number[],
    actual: number[],
  ): Activity {
    const toIds = (numbers: number[]) => numbers.map((number) => lessonIds[number - 1] ?? '');
    return {
      id: createId(),
      phase,
      label,
      name: t(name),
      responsible: responsible === EVERYONE || !responsible ? responsible : responsible.id,
      contributorIds: contributors.map((person) => person.id),
      planned: toIds(planned),
      actual: toIds(actual),
    };
  }

  return {
    formatVersion: 1,
    title: t('Demo: a small web server for the school'),
    hoursPerLesson: 0.75,
    people: [sam, mia, lena, tim],
    days,
    milestones: [
      { id: createId(), name: t('Assignment understood'), afterDayId: days[1]?.id ?? '' },
      { id: createId(), name: t('Solution chosen'), afterDayId: days[3]?.id ?? '' },
      { id: createId(), name: t('Server is running'), afterDayId: days[7]?.id ?? '' },
    ],
    activities: [
      activity('inform', 'I1', 'Read the assignment', EVERYONE, [], [1], [1]),
      activity('inform', 'I2', 'Collect the requirements', sam, [mia], [2, 3, 4], [2, 3]),
      activity('inform', 'I3', 'Research web servers', lena, [tim], [2, 3, 4], [2, 3, 4, 5]),
      activity('plan', 'P1', 'Write the schedule', mia, [], [5, 6], [5, 6]),
      activity('plan', 'P2', 'Draw the network plan', tim, [lena], [6, 7, 8], [6, 7, 8]),
      activity('decide', 'D1', 'Compare three solutions', sam, [mia, lena], [9, 10], [9, 10, 11]),
      activity('decide', 'D2', 'Choose a solution', EVERYONE, [], [12], [12]),
      activity('realise', 'R1', 'Install the server', tim, [sam], [13, 14, 15], [13, 14, 15]),
      activity('realise', 'R2', 'Configure the web server', sam, [], [16, 17, 18, 19], [16, 17]),
      activity('realise', 'R3', 'Set up backups', lena, [mia], [17, 18, 19], []),
      activity('realise', 'R4', 'Write the manual', mia, [], [20, 21, 22], []),
      activity('check', 'C1', 'Write the test cases', lena, [], [20, 21], []),
      activity('check', 'C2', 'Run the tests', tim, [sam], [23, 24], []),
      activity('evaluate', 'E1', 'Compare plan and result', mia, [tim], [25, 26], []),
      activity('evaluate', 'E2', 'Write the conclusion', EVERYONE, [], [27, 28], []),
      activity('administration', 'AD1', 'Lesson with the teacher', EVERYONE, [], [11], []),
      activity('administration', 'AD2', 'Buffer time', null, [], [29, 30], []),
    ],
  };
}

interface Named {
  id: string;
  name: string;
}
