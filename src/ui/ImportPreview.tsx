import { formatHours, totalHours } from '../domain/calculations';
import { allLessons } from '../domain/project';
import type { OpenedFile } from '../files/openFile';
import { Dialog } from './Dialog';

interface Props {
  file: OpenedFile;
  /** Tells whether there is a project that will be replaced. */
  replaces: boolean;
  onImport: () => void;
  onClose: () => void;
}

/** Shows what was found in a file before anything is replaced. */
export function ImportPreview({ file, replaces, onImport, onClose }: Props) {
  const { kind, project, notes } = file;
  const isExcel = kind === 'Excel file';
  const total = totalHours(project);
  const found: [name: string, count: number | string][] = [
    ['People', project.people.length],
    ['Working days', `${project.days.length} (${allLessons(project).length} lessons)`],
    ['Activities', project.activities.length],
    ['Milestones', project.milestones.length],
    ['Planned team hours', formatHours(total.planned)],
    ['Actual team hours', formatHours(total.actual)],
  ];
  return (
    <Dialog title={isExcel ? 'Import this schedule?' : 'Open this project?'} onClose={onClose}>
      <p>
        <strong>{project.title}</strong>
      </p>
      <table className="numbers">
        <tbody>
          {found.map(([name, count]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {isExcel && <h3>Please check</h3>}
      {isExcel && notes.length === 0 && <p>Nothing was skipped or unclear.</p>}
      {notes.length > 0 && (
        <ul className="notes">
          {notes.map((note, index) => (
            <li key={index}>{note}</li>
          ))}
        </ul>
      )}
      <p className="hint">
        {replaces
          ? 'This replaces your current project. You can go back with Undo.'
          : 'Nothing has been opened yet.'}
      </p>
      <div className="buttons">
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="primary" onClick={onImport}>
          {isExcel ? 'Import' : 'Open'}
        </button>
      </div>
    </Dialog>
  );
}
