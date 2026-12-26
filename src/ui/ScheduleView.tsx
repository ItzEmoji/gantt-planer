import { useState } from 'react';
import { addActivity, updateActivity, type ActivityDetails } from '../domain/editActivities';
import type { Activity, PhaseId, Project } from '../domain/types';
import { t } from '../language/language';
import { ActivityDialog } from './ActivityDialog';
import { GanttChart } from './gantt/GanttChart';
import { TotalsBar } from './TotalsBar';

interface Props {
  project: Project;
  change: (edit: (project: Project) => Project) => void;
  onOpenSettings: () => void;
  onOpenSummary: () => void;
}

/** The activity form that is open: a new activity or an existing one. */
interface OpenForm {
  activity: Activity | null;
  phase: PhaseId;
}

/** The main view with the Gantt chart and the activity form. */
export function ScheduleView({ project, change, onOpenSettings, onOpenSummary }: Props) {
  const [form, setForm] = useState<OpenForm | null>(null);

  function save(details: ActivityDetails) {
    const existing = form?.activity;
    change((current) =>
      existing ? updateActivity(current, existing.id, details) : addActivity(current, details),
    );
    setForm(null);
  }

  return (
    <main className="content schedule">
      <TotalsBar project={project} onOpenSummary={onOpenSummary} />
      {project.days.length === 0 && (
        <p className="empty">
          {t('There are no working days yet, so no lessons can be marked.')}{' '}
          <button type="button" onClick={onOpenSettings}>
            {t('Add working days')}
          </button>
        </p>
      )}
      <GanttChart
        project={project}
        change={change}
        onAdd={(phase) => setForm({ activity: null, phase })}
        onEdit={(activity) => setForm({ activity, phase: activity.phase })}
      />
      {form && (
        <ActivityDialog
          project={project}
          activity={form.activity}
          initialPhase={form.phase}
          onSave={save}
          onClose={() => setForm(null)}
        />
      )}
    </main>
  );
}
