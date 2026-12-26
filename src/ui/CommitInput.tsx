import { useId, useState, type InputHTMLAttributes } from 'react';

interface Props extends Pick<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label: string;
  /** Hides the label on the screen but keeps it for screen readers. */
  hideLabel?: boolean;
  value: string;
  /** Applies the new value. Returns a message if it cannot be used. */
  onCommit: (value: string) => string | null;
}

/**
 * A text field that applies its value when the user leaves it or presses Enter.
 * This way one correction is one step for undo, and not one step per letter.
 */
export function CommitInput({ label, hideLabel, value, onCommit, ...input }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const id = useId();

  function commit() {
    if (draft === null) return;
    const result = draft === value ? null : onCommit(draft);
    setProblem(result);
    // A value with a problem stays visible, so that it can be corrected.
    if (result === null) setDraft(null);
  }

  return (
    <div className="commit-input">
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : undefined}>
        {label}
      </label>
      <input
        {...input}
        id={id}
        value={draft ?? value}
        aria-invalid={problem !== null}
        aria-describedby={problem ? `${id}-problem` : undefined}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit();
          if (event.key === 'Escape') {
            setDraft(null);
            setProblem(null);
          }
        }}
      />
      {problem && (
        <p id={`${id}-problem`} className="field-problem" role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}
