import { useState, type FormEvent } from 'react';
import type { ActivityDetails } from '../domain/editActivities';
import { nextLabel, PHASES } from '../domain/phases';
import { EVERYONE, type Activity, type PhaseId, type Project } from '../domain/types';
import { t } from '../language/language';
import { Dialog } from './Dialog';

interface Props {
  project: Project;
  /** The activity to change, or null for a new one. */
  activity: Activity | null;
  /** The phase that is selected for a new activity. */
  initialPhase: PhaseId;
  onSave: (details: ActivityDetails) => void;
  onClose: () => void;
}

/** The form for a new or an existing activity. */
export function ActivityDialog({ project, activity, initialPhase, onSave, onClose }: Props) {
  const [phase, setPhase] = useState<PhaseId>(activity?.phase ?? initialPhase);
  // Null means that the suggested ID is used until the user types another one.
  const [ownLabel, setOwnLabel] = useState<string | null>(activity?.label ?? null);
  const [name, setName] = useState(activity?.name ?? '');
  const [responsible, setResponsible] = useState(activity?.responsible ?? '');
  const [contributorIds, setContributorIds] = useState(activity?.contributorIds ?? []);
  const [problem, setProblem] = useState<string | null>(null);
  const label = ownLabel ?? nextLabel(project.activities, phase);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (name.trim() === '') {
      setProblem(t('Enter a name for the activity.'));
      return;
    }
    onSave({
      phase,
      label: label.trim(),
      name: name.trim(),
      responsible: responsible || null,
      contributorIds,
    });
  }

  function toggleContributor(id: string) {
    setContributorIds((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );
  }

  return (
    <Dialog title={activity ? t('Edit activity') : t('Add activity')} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          {t('Name')}
          <input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={problem !== null}
            aria-describedby={problem ? 'activity-problem' : undefined}
          />
        </label>
        {problem && (
          <p id="activity-problem" className="field-problem" role="alert">
            {problem}
          </p>
        )}
        <div className="field-row">
          <label className="field">
            {t('Phase')}
            <select value={phase} onChange={(event) => setPhase(event.target.value as PhaseId)}>
              {PHASES.map((item) => (
                <option key={item.id} value={item.id}>
                  {t(item.name)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('ID')}
            <input size={6} value={label} onChange={(event) => setOwnLabel(event.target.value)} />
          </label>
          <label className="field">
            {t('Responsible')}
            <select value={responsible} onChange={(event) => setResponsible(event.target.value)}>
              <option value="">{t('Nobody')}</option>
              <option value={EVERYONE}>{t('Everyone')}</option>
              {project.people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset>
          <legend>{t('Contributors')}</legend>
          {project.people.length === 0 && (
            <p className="hint">{t('Nobody is in the team yet. Add people in the settings.')}</p>
          )}
          {responsible === EVERYONE && project.people.length > 0 && (
            <p className="hint">
              {t('Everyone already takes part, so contributors are optional.')}
            </p>
          )}
          {project.people.map((person) => (
            <label key={person.id} className="check">
              <input
                type="checkbox"
                checked={contributorIds.includes(person.id)}
                onChange={() => toggleContributor(person.id)}
              />
              {person.name}
            </label>
          ))}
        </fieldset>
        <div className="buttons">
          <button type="button" onClick={onClose}>
            {t('Cancel')}
          </button>
          <button type="submit" className="primary">
            {activity ? t('Save changes') : t('Add activity')}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
