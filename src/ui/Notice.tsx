import { t } from '../language/language';

/** A message for the user. */
export interface Message {
  kind: 'info' | 'problem';
  text: string;
}

interface Props {
  message: Message;
  onClose?: () => void;
}

/** Shows a message. Screen readers announce problems immediately. */
export function Notice({ message, onClose }: Props) {
  const isProblem = message.kind === 'problem';
  return (
    <div className={`notice ${message.kind}`} role={isProblem ? 'alert' : 'status'}>
      <p>
        <strong>{isProblem ? t('Problem: ') : t('Done: ')}</strong>
        {message.text}
      </p>
      {onClose && (
        <button type="button" className="quiet" onClick={onClose}>
          {t('Close')}
        </button>
      )}
    </div>
  );
}
