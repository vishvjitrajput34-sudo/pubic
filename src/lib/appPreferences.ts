import type {NavTab} from '../types';

export type AppTheme = 'heritage' | 'midnight' | 'saffron' | 'forest' | 'sepia';
export type AppFont = 'literary' | 'noto-serif' | 'noto-sans' | 'classic' | 'mono';
export type AppFontScale = 'sm' | 'md' | 'lg' | 'xl';
export type HomeSectionId = 'panchang' | 'featured' | 'bookshelf';
export type SpeechLangOption = 'hi-IN' | 'en-IN' | 'en-US' | 'sa-IN' | 'auto';
export type FaithMode = 'hindu' | 'muslim';

export interface SpeechPreferences {
  lang: SpeechLangOption;
  voiceURI: string;
  rate: number; // 0.6 .. 1.6
  pitch: number; // 0.5 .. 1.6
}

export interface AppPreferences {
  faithMode: FaithMode;
  theme: AppTheme;
  font: AppFont;
  fontScale: AppFontScale;
  homeSectionOrder: HomeSectionId[];
  hiddenHomeSections: HomeSectionId[];
  navOrder: NavTab[];
  speech: SpeechPreferences;
}

export const DEFAULT_HOME_ORDER: HomeSectionId[] = ['panchang', 'featured', 'bookshelf'];
export const DEFAULT_NAV_ORDER: NavTab[] = [
  'library',
  'bhakti',
  'kundli',
  'shayari',
  'create',
  'bookmarks',
];

export const DEFAULT_APP_PREFERENCES: AppPreferences = {
  faithMode: 'hindu',
  theme: 'heritage',
  font: 'literary',
  fontScale: 'md',
  homeSectionOrder: DEFAULT_HOME_ORDER,
  hiddenHomeSections: [],
  navOrder: DEFAULT_NAV_ORDER,
  speech: {
    lang: 'hi-IN',
    voiceURI: '',
    rate: 0.94,
    pitch: 1.0,
  },
};

const STORAGE_KEY = 'lanternleaf.appPrefs.v1';

const normalizeOrder = <T extends string>(input: unknown, defaults: readonly T[]): T[] => {
  if (!Array.isArray(input)) return [...defaults];
  const validSet = new Set<string>(defaults);
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of input) {
    if (typeof item === 'string' && validSet.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item as T);
    }
  }
  for (const d of defaults) {
    if (!seen.has(d)) result.push(d);
  }
  return result;
};

export const loadAppPreferences = (): AppPreferences => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;

    const faithMode: FaithMode = parsed.faithMode === 'muslim' ? 'muslim' : 'hindu';

    const theme: AppTheme = ['heritage', 'midnight', 'saffron', 'forest', 'sepia'].includes(
      String(parsed.theme)
    )
      ? (parsed.theme as AppTheme)
      : DEFAULT_APP_PREFERENCES.theme;

    const font: AppFont = ['literary', 'noto-serif', 'noto-sans', 'classic', 'mono'].includes(
      String(parsed.font)
    )
      ? (parsed.font as AppFont)
      : DEFAULT_APP_PREFERENCES.font;

    const fontScale: AppFontScale = ['sm', 'md', 'lg', 'xl'].includes(String(parsed.fontScale))
      ? (parsed.fontScale as AppFontScale)
      : DEFAULT_APP_PREFERENCES.fontScale;

    const homeSectionOrder = normalizeOrder(parsed.homeSectionOrder, DEFAULT_HOME_ORDER);
    const navOrder = normalizeOrder(parsed.navOrder, DEFAULT_NAV_ORDER);
    const hiddenHomeSections = Array.isArray(parsed.hiddenHomeSections)
      ? (parsed.hiddenHomeSections.filter((s) =>
          DEFAULT_HOME_ORDER.includes(s as HomeSectionId)
        ) as HomeSectionId[])
      : [];

    const sp = parsed.speech;
    const speechLang: SpeechLangOption = ['hi-IN', 'en-IN', 'en-US', 'sa-IN', 'auto'].includes(
      String(sp?.lang)
    )
      ? (sp!.lang as SpeechLangOption)
      : DEFAULT_APP_PREFERENCES.speech.lang;

    const rate =
      typeof sp?.rate === 'number' && Number.isFinite(sp.rate)
        ? Math.min(1.6, Math.max(0.6, sp.rate))
        : DEFAULT_APP_PREFERENCES.speech.rate;

    const pitch =
      typeof sp?.pitch === 'number' && Number.isFinite(sp.pitch)
        ? Math.min(1.6, Math.max(0.5, sp.pitch))
        : DEFAULT_APP_PREFERENCES.speech.pitch;

    return {
      faithMode,
      theme,
      font,
      fontScale,
      homeSectionOrder,
      hiddenHomeSections,
      navOrder,
      speech: {
        lang: speechLang,
        voiceURI: typeof sp?.voiceURI === 'string' ? sp.voiceURI : '',
        rate,
        pitch,
      },
    };
  } catch {
    return DEFAULT_APP_PREFERENCES;
  }
};

