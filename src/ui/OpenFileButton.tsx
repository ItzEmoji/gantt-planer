import { useRef, type ReactNode } from 'react';
import { t } from '../language/language';

interface Props {
  className?: string;
  children: ReactNode;
  onFile: (file: File) => void;
}

/** A button that lets the user choose a project file or an Excel file. */
export function OpenFileButton({ className, children, onFile }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => input.current?.click()}>
        {children}
      </button>
      <input
        ref={input}
        type="file"
        accept=".json,.xlsx"
        hidden
        aria-label={t('File to open')}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Without this, choosing the same file again would do nothing.
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </>
  );
}
