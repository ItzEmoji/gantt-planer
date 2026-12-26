import { version } from '../../package.json';
import { Dialog } from './Dialog';

const SOURCE = 'https://github.com/ItzEmoji/gantt-planer';

/** Version, licence and source code of the application. */
export function AboutDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="About the IPERKA Schedule Planner" onClose={onClose}>
      <p>Version {version}</p>
      <p className="hint">
        Your project stays on this computer. The application works without an internet connection
        once it has loaded, and it never sends your data anywhere.
      </p>
      <p>
        This is free software under the{' '}
        <a href="./LICENSE.txt" target="_blank" rel="noreferrer">
          GNU General Public License, version 3
        </a>
        . You may use, study, share and change it. It comes without any warranty.
      </p>
      <ul>
        <li>
          <a href={SOURCE} target="_blank" rel="noreferrer">
            Source code on GitHub
          </a>
        </li>
        <li>
          <a href="./THIRD-PARTY-LICENSES.txt" target="_blank" rel="noreferrer">
            Licences of the included packages
          </a>
        </li>
      </ul>
      <div className="buttons">
        <button type="button" className="primary" autoFocus onClick={onClose}>
          Close
        </button>
      </div>
    </Dialog>
  );
}
