import { formatHours } from '../../domain/calculations';
import { CommitInput } from '../CommitInput';
import type { SettingsProps } from './SettingsView';

/** Title and lesson length. */
export function GeneralSettings({ project, change }: SettingsProps) {
  const minutes = formatHours(project.hoursPerLesson * 60);

  function changeHours(text: string): string | null {
    // People in Switzerland may type a comma or a point.
    const hoursPerLesson = Number(text.replace(',', '.'));
    if (!(hoursPerLesson > 0 && hoursPerLesson <= 24)) {
      return 'Enter the hours as a number above 0, for example 0.75 for 45 minutes.';
    }
    change((current) => ({ ...current, hoursPerLesson }));
    return null;
  }

  return (
    <section className="panel" aria-labelledby="general-heading">
      <h2 id="general-heading">Project</h2>
      <div className="field-row">
        <CommitInput
          label="Title"
          size={34}
          value={project.title}
          onCommit={(title) => {
            change((current) => ({ ...current, title: title.trim() }));
            return null;
          }}
        />
        <CommitInput
          label={`Hours per lesson (${minutes} minutes)`}
          size={6}
          value={String(project.hoursPerLesson)}
          onCommit={changeHours}
        />
      </div>
    </section>
  );
}
