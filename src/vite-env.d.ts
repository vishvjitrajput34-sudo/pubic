/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ADSENSE_CLIENT_ID?: string;
  readonly VITE_ADSENSE_SLOT_LIBRARY?: string;
  readonly VITE_ADSENSE_SLOT_READER?: string;
  readonly VITE_ADSENSE_SLOT_SHAYARI?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
