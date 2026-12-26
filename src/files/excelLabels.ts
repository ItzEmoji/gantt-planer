import type { PhaseId } from '../domain/types';

/** The columns that describe an activity. */
export type DetailField = 'phase' | 'label' | 'name' | 'responsible' | 'contributors' | 'marker';

/**
 * German and English column headings. A pattern describes how a heading begins,
 * so "Verantwortliche Person" is recognised as well as "Verantwortlich".
 */
export const COLUMN_LABELS: Record<DetailField, RegExp> = {
  phase: /^(iperka[- ]?)?phase/i,
  label: /^(id|nr\.?|nummer)$/i,
  name: /^(activity|aktivität|tätigkeit|arbeitspaket|arbeitsschritt|aufgabe|vorgang)/i,
  responsible: /^(responsible|verantwortlich|zuständig)/i,
  contributors: /^(contributor|mitwirkende|beteiligte|mitarbeit)/i,
  marker: /^(planned|soll|plan) ?\/ ?(actual|ist)/i,
};

/** Names of the phases in both languages. */
export const PHASE_LABELS: Record<string, PhaseId> = {
  inform: 'inform',
  informieren: 'inform',
  plan: 'plan',
  planen: 'plan',
  decide: 'decide',
  entscheiden: 'decide',
  realise: 'realise',
  realisieren: 'realise',
  check: 'check',
  kontrollieren: 'check',
  evaluate: 'evaluate',
  auswerten: 'evaluate',
  administration: 'administration',
  administratives: 'administration',
};

/** Marks the first row of an activity. */
export const PLANNED_MARKER = /^(planned|soll|plan)$/i;
/** Marks the second row of an activity. */
export const ACTUAL_MARKER = /^(actual|ist)$/i;

/** Words that stand for the whole team. */
export const EVERYONE_LABEL = /^(everyone|alle|ganzes team|team)$/i;

/** The label next to the hours per lesson. */
export const HOURS_PER_LESSON_LABEL =
  /(hours|stunden|std\.?|h) ?(per|pro|\/|je) ?(lesson|lektion)/i;

/** Headings of the parts below the activities. */
export const PEOPLE_SECTION = /(per|pro|je|nach) person|^(people|personen|teammitglieder)/i;
export const MILESTONE_SECTION = /^(milestones|meilensteine)/i;
export const ANY_SECTION =
  /^(totals?|summen?|legende?|auswertung|milestones|meilensteine|people|personen)\b|(per|pro|je|nach) (person|day|tag|phase)/i;

/** Entries in the list of people that are not names. */
export const NOT_A_PERSON =
  /^(totals?|summe|unassigned|nicht zugewiesen|nicht zugeteilt|ohne|name|person|-|–)/i;
