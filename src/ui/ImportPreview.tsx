import { formatHours, totalHours } from '../domain/calculations';
import { allLessons } from '../domain/project';
import type { OpenedFile } from '../files/openFile';
import { t } from '../language/language';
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
    [t('People'), project.people.length],
    [
      t('Working days'),
      t('{days} ({lessons} lessons)', {
        days: project.days.length,
        lessons: allLessons(project).length,
      }),
    ],
    [t('Activities'), project.activities.length],
    [t('Milestones'), project.milestones.length],
    [t('Planned team hours'), formatHours(total.planned)],
    [t('Actual team hours'), formatHours(total.actual)],
  ];
  return (
    <Dialog
      title={isExcel ? t('Import this schedule?') : t('Open this project?')}
      onClose={onClose}
    >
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
      {isExcel && <h3>{t('Please check')}</h3>}
      {isExcel && notes.length === 0 && <p>{t('Nothing was skipped or unclear.')}</p>}
      {notes.length > 0 && (
        <ul className="notes">
          {notes.map((note, index) => (
            <li key={index}>{note}</li>
          ))}
        </ul>
      )}
      <p className="hint">
        {replaces
          ? t('This replaces your current project. You can go back with Undo.')
          : t('Nothing has been opened yet.')}
      </p>
      <div className="buttons">
        <button type="button" onClick={onClose}>
          {t('Cancel')}
        </button>
        <button type="button" className="primary" onClick={onImport}>
          {isExcel ? t('Import') : t('Open')}
        </button>
      </div>
    </Dialog>
  );
}
