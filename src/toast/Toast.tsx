/*
 * Lightweight imperative toast system.
 *
 * Usage:
 *   import { showToast } from '../toast/toastUtils';
 *   showToast('Something went wrong');
 *
 * Mount <Toaster /> once at the app root to render messages.
 */

import { useToastEntries } from './toastUtils';
import './toast.css';

export function Toaster(): React.ReactElement | null {
  const entries = useToastEntries();

  if (entries.length === 0) return null;

  return (
    <div className="toast-container">
      {entries.map(entry => (
        <div
          key={entry.id}
          className={`toast-message ${entry.exiting ? 'toast-exit' : 'toast-enter'}`}
        >
          {entry.message}
        </div>
      ))}
    </div>
  );
}