export const saveAppPreferences = (prefs: AppPreferences): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
};

export const applyAppPreferencesToDocument = (prefs: AppPreferences): void => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme);
  root.setAttribute('data-font', prefs.font);
  root.setAttribute('data-font-scale', prefs.fontScale);
  root.classList.toggle('dark', prefs.theme === 'midnight');
};

/**
 * Applies the user's saved global Speech/TTS preferences (language, voice, speed, pitch)
 * onto any SpeechSynthesisUtterance across the app.
 */
export const applySpeechPreferences = (
  utterance: SpeechSynthesisUtterance,
  fallbackLang = 'hi-IN'
): void => {
  const {speech} = loadAppPreferences();
  const targetLang = speech.lang === 'auto' ? fallbackLang : speech.lang;
  utterance.lang = targetLang;
  utterance.rate = speech.rate;
  utterance.pitch = speech.pitch;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      let chosen: SpeechSynthesisVoice | undefined;
      if (speech.voiceURI) {
        chosen = voices.find((v) => v.voiceURI === speech.voiceURI);
      }
      if (!chosen) {
        const prefix = targetLang.toLowerCase().split('-')[0];
        chosen =
          voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ??
          voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
          (prefix === 'sa'
            ? voices.find((v) => v.lang.toLowerCase().startsWith('hi'))
            : undefined);
      }
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      }
    }
  }
};

export const THEME_OPTIONS: Array<{
  id: AppTheme;
  labelHi: string;
  labelEn: string;
  bg: string;
  surface: string;
  accent: string;
  ink: string;
}> = [
  {
    id: 'heritage',
    labelHi: 'विरासत',
    labelEn: 'Parchment',
    bg: '#F6F4EF',
    surface: '#FFFFFF',
    accent: '#1A4A43',
    ink: '#17211F',
  },
  {
    id: 'midnight',
    labelHi: 'रात्रि',
    labelEn: 'Midnight',
    bg: '#101615',
    surface: '#18211F',
    accent: '#E2B459',
    ink: '#F0ECE2',
  },
  {
    id: 'saffron',
    labelHi: 'केसरिया',
    labelEn: 'Temple Warm',
    bg: '#FBF2E3',
    surface: '#FFFDF8',
    accent: '#9A4212',
    ink: '#2D1C10',
  },
  {
    id: 'forest',
    labelHi: 'वन हरी',
    labelEn: 'Botanical',
    bg: '#EEF4F1',
    surface: '#FFFFFF',
    accent: '#1D5B4C',
    ink: '#13241F',
  },
  {
    id: 'sepia',
    labelHi: 'सेपिया',
    labelEn: 'Soft Sepia',
    bg: '#EFE7D6',
    surface: '#FBF6EC',
    accent: '#6F4A23',
    ink: '#2C2117',
  },
];

export const FONT_OPTIONS: Array<{
  id: AppFont;
  labelHi: string;
  labelEn: string;
  sampleClass: string;
}> = [
  {id: 'literary', labelHi: 'साहित्यिक (डिफ़ॉल्ट)', labelEn: 'Fraunces + Jakarta', sampleClass: 'font-serif'},
  {id: 'noto-serif', labelHi: 'देवनागरी सेरिफ़', labelEn: 'Noto Serif Devanagari', sampleClass: 'font-serif'},
  {id: 'noto-sans', labelHi: 'सरल सैंस', labelEn: 'Noto Sans Devanagari', sampleClass: 'font-sans'},
  {id: 'classic', labelHi: 'क्लासिक प्रिंट', labelEn: 'Georgia / Serif', sampleClass: 'font-serif'},
  {id: 'mono', labelHi: 'स्पष्ट मोनो', labelEn: 'Monospace', sampleClass: 'font-mono'},
];

export const FONT_SCALE_OPTIONS: Array<{id: AppFontScale; labelHi: string}> = [
  {id: 'sm', labelHi: 'छोटा'},
  {id: 'md', labelHi: 'सामान्य'},
  {id: 'lg', labelHi: 'बड़ा'},
  {id: 'xl', labelHi: 'अतिरिक्त बड़ा'},
];

export const SPEECH_LANG_OPTIONS: Array<{id: SpeechLangOption; label: string}> = [
  {id: 'hi-IN', label: 'हिंदी (भारत)'},
  {id: 'en-IN', label: 'English (India)'},
  {id: 'en-US', label: 'English (US)'},
  {id: 'sa-IN', label: 'संस्कृत / हिंदी'},
  {id: 'auto', label: 'स्वतः (Auto by text)'},
];
