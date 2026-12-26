import { expect, test } from 'vitest';
import { nextLabel, PHASES } from './phases';
import type { Activity } from './types';

function withLabel(label: string): Activity {
  return {
    id: label,
    phase: 'realise',
    label,
    name: '',
    responsible: null,
    contributorIds: [],
    planned: [],
    actual: [],
  };
}

test('the phases are in the order of the IPERKA method', () => {
  expect(PHASES.map((phase) => phase.name)).toEqual([
    'Inform',
    'Plan',
    'Decide',
    'Realise',
    'Check',
    'Evaluate',
    'Administration',
  ]);
});

test('the first free ID is suggested', () => {
  expect(nextLabel([], 'administration')).toBe('AD1');
  expect(nextLabel([withLabel('R1'), withLabel('r2'), withLabel('R4')], 'realise')).toBe('R3');
});
