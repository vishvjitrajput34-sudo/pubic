const PUB_ID_REGEX = /^ca-pub-\d{16}$/;
const SLOT_ID_REGEX = /^\d{6,20}$/;

const rawClientId = (import.meta.env.VITE_ADSENSE_CLIENT_ID ?? '').trim();

export const ADSENSE_CLIENT_ID = PUB_ID_REGEX.test(rawClientId) ? rawClientId : '';

function cleanSlot(value: string | undefined): string {
  const trimmed = (value ?? '').trim();
  return SLOT_ID_REGEX.test(trimmed) ? trimmed : '';
}

export const ADSENSE_SLOTS = {
  library: cleanSlot(import.meta.env.VITE_ADSENSE_SLOT_LIBRARY),
  reader: cleanSlot(import.meta.env.VITE_ADSENSE_SLOT_READER),
  shayari: cleanSlot(import.meta.env.VITE_ADSENSE_SLOT_SHAYARI),
} as const;

export function isAdSenseConfigured(): boolean {
  return Boolean(ADSENSE_CLIENT_ID);
}

let scriptPromise: Promise<boolean> | null = null;

/**
 * Loads the official Google AdSense script only when a valid publisher ID
 * is configured via VITE_ADSENSE_CLIENT_ID and the browser is online.
 */
export function loadAdSenseScript(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  if (!ADSENSE_CLIENT_ID || !navigator.onLine) {
    return Promise.resolve(false);
  }
  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-lanternleaf-adsense="true"]'
  );
  if (existing) {
    return Promise.resolve(true);
  }
  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.lanternleafAdsense = 'true';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
      ADSENSE_CLIENT_ID
    )}`;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return scriptPromise;
}
