import type { ReactNode } from 'react';
import { createDemoProject } from '../domain/demo';
import { createEmptyProject } from '../domain/project';
import type { Project } from '../domain/types';
import { t } from '../language/language';
import { OpenFileButton } from './OpenFileButton';

interface Props {
  onStart: (project: Project) => void;
  onFile: (file: File) => void;
  onAbout: () => void;
  languageButton: ReactNode;
}

/** The first page, shown until there is a project. */
export function StartScreen({ onStart, onFile, onAbout, languageButton }: Props) {
  return (
    <main className="start">
      <h1>{t('IPERKA Schedule Planner')}</h1>
      <p className="lead">
        {t(
          'Plan your project as a Gantt chart, compare planned with actual time, and export the schedule as an Excel file.',
        )}
      </p>
      <div className="choices">
        <button type="button" className="choice" onClick={() => onStart(createEmptyProject())}>
          <strong>{t('Create an empty project')}</strong>
          <span>{t('Start with your own team and working days.')}</span>
        </button>
        <OpenFileButton className="choice" onFile={onFile}>
          <strong>{t('Open a file')}</strong>
          <span>{t('Continue with a project file or import an Excel schedule.')}</span>
        </OpenFileButton>
        <button type="button" className="choice" onClick={() => onStart(createDemoProject())}>
          <strong>{t('Load the demo project')}</strong>
          <span>{t('Look around and try everything with invented data.')}</span>
        </button>
      </div>
      <p className="hint">{t('Your data stays in this browser. Nothing is sent to a server.')}</p>
      {languageButton}
      <button type="button" className="quiet" onClick={onAbout}>
        {t('About')}
      </button>
    </main>
  );
}
