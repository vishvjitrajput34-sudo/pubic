const HTTPS_URL_REGEX = /^https:\/\/[a-zA-Z0-9.-]+\/[^\s"'<>]+$/;
const SAFE_KEY_REGEX = /^[a-zA-Z0-9_-]{12,64}$/;
const SAFE_CONTAINER_REGEX = /^[a-zA-Z0-9_-]{6,80}$/;

const cleanHttpsUrl = (value: string | undefined): string => {
  const trimmed = (value ?? '').trim();
  return HTTPS_URL_REGEX.test(trimmed) ? trimmed : '';
};

const cleanKey = (value: string | undefined): string => {
  const trimmed = (value ?? '').trim();
  return SAFE_KEY_REGEX.test(trimmed) ? trimmed : '';
};

const cleanContainerId = (value: string | undefined): string => {
  const trimmed = (value ?? '').trim();
  return SAFE_CONTAINER_REGEX.test(trimmed) ? trimmed : '';
};

export const ADSTERRA_CONFIG = {
  // Native Banner (recommended for feeds & reading screens)
  nativeScriptUrl: cleanHttpsUrl(import.meta.env.VITE_ADSTERRA_NATIVE_SCRIPT_URL),
  nativeContainerId: cleanContainerId(import.meta.env.VITE_ADSTERRA_NATIVE_CONTAINER_ID),

  // Display Banner (renders inside an isolated iframe so invoke.js never breaks React)
  bannerKey: cleanKey(import.meta.env.VITE_ADSTERRA_BANNER_KEY),
  bannerScriptUrl: cleanHttpsUrl(import.meta.env.VITE_ADSTERRA_BANNER_SCRIPT_URL),
  bannerWidth: Number(import.meta.env.VITE_ADSTERRA_BANNER_WIDTH) || 320,
  bannerHeight: Number(import.meta.env.VITE_ADSTERRA_BANNER_HEIGHT) || 50,

  // Optional Social Bar script (loads once globally when configured & online)
  socialBarUrl: cleanHttpsUrl(import.meta.env.VITE_ADSTERRA_SOCIAL_BAR_URL),
} as const;

export function isAdsterraNativeConfigured(): boolean {
  return Boolean(ADSTERRA_CONFIG.nativeScriptUrl && ADSTERRA_CONFIG.nativeContainerId);
}

export function isAdsterraBannerConfigured(): boolean {
  return Boolean(ADSTERRA_CONFIG.bannerKey && ADSTERRA_CONFIG.bannerScriptUrl);
}

export function isAdsterraConfigured(): boolean {
  return isAdsterraNativeConfigured() || isAdsterraBannerConfigured();
}

/**
 * Safely escapes values embedded into the isolated Adsterra banner iframe.
 */
export function buildAdsterraBannerHtml(
  key: string,
  scriptUrl: string,
  width: number,
  height: number
): string {
  const safeW = Math.max(120, Math.min(970, Math.round(width)));
  const safeH = Math.max(40, Math.min(600, Math.round(height)));
  const safeKey = JSON.stringify(key);
  const safeSrc = scriptUrl.replace(/"/g, '&quot;');
  return `<!doctype html><html><head><meta charset="utf-8"/><style>html,body{margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;overflow:hidden;}</style></head><body><script>var atOptions={'key':${safeKey},'format':'iframe','height':${safeH},'width':${safeW},'params':{}};</script><script src="${safeSrc}"></script></body></html>`;
}

let socialBarLoaded = false;

/**
 * Loads the optional Adsterra Social Bar script once when configured & online.
 */
export function loadAdsterraSocialBar(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (socialBarLoaded || !ADSTERRA_CONFIG.socialBarUrl || !navigator.onLine) return;
  if (document.querySelector('script[data-lanternleaf-adsterra-social="true"]')) {
    socialBarLoaded = true;
    return;
  }
  const script = document.createElement('script');
  script.async = true;
  script.dataset.lanternleafAdsterraSocial = 'true';
  script.setAttribute('data-cfasync', 'false');
  script.src = ADSTERRA_CONFIG.socialBarUrl;
  document.body.appendChild(script);
  socialBarLoaded = true;
}
