/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ADSENSE_CLIENT_ID?: string;
  readonly VITE_ADSENSE_SLOT_LIBRARY?: string;
  readonly VITE_ADSENSE_SLOT_READER?: string;
  readonly VITE_ADSENSE_SLOT_SHAYARI?: string;
  readonly VITE_ADSTERRA_NATIVE_SCRIPT_URL?: string;
  readonly VITE_ADSTERRA_NATIVE_CONTAINER_ID?: string;
  readonly VITE_ADSTERRA_BANNER_KEY?: string;
  readonly VITE_ADSTERRA_BANNER_SCRIPT_URL?: string;
  readonly VITE_ADSTERRA_BANNER_WIDTH?: string;
  readonly VITE_ADSTERRA_BANNER_HEIGHT?: string;
  readonly VITE_ADSTERRA_SOCIAL_BAR_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
