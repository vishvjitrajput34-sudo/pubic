import React, {useEffect, useRef} from 'react';
import {ADSENSE_CLIENT_ID, isAdSenseConfigured, loadAdSenseScript} from '../lib/adsense';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdUnitProps {
  slot: string;
  format?: 'auto' | 'rectangle' | 'horizontal';
  className?: string;
}

/**
 * Policy-compliant Google AdSense slot.
 * Renders nothing unless a valid VITE_ADSENSE_CLIENT_ID, numeric slot ID,
 * and online connection are available—zero blank boxes or fake ads.
 */
export const AdUnit: React.FC<AdUnitProps> = ({slot, format = 'auto', className = ''}) => {
  const pushedRef = useRef(false);
  const canRender =
    typeof navigator !== 'undefined' &&
    navigator.onLine &&
    isAdSenseConfigured() &&
    Boolean(slot);

  useEffect(() => {
    if (!canRender || pushedRef.current) return;
    let cancelled = false;

    void loadAdSenseScript().then((loaded) => {
      if (cancelled || !loaded || pushedRef.current) return;
      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        pushedRef.current = true;
      } catch {
        // Ad blocker or offline failure; silently skip
      }
    });

    return () => {
      cancelled = true;
    };
  }, [canRender, slot]);

  if (!canRender) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto w-full max-w-4xl rounded-2xl border border-[#E2DCD0]/80 bg-white/60 px-3 py-2 text-center dark:border-[#24322E] dark:bg-[#18211F]/60 ${className}`}
    >
      <p className="mb-1 text-[10px] font-medium uppercase tracking-widest text-[#6B7A75] dark:text-[#8E9E99]">
        Advertisement
      </p>
      <ins
        className="adsbygoogle block w-full overflow-hidden"
        style={{display: 'block'}}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
};
