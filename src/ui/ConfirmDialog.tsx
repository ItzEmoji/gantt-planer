import { Dialog } from './Dialog';
import { t } from '../language/language';

interface Props {
  title: string;
  /** What will be affected. */
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Explains the effect of a deletion before it happens. */
export function ConfirmDialog({ title, text, confirmLabel, onConfirm, onClose }: Props) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p>{text}</p>
      <p className="hint">{t('You can bring everything back with Undo.')}</p>
      <div className="buttons">
        <button type="button" autoFocus onClick={onClose}>
          {t('Cancel')}
        </button>
        <button type="button" className="primary" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
