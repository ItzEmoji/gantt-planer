import type { Text } from '../language/language';
import type { Activity, PhaseId } from './types';

/** Name and ID prefix of a phase. */
export interface Phase {
  id: PhaseId;
  /** The English name. Use t() to show it in the current language. */
  name: Text;
  prefix: string;
}

/** The six IPERKA phases, followed by the group for all other work. */
export const PHASES: Phase[] = [
  { id: 'inform', name: 'Inform', prefix: 'I' },
  { id: 'plan', name: 'Plan', prefix: 'P' },
  { id: 'decide', name: 'Decide', prefix: 'D' },
  { id: 'realise', name: 'Realise', prefix: 'R' },
  { id: 'check', name: 'Check', prefix: 'C' },
  { id: 'evaluate', name: 'Evaluate', prefix: 'E' },
  { id: 'administration', name: 'Administration', prefix: 'AD' },
];

/** Suggests the first free visible ID of a phase, for example "R3". */
export function nextLabel(activities: Activity[], phase: PhaseId): string {
  const prefix = PHASES.find((candidate) => candidate.id === phase)?.prefix ?? '';
  const used = new Set(activities.map((activity) => activity.label.trim().toUpperCase()));
  let number = 1;
  while (used.has(`${prefix}${number}`)) number += 1;
  return `${prefix}${number}`;
}
