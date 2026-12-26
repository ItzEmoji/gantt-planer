import { useState, type FormEvent } from 'react';
import { activitiesNaming, addPerson, removePerson, renamePerson } from '../../domain/editPeople';
import { personNameProblem } from '../../domain/names';
import type { Person } from '../../domain/types';
import { t } from '../../language/language';
import { CommitInput } from '../CommitInput';
import { ConfirmDialog } from '../ConfirmDialog';
import type { SettingsProps } from './SettingsView';

/** The members of the team. */
export function PeopleSettings({ project, change }: SettingsProps) {
  const [name, setName] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Person | null>(null);

  function add(event: FormEvent) {
    event.preventDefault();
    const nameProblem = personNameProblem(name, project.people);
    setProblem(nameProblem);
    if (nameProblem) return;
    change((current) => addPerson(current, name));
    setName('');
  }

  function rename(person: Person, newName: string): string | null {
    const nameProblem = personNameProblem(newName, project.people, person.id);
    if (!nameProblem) change((current) => renamePerson(current, person.id, newName));
    return nameProblem;
  }

  function remove(person: Person) {
    change((current) => removePerson(current, person.id));
    setToDelete(null);
  }

  function requestDelete(person: Person) {
    if (activitiesNaming(project, person.id).length > 0) setToDelete(person);
    else remove(person);
  }

  function describeEffect(person: Person): string {
    const activities = activitiesNaming(project, person.id);
    const names = activities.map((activity) => [activity.label, activity.name].join(' ').trim());
    return t(
      activities.length === 1
        ? '{name} is assigned to {count} activity: {activities}. The activities stay, but without this person.'
        : '{name} is assigned to {count} activities: {activities}. The activities stay, but without this person.',
      { name: person.name, count: activities.length, activities: names.join(', ') },
    );
  }

  return (
    <section className="panel" aria-labelledby="people-heading">
      <h2 id="people-heading">{t('Team')}</h2>
      {project.people.length === 0 && (
        <p className="hint">{t('Add everyone who works on the project.')}</p>
      )}
      <ul className="rows">
        {project.people.map((person) => (
          <li key={person.id}>
            <CommitInput
              label={t('Name of {name}', { name: person.name })}
              hideLabel
              size={30}
              value={person.name}
              onCommit={(newName) => rename(person, newName)}
            />
            <button
              type="button"
              onClick={() => requestDelete(person)}
              aria-label={t('Delete {name}', { name: person.name })}
            >
              {t('Delete')}
            </button>
          </li>
        ))}
      </ul>
      <form className="add-form" onSubmit={add} noValidate>
        <label className="field">
          {t('New person')}
          <input
            size={30}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={problem !== null}
            aria-describedby={problem ? 'person-problem' : undefined}
          />
        </label>
        <button type="submit">{t('Add person')}</button>
      </form>
      {problem && (
        <p id="person-problem" className="field-problem" role="alert">
          {problem}
        </p>
      )}
      {toDelete && (
        <ConfirmDialog
          title={t('Delete {name}?', { name: toDelete.name })}
          text={describeEffect(toDelete)}
          confirmLabel={t('Delete person')}
          onConfirm={() => remove(toDelete)}
          onClose={() => setToDelete(null)}
        />
      )}
    </section>
  );
}
