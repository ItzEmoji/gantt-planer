import { createDemoProject } from '../domain/demo';
import { createEmptyProject } from '../domain/project';
import type { Project } from '../domain/types';

interface Props {
  onStart: (project: Project) => void;
}

/** The first page, shown until there is a project. */
export function StartScreen({ onStart }: Props) {
  return (
    <main className="start">
      <h1>IPERKA Schedule Planner</h1>
      <p className="lead">
        Plan your project as a Gantt chart, compare planned with actual time, and export the
        schedule as an Excel file.
      </p>
      <div className="choices">
        <button type="button" className="choice" onClick={() => onStart(createEmptyProject())}>
          <strong>Create an empty project</strong>
          <span>Start with your own team and working days.</span>
        </button>
        <button type="button" className="choice" onClick={() => onStart(createDemoProject())}>
          <strong>Load the demo project</strong>
          <span>Look around and try everything with invented data.</span>
        </button>
      </div>
      <p className="hint">Your data stays in this browser. Nothing is sent to a server.</p>
    </main>
  );
}
