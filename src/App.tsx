import { useEffect, useState } from 'react';
import type { Project } from './domain/types';
import { useProject } from './state/useProject';
import { Notice } from './ui/Notice';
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
    // An empty project needs people and days first.
    setView(newProject.days.length === 0 ? 'Settings' : 'Schedule');
  }

  if (!project) {
    return (
      <>
        {controls.loadProblem && (
          <Notice message={{ kind: 'problem', text: controls.loadProblem }} />
        )}
        <StartScreen onStart={start} />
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
          <button type="button" onClick={undo} disabled={!controls.canUndo} title="Ctrl + Z">
            Undo
          </button>
          <button type="button" onClick={redo} disabled={!controls.canRedo} title="Ctrl + Y">
            Redo
          </button>
        </div>
      </header>
      {controls.saveProblem && <Notice message={{ kind: 'problem', text: controls.saveProblem }} />}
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
      </footer>
    </div>
  );
}
