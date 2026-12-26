import { version } from '../../package.json';
import { Dialog } from './Dialog';
import { t } from '../language/language';

const SOURCE = 'https://github.com/ItzEmoji/gantt-planer';

/** Version, licence and source code of the application. */
export function AboutDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title={t('About the IPERKA Schedule Planner')} onClose={onClose}>
      <p>{t('Version {version}', { version })}</p>
      <p className="hint">
        {t(
          'Your project stays on this computer. The application works without an internet connection once it has loaded, and it never sends your data anywhere.',
        )}
      </p>
      <p>
        {t('This is free software under the')}{' '}
        <a href="./LICENSE.txt" target="_blank" rel="noreferrer">
          {t('GNU General Public License, version 3')}
        </a>
        . {t('You may use, study, share and change it. It comes without any warranty.')}
      </p>
      <ul>
        <li>
          <a href={SOURCE} target="_blank" rel="noreferrer">
            {t('Source code on GitHub')}
          </a>
        </li>
        <li>
          <a href="./THIRD-PARTY-LICENSES.txt" target="_blank" rel="noreferrer">
            {t('Licences of the included packages')}
          </a>
        </li>
      </ul>
      <div className="buttons">
        <button type="button" className="primary" autoFocus onClick={onClose}>
          {t('Close')}
        </button>
      </div>
    </Dialog>
  );
}
