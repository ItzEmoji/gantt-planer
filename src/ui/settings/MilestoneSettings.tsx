import { useState, type FormEvent } from 'react';
import { formatDate } from '../../domain/dates';
import { addMilestone, removeMilestone, updateMilestone } from '../../domain/editDays';
import { t, type Text } from '../../language/language';
import { CommitInput } from '../CommitInput';
import type { SettingsProps } from './SettingsView';

const NAME_PROBLEM: Text = 'Enter a name for the milestone.';

/** Important results and the days they follow. */
export function MilestoneSettings({ project, change }: SettingsProps) {
  const [name, setName] = useState('');
  const [chosenDayId, setChosenDayId] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  // The chosen day may have been deleted in the meantime.
  const dayId = project.days.some((day) => day.id === chosenDayId)
    ? chosenDayId
    : (project.days[0]?.id ?? '');

  function add(event: FormEvent) {
    event.preventDefault();
    setProblem(name.trim() === '' ? t(NAME_PROBLEM) : null);
    if (name.trim() === '') return;
    change((current) => addMilestone(current, name, dayId));
    setName('');
  }

  const dayOptions = project.days.map((day) => (
    <option key={day.id} value={day.id}>
      {formatDate(day.date)}
    </option>
  ));

  return (
    <section className="panel" aria-labelledby="milestones-heading">
      <h2 id="milestones-heading">{t('Milestones')}</h2>
      <p className="hint">
        {t('A milestone marks an important result, such as “Solution chosen”.')}
      </p>
      <ul className="rows">
        {project.milestones.map((milestone) => (
          <li key={milestone.id}>
            <CommitInput
              label={t('Name of the milestone {name}', { name: milestone.name })}
              hideLabel
              size={30}
              value={milestone.name}
              onCommit={(text) => {
                const newName = text.trim();
                if (newName === '') return t(NAME_PROBLEM);
                change((current) => updateMilestone(current, milestone.id, { name: newName }));
                return null;
              }}
            />
            <label>
              {t('after')}{' '}
              <select
                aria-label={t('Day of the milestone {name}', { name: milestone.name })}
                value={milestone.afterDayId}
                onChange={(event) => {
                  const afterDayId = event.target.value;
                  change((current) => updateMilestone(current, milestone.id, { afterDayId }));
                }}
              >
                {dayOptions}
              </select>
            </label>
            <button
              type="button"
              aria-label={t('Delete the milestone {name}', { name: milestone.name })}
              onClick={() => change((current) => removeMilestone(current, milestone.id))}
            >
              {t('Delete')}
            </button>
          </li>
        ))}
      </ul>
      {project.days.length === 0 ? (
        <p>{t('Add a working day first. A milestone always follows a day.')}</p>
      ) : (
        <form className="add-form" onSubmit={add} noValidate>
          <label className="field">
            {t('New milestone')}
            <input
              size={30}
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={problem !== null}
              aria-describedby={problem ? 'milestone-problem' : undefined}
            />
          </label>
          <label className="field">
            {t('After')}
            <select value={dayId} onChange={(event) => setChosenDayId(event.target.value)}>
              {dayOptions}
            </select>
          </label>
          <button type="submit">{t('Add milestone')}</button>
        </form>
      )}
      {problem && (
        <p id="milestone-problem" className="field-problem" role="alert">
          {problem}
        </p>
      )}
    </section>
  );
}
