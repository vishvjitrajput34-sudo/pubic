import React, {useState} from 'react';
import {RefreshCw, X} from 'lucide-react';
import {applyAppUpdate, dismissUpdateBanner, useAppUpdate} from '../lib/appUpdater';

export const AppUpdateBanner: React.FC = () => {
  const {updateAvailable, dismissed} = useAppUpdate();
  const [updating, setUpdating] = useState(false);

  if (!updateAvailable || dismissed) return null;

  const handleUpdate = async () => {
    setUpdating(true);
    await applyAppUpdate();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[72px] left-3 right-3 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] px-4 py-3 text-[var(--app-ink)] shadow-2xl md:bottom-5 md:left-auto md:right-5"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-tight">नया अपडेट उपलब्ध है</p>
        <p className="mt-0.5 text-xs text-[var(--app-muted)]">
          ताज़ा फ़ीचर व सुधार के लिए एक टैप में अपडेट करें
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          disabled={updating}
          onClick={() => void handleUpdate()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--app-accent)] px-3.5 text-xs font-semibold text-[var(--app-accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${updating ? 'animate-spin' : ''}`} />
          <span>{updating ? 'अपडेट...' : 'अपडेट करें'}</span>
        </button>
        <button
          type="button"
          onClick={dismissUpdateBanner}
          aria-label="बाद में"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
