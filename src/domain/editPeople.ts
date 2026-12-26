import { isInvolved } from './calculations';
import { createId } from './ids';
import { EVERYONE, type Activity, type Project } from './types';

/** Adds a person. Check the name with personNameProblem first. */
export function addPerson(project: Project, name: string): Project {
  return { ...project, people: [...project.people, { id: createId(), name: name.trim() }] };
}

/** Renames a person. All assignments stay, because they use the identifier. */
export function renamePerson(project: Project, id: string, name: string): Project {
  return {
    ...project,
    people: project.people.map((person) =>
      person.id === id ? { ...person, name: name.trim() } : person,
    ),
  };
}

/** Lists the activities to which a person was assigned by name. */
export function activitiesNaming(project: Project, id: string): Activity[] {
  return project.activities.filter(
    (activity) => activity.responsible !== EVERYONE && isInvolved(activity, id),
  );
}

/** Deletes a person and removes them from all activities. */
export function removePerson(project: Project, id: string): Project {
  return {
    ...project,
    people: project.people.filter((person) => person.id !== id),
    activities: project.activities.map((activity) => ({
      ...activity,
      responsible: activity.responsible === id ? null : activity.responsible,
      contributorIds: activity.contributorIds.filter((contributor) => contributor !== id),
    })),
  };
}
