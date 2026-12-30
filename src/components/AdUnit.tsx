import React, {useEffect, useMemo, useRef} from 'react';
import {ADSENSE_CLIENT_ID, isAdSenseConfigured, loadAdSenseScript} from '../lib/adsense';
import {
  ADSTERRA_CONFIG,
  buildAdsterraBannerHtml,
  isAdsterraBannerConfigured,
  isAdsterraNativeConfigured,
} from '../lib/adsterra';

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

const AdsterraNativeSlot: React.FC<{className?: string}> = ({className = ''}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !navigator.onLine || !isAdsterraNativeConfigured()) return;

    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-lanternleaf-adsterra-native="${ADSTERRA_CONFIG.nativeContainerId}"]`
    );
    if (existing) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.dataset.lanternleafAdsterraNative = ADSTERRA_CONFIG.nativeContainerId;
    script.src = ADSTERRA_CONFIG.nativeScriptUrl;
    host.appendChild(script);
  }, []);

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E2DCD0]/80 bg-white/60 px-3 py-2 text-center dark:border-[#24322E] dark:bg-[#18211F]/60 ${className}`}
    >
      <p className="mb-1 text-[10px] font-medium uppercase tracking-widest text-[#6B7A75] dark:text-[#8E9E99]">
        Advertisement
      </p>
      <div ref={hostRef} className="w-full overflow-hidden">
        <div id={ADSTERRA_CONFIG.nativeContainerId} />
      </div>
    </aside>
  );
};

const AdsterraBannerSlot: React.FC<{className?: string}> = ({className = ''}) => {
  const width = Math.max(120, Math.min(970, Math.round(ADSTERRA_CONFIG.bannerWidth)));
  const height = Math.max(40, Math.min(600, Math.round(ADSTERRA_CONFIG.bannerHeight)));
  const bannerHtml = useMemo(
    () =>
      buildAdsterraBannerHtml(
        ADSTERRA_CONFIG.bannerKey,
        ADSTERRA_CONFIG.bannerScriptUrl,
        width,
        height
      ),
    [height, width]
  );

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E2DCD0]/80 bg-white/60 px-3 py-2 text-center dark:border-[#24322E] dark:bg-[#18211F]/60 ${className}`}
    >
      <p className="mb-1 text-[10px] font-medium uppercase tracking-widest text-[#6B7A75] dark:text-[#8E9E99]">
        Advertisement
      </p>
      <div className="mx-auto flex justify-center overflow-x-auto">
        <iframe
          title="Advertisement banner"
          srcDoc={bannerHtml}
          width={width}
          height={height}
          scrolling="no"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin"
          className="border-0 bg-transparent"
        />
      </div>
    </aside>
  );
};

/**
 * Policy-compliant ad unit supporting Google AdSense and Adsterra.
 * Renders nothing unless real credentials and an online connection are present—
 * zero blank boxes or fake ads.
 */
export const AdUnit: React.FC<AdUnitProps> = ({slot, format = 'auto', className = ''}) => {
  const pushedRef = useRef(false);
  const online = typeof navigator !== 'undefined' && navigator.onLine;
  const canRenderAdSense = online && isAdSenseConfigured() && Boolean(slot);

  useEffect(() => {
    if (!canRenderAdSense || pushedRef.current) return;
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
  }, [canRenderAdSense, slot]);

  if (!online) {
    return null;
  }

  if (canRenderAdSense) {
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
  }

  if (isAdsterraNativeConfigured()) {
    return <AdsterraNativeSlot className={className} />;
  }

  if (isAdsterraBannerConfigured()) {
    return <AdsterraBannerSlot className={className} />;
  }

  return null;
};
