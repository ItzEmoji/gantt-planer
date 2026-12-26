import type { Project } from '../../domain/types';
import { DaysSettings } from './DaysSettings';
import { GeneralSettings } from './GeneralSettings';
import { MilestoneSettings } from './MilestoneSettings';
import { PeopleSettings } from './PeopleSettings';

/** What every part of the settings needs. */
export interface SettingsProps {
  project: Project;
  change: (edit: (project: Project) => Project) => void;
}

/** Everything that is set up before activities are planned. */
export function SettingsView(props: SettingsProps) {
  return (
    <main className="content settings">
      <div>
        <GeneralSettings {...props} />
        <PeopleSettings {...props} />
        <MilestoneSettings {...props} />
      </div>
      <DaysSettings {...props} />
    </main>
  );
}
