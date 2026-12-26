import React, {useState} from 'react';
import {Download, Check, Share2, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'subtle';
  showFallbackHint?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'primary',
  showFallbackHint = false,
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (!showFallbackHint) return null;
    return (
      <div className="inline-flex items-center gap-2 text-sm font-medium text-[#1A4A43] dark:text-[#E2B459]">
        <Check className="h-4 w-4 shrink-0" />
        <span>Installed on this device</span>
      </div>
    );
  }

  const buttonClasses =
    variant === 'primary'
      ? 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1A4A43] px-5 py-2.5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#133833] active:scale-[0.98] dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474] whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D7D1C5] bg-white px-4 py-2 text-sm font-medium text-[#17211F] transition-colors hover:bg-[#ECE8DF] active:scale-[0.98] dark:border-[#2C3A36] dark:bg-[#18211F] dark:text-[#EAE6DC] dark:hover:bg-[#22302C] whitespace-nowrap shrink-0 cursor-pointer';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={buttonClasses}>
        <Download className="h-4 w-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={buttonClasses}
        >
          <Share2 className="h-4 w-4 shrink-0" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-label="Install Lanternleaf on iOS"
          >
            <div className="sheet-enter w-full max-w-sm rounded-3xl bg-[#F6F4EF] p-6 text-[#17211F] shadow-2xl dark:bg-[#18211F] dark:text-[#EAE6DC]">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-xl font-semibold">Add to Home Screen</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 items-center justify-center rounded-full text-[#55635F] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10"
                  aria-label="Close installation guide"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#3E4C48] dark:text-[#C8D0CC]">
                <li>1. Tap the <strong>Share</strong> icon in your Safari toolbar.</li>
                <li>2. Scroll down and select <strong>Add to Home Screen</strong>.</li>
                <li>3. Tap <strong>Add</strong> to open Lanternleaf offline anytime.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-xl bg-[#1A4A43] px-4 py-2.5 text-sm font-semibold text-[#F6F4EF] hover:bg-[#133833] dark:bg-[#E2B459] dark:text-[#101615]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (showFallbackHint) {
    return (
      <p className="text-sm text-[#55635F] dark:text-[#9EB0AA]">
        On Android Chrome, open the browser menu (three dots) and tap{' '}
        <span className="font-semibold text-[#17211F] dark:text-[#EAE6DC]">
          Install app
        </span>{' '}
        or <span className="font-semibold text-[#17211F] dark:text-[#EAE6DC]">Add to Home screen</span>.
      </p>
    );
  }

  return null;
};
