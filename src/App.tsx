import { useEffect, useState } from 'react';
import { createEmptyProject } from './domain/project';
import type { Project } from './domain/types';
import { downloadExcelFile, downloadProjectFile } from './files/download';
import { FileError } from './files/fileError';
import { openFile, type OpenedFile } from './files/openFile';
import { useProject } from './state/useProject';
import { AboutDialog } from './ui/AboutDialog';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { ImportPreview } from './ui/ImportPreview';
import { Notice, type Message } from './ui/Notice';
import { OpenFileButton } from './ui/OpenFileButton';
import { ScheduleView } from './ui/ScheduleView';
import { SettingsView } from './ui/settings/SettingsView';
import { StartScreen } from './ui/StartScreen';
import { SummaryView } from './ui/SummaryView';

const VIEWS = ['Schedule', 'Summary', 'Settings'] as const;
type View = (typeof VIEWS)[number];

/** The whole application. */
export function App() {
  const controls = useProject();
  const { project, undo, redo } = controls;
  const [view, setView] = useState<View>('Schedule');
  const [message, setMessage] = useState<Message | null>(null);
  /** A file that was read and waits for the confirmation of the user. */
  const [opened, setOpened] = useState<OpenedFile | null>(null);
  const [isStartingNew, setIsStartingNew] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      // Text fields have their own undo for the text that is being typed.
      const isTyping = event.target instanceof HTMLElement && event.target.closest('input, dialog');
      if (isTyping || !(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === 'z' && !event.shiftKey) undo();
      else if (key === 'y' || (key === 'z' && event.shiftKey)) redo();
      else return;
      event.preventDefault();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [undo, redo]);

  function start(newProject: Project) {
    controls.replace(newProject);
    setMessage(null);
    setOpened(null);
    setIsStartingNew(false);
    // An empty project needs people and days first.
    setView(newProject.days.length === 0 ? 'Settings' : 'Schedule');
  }

  async function readFile(file: File) {
    setMessage(null);
    try {
      setOpened(await openFile(file));
    } catch (error) {
      const text =
        error instanceof FileError
          ? error.message
          : 'The file could not be read. Check that it still exists and try again.';
      setMessage({ kind: 'problem', text });
    }
  }

  async function download(save: (project: Project) => string | Promise<string>) {
    if (!project) return;
    try {
      const name = await save(project);
      setMessage({ kind: 'info', text: `“${name}” is in your download folder.` });
    } catch {
      setMessage({
        kind: 'problem',
        text: 'The file could not be created. Your project is unchanged. Please try again.',
      });
    }
  }

  // Messages and dialogs that are the same with and without a project.
  const overlays = (
    <>
      {message && <Notice message={message} onClose={() => setMessage(null)} />}
      {isAboutOpen && <AboutDialog onClose={() => setIsAboutOpen(false)} />}
      {opened && (
        <ImportPreview
          file={opened}
          replaces={project !== null}
          onImport={() => start(opened.project)}
          onClose={() => setOpened(null)}
        />
      )}
    </>
  );

  if (!project) {
    return (
      <>
        {controls.loadProblem && (
          <Notice message={{ kind: 'problem', text: controls.loadProblem }} />
        )}
        {overlays}
        <StartScreen
          onStart={start}
          onFile={(file) => void readFile(file)}
          onAbout={() => setIsAboutOpen(true)}
        />
      </>
    );
  }

  return (
    <div className="app">
      <header className="top">
        <h1 title={project.title}>{project.title || 'Project without a title'}</h1>
        <nav aria-label="Views">
          {VIEWS.map((name) => (
            <button
              key={name}
              type="button"
              aria-current={view === name ? 'page' : undefined}
              onClick={() => setView(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="actions">
          <button type="button" onClick={() => setIsStartingNew(true)}>
            New
          </button>
          <OpenFileButton onFile={(file) => void readFile(file)}>Open</OpenFileButton>
          <button type="button" onClick={() => void download(downloadProjectFile)}>
            Save project file
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => void download(downloadExcelFile)}
          >
            Export Excel
          </button>
          <span className="separator" />
          <button type="button" onClick={undo} disabled={!controls.canUndo} title="Ctrl + Z">
            Undo
          </button>
          <button type="button" onClick={redo} disabled={!controls.canRedo} title="Ctrl + Y">
            Redo
          </button>
        </div>
      </header>
      {controls.saveProblem && <Notice message={{ kind: 'problem', text: controls.saveProblem }} />}
      {overlays}
      {isStartingNew && (
        <ConfirmDialog
          title="Start a new project?"
          text="An empty project replaces your current one. Save a project file first if you still need it."
          confirmLabel="Start new project"
          onConfirm={() => start(createEmptyProject())}
          onClose={() => setIsStartingNew(false)}
        />
      )}
      {view === 'Schedule' ? (
        <ScheduleView
          project={project}
          change={controls.change}
          onOpenSettings={() => setView('Settings')}
          onOpenSummary={() => setView('Summary')}
        />
      ) : view === 'Settings' ? (
        <SettingsView project={project} change={controls.change} />
      ) : (
        <SummaryView project={project} />
      )}
      <footer className="bottom">
        <p>
          Saved automatically, but <strong>only in this browser</strong>. Your project file is the
          real backup.
        </p>
        <button type="button" className="quiet" onClick={() => setIsAboutOpen(true)}>
          About
        </button>
      </footer>
    </div>
  );
}
