import type {FaithMode} from '../lib/appPreferences';
import type {
  CardAnimationId,
  ColorGradeState,
  ImageMaskId,
  StudioAspectId,
  StudioFontId,
  StudioFrameId,
  TextEffectId,
} from '../types/cardStudio';

export const STUDIO_ASPECTS: Record<
  StudioAspectId,
  {w: number; h: number; label: string; shortLabel: string}
> = {
  square: {w: 1080, h: 1080, label: '1:1 पोस्ट', shortLabel: '1:1'},
  portrait: {w: 1080, h: 1350, label: '4:5 पोर्ट्रेट', shortLabel: '4:5'},
  story: {w: 1080, h: 1920, label: '9:16 स्टेटस', shortLabel: '9:16'},
  landscape: {w: 1280, h: 720, label: '16:9 बैनर', shortLabel: '16:9'},
  card: {w: 1200, h: 900, label: '4:3 कार्ड', shortLabel: '4:3'},
};

export interface StudioFontOption {
  id: StudioFontId;
  label: string;
  sublabel: string;
  familyCss: string;
  defaultWeight: number;
  sample: string;
}

export const STUDIO_FONTS: StudioFontOption[] = [
  {
    id: 'noto-serif',
    label: 'नोटो सेरिफ़',
    sublabel: 'क्लासिक साहित्य',
    familyCss: '"Noto Serif Devanagari", Georgia, serif',
    defaultWeight: 700,
    sample: 'शुभ संदेश',
  },
  {
    id: 'rozha',
    label: 'रोज़ा वन',
    sublabel: 'रॉयल एडिटोरियल',
    familyCss: '"Rozha One", "Noto Serif Devanagari", serif',
    defaultWeight: 400,
    sample: 'दिल की बात',
  },
  {
    id: 'yatra',
    label: 'यात्रा वन',
    sublabel: 'उत्सव डिस्प्ले',
    familyCss: '"Yatra One", "Noto Serif Devanagari", sans-serif',
    defaultWeight: 400,
    sample: 'मंगल उत्सव',
  },
  {
    id: 'kalam',
    label: 'कलम',
    sublabel: 'हैंडराइटिंग शायरी',
    familyCss: '"Kalam", "Noto Sans Devanagari", cursive',
    defaultWeight: 700,
    sample: 'प्यारी दुआ',
  },
  {
    id: 'poppins',
    label: 'पॉपिन्स',
    sublabel: 'मॉडर्न साफ़',
    familyCss: '"Poppins", "Noto Sans Devanagari", sans-serif',
    defaultWeight: 700,
    sample: 'नया सवेरा',
  },
  {
    id: 'teko',
    label: 'टेको',
    sublabel: 'बोल्ड पोस्टर',
    familyCss: '"Teko", "Noto Sans Devanagari", sans-serif',
    defaultWeight: 600,
    sample: 'खास पल',
  },
  {
    id: 'noto-sans',
    label: 'नोटो सैन्स',
    sublabel: 'सरल व स्पष्ट',
    familyCss: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
    defaultWeight: 600,
    sample: 'हार्दिक बधाई',
  },
  {
    id: 'playfair',
    label: 'प्लेफ़ेयर',
    sublabel: 'लक्ज़री इंग्लिश',
    familyCss: '"Playfair Display", "Noto Serif Devanagari", serif',
    defaultWeight: 700,
    sample: 'Best Wishes',
  },
];

export const getStudioFont = (id: StudioFontId): StudioFontOption =>
  STUDIO_FONTS.find((f) => f.id === id) ?? STUDIO_FONTS[0];

export const TEXT_EFFECTS: Array<{id: TextEffectId; label: string; desc: string}> = [
  {id: 'shadow', label: 'सॉफ़्ट शैडो', desc: 'साफ़ गहराई'},
  {id: 'none', label: 'प्लेन', desc: 'बिल्कुल साफ़'},
  {id: 'gold-foil', label: 'गोल्ड फॉयल', desc: 'चमकदार सुनहरा'},
  {id: 'glow', label: 'ग्लो', desc: 'हल्की रोशनी'},
  {id: 'outline', label: 'आउटलाइन', desc: 'बोल्ड किनारा'},
  {id: 'neon', label: 'नियॉन', desc: 'रंगीन चमक'},
  {id: 'emboss', label: '3D उभार', desc: 'गहरा स्ट्रोक'},
  {id: 'plate', label: 'कार्ड प्लेट', desc: 'टेक्स्ट बॉक्स'},
];

export const DEFAULT_COLOR_GRADE: ColorGradeState = {
  presetId: 'natural',
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
  hue: 0,
  blur: 0,
  vignette: 22,
  fade: 0,
  grain: 0,
  tintColor: '#E9C46A',
  tintOpacity: 0,
};

export interface ColorGradePreset {
  id: string;
  label: string;
  swatch: string;
  grade: Partial<ColorGradeState>;
}

export const COLOR_GRADE_PRESETS: ColorGradePreset[] = [
  {
    id: 'natural',
    label: 'नेचुरल',
    swatch: 'linear-gradient(135deg,#64748b,#cbd5e1)',
    grade: {...DEFAULT_COLOR_GRADE, presetId: 'natural'},
  },
  {
    id: 'royal-gold',
    label: 'रॉयल गोल्ड',
    swatch: 'linear-gradient(135deg,#451a03,#d97706,#fef08a)',
    grade: {
      presetId: 'royal-gold',
      brightness: 102,
      contrast: 112,
      saturation: 118,
      warmth: 24,
      vignette: 42,
      fade: 4,
      tintColor: '#D97706',
      tintOpacity: 10,
      hue: 0,
      blur: 0,
      grain: 6,
    },
  },
  {
    id: 'cinema',
    label: 'सिनेमैटिक',
    swatch: 'linear-gradient(135deg,#0f172a,#0f766e,#f59e0b)',
    grade: {
      presetId: 'cinema',
      brightness: 96,
      contrast: 120,
      saturation: 92,
      warmth: -8,
      vignette: 52,
      fade: 8,
      tintColor: '#0E7490',
      tintOpacity: 12,
      hue: 0,
      blur: 0,
      grain: 10,
    },
  },
  {
    id: 'moody',
    label: 'मूडी डार्क',
    swatch: 'linear-gradient(135deg,#09090b,#27272a,#52525b)',
    grade: {
      presetId: 'moody',
      brightness: 82,
      contrast: 124,
      saturation: 74,
      warmth: -6,
      vignette: 62,
      fade: 6,
      tintColor: '#1E293B',
      tintOpacity: 16,
      hue: 0,
      blur: 0,
      grain: 12,
    },
  },
  {
    id: 'golden-hour',
    label: 'गोल्डन आवर',
    swatch: 'linear-gradient(135deg,#7c2d12,#ea580c,#fde68a)',
    grade: {
      presetId: 'golden-hour',
      brightness: 108,
      contrast: 108,
      saturation: 128,
      warmth: 32,
      vignette: 26,
      fade: 5,
      tintColor: '#FB923C',
      tintOpacity: 14,
      hue: 0,
      blur: 0,
      grain: 0,
    },
  },
  {
    id: 'vintage',
    label: 'विंटेज फ़िल्म',
    swatch: 'linear-gradient(135deg,#44403c,#a8a29e,#f5deb3)',
    grade: {
      presetId: 'vintage',
      brightness: 102,
      contrast: 92,
      saturation: 70,
      warmth: 22,
      vignette: 38,
      fade: 24,
      tintColor: '#A16207',
      tintOpacity: 12,
      hue: 0,
      blur: 0,
      grain: 18,
    },
  },
  {
    id: 'emerald',
    label: 'एमराल्ड',
    swatch: 'linear-gradient(135deg,#052e16,#059669,#a7f3d0)',
    grade: {
      presetId: 'emerald',
      brightness: 98,
      contrast: 112,
      saturation: 114,
      warmth: -14,
      vignette: 36,
      fade: 4,
      tintColor: '#059669',
      tintOpacity: 16,
      hue: 0,
      blur: 0,
      grain: 4,
    },
  },
  {
    id: 'noir',
    label: 'ब्लैक & वाइट',
    swatch: 'linear-gradient(135deg,#000000,#525252,#f4f4f5)',
    grade: {
      presetId: 'noir',
      brightness: 100,
      contrast: 128,
      saturation: 0,
      warmth: 0,
      vignette: 45,
      fade: 6,
      tintColor: '#000000',
      tintOpacity: 0,
      hue: 0,
      blur: 0,
      grain: 14,
    },
  },
  {
    id: 'vibrant',
    label: 'वाइब्रेंट पॉप',
    swatch: 'linear-gradient(135deg,#be123c,#e11d48,#f59e0b)',
    grade: {
      presetId: 'vibrant',
      brightness: 106,
      contrast: 116,
      saturation: 155,
      warmth: 8,
      vignette: 14,
      fade: 0,
      tintColor: '#EC4899',
      tintOpacity: 6,
      hue: 0,
      blur: 0,
      grain: 0,
    },
  },
  {
    id: 'pastel',
    label: 'सॉफ़्ट पेस्टल',
    swatch: 'linear-gradient(135deg,#fce7f3,#e0f2fe,#fef3c7)',
    grade: {
      presetId: 'pastel',
      brightness: 112,
      contrast: 86,
      saturation: 86,
      warmth: 10,
      vignette: 8,
      fade: 28,
      tintColor: '#FBCFE8',
      tintOpacity: 12,
      hue: 0,
      blur: 0,
      grain: 0,
    },
  },
  {
    id: 'midnight',
    label: 'मिडनाइट ब्लू',
    swatch: 'linear-gradient(135deg,#020617,#1e3a8a,#38bdf8)',
    grade: {
      presetId: 'midnight',
      brightness: 90,
      contrast: 118,
      saturation: 108,
      warmth: -28,
      vignette: 50,
      fade: 4,
      tintColor: '#1D4ED8',
      tintOpacity: 18,
      hue: 0,
      blur: 0,
      grain: 6,
    },
  },
  {
    id: 'soft-blur',
    label: 'ड्रीम ब्लर',
    swatch: 'linear-gradient(135deg,#334155,#94a3b8,#e2e8f0)',
    grade: {
      presetId: 'soft-blur',
      brightness: 96,
      contrast: 104,
      saturation: 105,
      warmth: 6,
      vignette: 35,
      fade: 10,
      tintColor: '#FFFFFF',
      tintOpacity: 6,
      hue: 0,
      blur: 5,
      grain: 0,
    },
  },
];

export const CARD_ANIMATIONS: Array<{id: CardAnimationId; label: string; symbol: string}> = [
  {id: 'none', label: 'कोई नहीं', symbol: '—'},
  {id: 'sparkle', label: 'गोल्ड स्पार्कल', symbol: '✦'},
  {id: 'petals', label: 'फूलों की बारिश', symbol: '❀'},
  {id: 'bokeh', label: 'बोकेह लाइट्स', symbol: '◎'},
  {id: 'confetti', label: 'जश्न कन्फेटी', symbol: '◆'},
  {id: 'lanterns', label: 'उड़ते दीप/फ़ानूस', symbol: '◈'},
  {id: 'stars', label: 'चमकते तारे', symbol: '✧'},
  {id: 'hearts', label: 'प्यारे दिल', symbol: '♡'},
  {id: 'rays', label: 'सूर्य किरणें', symbol: '☼'},
  {id: 'snow', label: 'बर्फ़ की बूँदें', symbol: '❄'},
  {id: 'rain', label: 'हल्की बारिश', symbol: '∥'},
];

export const FRAME_STYLES: Array<{id: StudioFrameId; label: string}> = [
  {id: 'none', label: 'कोई नहीं'},
  {id: 'minimal', label: 'मॉडर्न लाइन'},
  {id: 'gold', label: 'गोल्ड बॉर्डर'},
  {id: 'double', label: 'द्वैत फ़्रेम'},
  {id: 'corners', label: 'रॉयल कोने'},
  {id: 'arch', label: 'मेहराब आर्च'},
  {id: 'ornate', label: 'नक़्क़ाशीदार'},
  {id: 'cinema', label: 'सिनेमा बार'},
];

export const IMAGE_MASKS: Array<{id: ImageMaskId; label: string}> = [
  {id: 'none', label: 'पूरा'},
  {id: 'circle', label: 'गोल'},
  {id: 'rounded', label: 'राउंड'},
  {id: 'arch', label: 'आर्च'},
  {id: 'diamond', label: 'डायमंड'},
  {id: 'oval', label: 'ओवल'},
];

export interface StickerCatalogItem {
  id: string;
  kind: 'emoji' | 'svg';
  value: string;
  label: string;
  group: 'celebrate' | 'nature' | 'ornament' | 'faith';
  defaultColor: string;
}

const SHARED_STICKERS: StickerCatalogItem[] = [
  // Ornaments (crisp drawn vector Canvas graphics!)
  {id: 'svg-divider-gold', kind: 'svg', value: 'flourish', label: 'शाही डिवाइडर', group: 'ornament', defaultColor: '#E9C46A'},
  {id: 'svg-starburst', kind: 'svg', value: 'starburst', label: 'स्टारबर्स्ट', group: 'ornament', defaultColor: '#FDE68A'},
  {id: 'svg-ribbon', kind: 'svg', value: 'ribbon', label: 'बधाई बैज', group: 'ornament', defaultColor: '#E9C46A'},
  {id: 'svg-mandala-ring', kind: 'svg', value: 'geo-ring', label: 'जियोमेट्रिक रिंग', group: 'ornament', defaultColor: '#E9C46A'},
  {id: 'svg-corner-floral', kind: 'svg', value: 'sparkle-cluster', label: 'स्पार्कल क्लस्टर', group: 'ornament', defaultColor: '#FFF3C4'},
  {id: 'svg-heart-line', kind: 'svg', value: 'heart-outline', label: 'हार्ट लाइन', group: 'ornament', defaultColor: '#FDA4AF'},
  // Celebrate
  {id: 'em-sparkles', kind: 'emoji', value: '✨', label: 'चमक', group: 'celebrate', defaultColor: '#FFE8A3'},
  {id: 'em-party', kind: 'emoji', value: '🎉', label: 'जश्न', group: 'celebrate', defaultColor: '#FFE8A3'},
  {id: 'em-cake', kind: 'emoji', value: '🎂', label: 'केक', group: 'celebrate', defaultColor: '#FFE8A3'},
  {id: 'em-gift', kind: 'emoji', value: '🎁', label: 'तोहफ़ा', group: 'celebrate', defaultColor: '#FFE8A3'},
  {id: 'em-balloon', kind: 'emoji', value: '🎈', label: 'गुब्बारा', group: 'celebrate', defaultColor: '#FFE8A3'},
  {id: 'em-crown', kind: 'emoji', value: '👑', label: 'ताज', group: 'celebrate', defaultColor: '#FFE8A3'},
  {id: 'em-heart', kind: 'emoji', value: '❤️', label: 'दिल', group: 'celebrate', defaultColor: '#FB7185'},
  {id: 'em-gold-heart', kind: 'emoji', value: '💛', label: 'सुनहरा दिल', group: 'celebrate', defaultColor: '#FDE047'},
  {id: 'em-fire', kind: 'emoji', value: '🔥', label: 'धमाका', group: 'celebrate', defaultColor: '#FB923C'},
  {id: 'em-smile', kind: 'emoji', value: '😊', label: 'मुस्कान', group: 'celebrate', defaultColor: '#FDE047'},
  // Nature & Mood
  {id: 'em-rose', kind: 'emoji', value: '🌹', label: 'गुलाब', group: 'nature', defaultColor: '#FB7185'},
  {id: 'em-hibiscus', kind: 'emoji', value: '🌺', label: 'फूल', group: 'nature', defaultColor: '#F472B6'},
  {id: 'em-blossom', kind: 'emoji', value: '🌸', label: 'पुष्प', group: 'nature', defaultColor: '#FBCFE8'},
  {id: 'em-bouquet', kind: 'emoji', value: '💐', label: 'गुलदस्ता', group: 'nature', defaultColor: '#F9A8D4'},
  {id: 'em-butterfly', kind: 'emoji', value: '🦋', label: 'तितली', group: 'nature', defaultColor: '#93C5FD'},
  {id: 'em-dove', kind: 'emoji', value: '🕊️', label: 'अमन कबूतर', group: 'nature', defaultColor: '#F8FAFC'},
  {id: 'em-sun', kind: 'emoji', value: '🌅', label: 'प्रभात', group: 'nature', defaultColor: '#FDBA74'},
  {id: 'em-tea', kind: 'emoji', value: '☕', label: 'चाय', group: 'nature', defaultColor: '#FDE68A'},
  {id: 'em-music', kind: 'emoji', value: '🎵', label: 'संगीत', group: 'nature', defaultColor: '#E9C46A'},
];

const HINDU_STICKERS: StickerCatalogItem[] = [
  {id: 'svg-om-emblem', kind: 'svg', value: 'om', label: 'ॐ प्रतीक', group: 'faith', defaultColor: '#FFE8A3'},
  {id: 'svg-lotus-emblem', kind: 'svg', value: 'lotus', label: 'कमल पुष्प', group: 'faith', defaultColor: '#FBCFE8'},
  {id: 'svg-diya-emblem', kind: 'svg', value: 'diya', label: 'पावन दीपक', group: 'faith', defaultColor: '#FCD34D'},
  {id: 'em-diya', kind: 'emoji', value: '🪔', label: 'दीया', group: 'faith', defaultColor: '#FCD34D'},
  {id: 'em-lotus', kind: 'emoji', value: '🪷', label: 'कमल', group: 'faith', defaultColor: '#F9A8D4'},
  {id: 'em-namaste', kind: 'emoji', value: '🙏', label: 'प्रणाम', group: 'faith', defaultColor: '#FDE68A'},
  {id: 'em-om', kind: 'emoji', value: '🕉️', label: 'ओम्', group: 'faith', defaultColor: '#FBBF24'},
  {id: 'em-temple', kind: 'emoji', value: '🛕', label: 'मंदिर', group: 'faith', defaultColor: '#FDBA74'},
  {id: 'em-peacock', kind: 'emoji', value: '🦚', label: 'मोर', group: 'faith', defaultColor: '#34D399'},
  {id: 'em-bell', kind: 'emoji', value: '🔔', label: 'घंटी', group: 'faith', defaultColor: '#FDE047'},
  {id: 'em-marigold', kind: 'emoji', value: '🌼', label: 'गेंदा', group: 'faith', defaultColor: '#FACC15'},
];

const MUSLIM_STICKERS: StickerCatalogItem[] = [
  {id: 'svg-crescent', kind: 'svg', value: 'crescent', label: 'चाँद व तारा', group: 'faith', defaultColor: '#FFE8A3'},
  {id: 'svg-fanous', kind: 'svg', value: 'fanous', label: 'फ़ानूस दीप', group: 'faith', defaultColor: '#FCD34D'},
  {id: 'svg-rub-el-hizb', kind: 'svg', value: 'rub', label: 'इस्लामी सितारा', group: 'faith', defaultColor: '#6EE7B7'},
  {id: 'em-crescent', kind: 'emoji', value: '🌙', label: 'हिलाल चाँद', group: 'faith', defaultColor: '#FFE8A3'},
  {id: 'em-star-crescent', kind: 'emoji', value: '☪️', label: 'चाँद-तारा', group: 'faith', defaultColor: '#FFE8A3'},
  {id: 'em-mosque', kind: 'emoji', value: '🕌', label: 'मस्जिद', group: 'faith', defaultColor: '#6EE7B7'},
  {id: 'em-lantern', kind: 'emoji', value: '🏮', label: 'रमज़ान फ़ानूस', group: 'faith', defaultColor: '#FDBA74'},
  {id: 'em-tasbih', kind: 'emoji', value: '📿', label: 'तस्बीह', group: 'faith', defaultColor: '#FDE68A'},
  {id: 'em-dua', kind: 'emoji', value: '🤲', label: 'दुआ', group: 'faith', defaultColor: '#FDE68A'},
  {id: 'em-kaaba', kind: 'emoji', value: '🕋', label: 'काबा शरीफ़', group: 'faith', defaultColor: '#E9C46A'},
  {id: 'em-star-glow', kind: 'emoji', value: '🌟', label: 'सितारा', group: 'faith', defaultColor: '#FDE047'},
];

export const getStudioStickers = (faithMode: FaithMode): StickerCatalogItem[] => {
  const faithStickers = faithMode === 'muslim' ? MUSLIM_STICKERS : HINDU_STICKERS;
  return [...faithStickers, ...SHARED_STICKERS];
};

export interface StudioStylePreset {
  id: string;
  label: string;
  swatch: string;
  fontId: StudioFontId;
  bodyFontId: StudioFontId;
  effect: TextEffectId;
  frame: StudioFrameId;
  gradePresetId: string;
  animation: CardAnimationId;
  overlayOpacity: number;
  titleColor: string;
  bodyColor: string;
  tagColor: string;
  frameColor: string;
}

export const STUDIO_STYLE_PRESETS: StudioStylePreset[] = [
  {
    id: 'editorial-modern',
    label: 'मॉडर्न एडिटोरियल',
    swatch: 'linear-gradient(135deg,#0f172a,#334155,#f8fafc)',
    fontId: 'rozha',
    bodyFontId: 'poppins',
    effect: 'shadow',
    frame: 'minimal',
    gradePresetId: 'cinema',
    animation: 'none',
    overlayOpacity: 0.45,
    titleColor: '#FFFFFF',
    bodyColor: '#F1F5F9',
    tagColor: '#E9C46A',
    frameColor: '#FFFFFF',
  },
  {
    id: 'royal-gold',
    label: 'रॉयल गोल्ड',
    swatch: 'linear-gradient(135deg,#1c1208,#78350f,#fde68a)',
    fontId: 'yatra',
    bodyFontId: 'noto-serif',
    effect: 'gold-foil',
    frame: 'ornate',
    gradePresetId: 'royal-gold',
    animation: 'sparkle',
    overlayOpacity: 0.56,
    titleColor: '#FFE8A3',
    bodyColor: '#FFFDF5',
    tagColor: '#FCD34D',
    frameColor: '#E9C46A',
  },
  {
    id: 'poetic-kalam',
    label: 'शायरी कलम',
    swatch: 'linear-gradient(135deg,#2e1065,#701a75,#fbcfe8)',
    fontId: 'kalam',
    bodyFontId: 'kalam',
    effect: 'glow',
    frame: 'arch',
    gradePresetId: 'moody',
    animation: 'petals',
    overlayOpacity: 0.5,
    titleColor: '#FFE4E6',
    bodyColor: '#FFF1F2',
    tagColor: '#F9A8D4',
    frameColor: '#FBCFE8',
  },
  {
    id: 'bold-poster',
    label: 'बोल्ड पोस्टर',
    swatch: 'linear-gradient(135deg,#b91c1c,#f59e0b,#ffffff)',
    fontId: 'teko',
    bodyFontId: 'poppins',
    effect: 'outline',
    frame: 'cinema',
    gradePresetId: 'vibrant',
    animation: 'confetti',
    overlayOpacity: 0.38,
    titleColor: '#FFFFFF',
    bodyColor: '#FFFBEB',
    tagColor: '#FDE047',
    frameColor: '#FDE047',
  },
  {
    id: 'neon-night',
    label: 'नियॉन नाइट',
    swatch: 'linear-gradient(135deg,#020617,#0e7490,#22d3ee)',
    fontId: 'poppins',
    bodyFontId: 'noto-sans',
    effect: 'neon',
    frame: 'corners',
    gradePresetId: 'midnight',
    animation: 'stars',
    overlayOpacity: 0.58,
    titleColor: '#F0F9FF',
    bodyColor: '#E0F2FE',
    tagColor: '#67E8F9',
    frameColor: '#38BDF8',
  },
  {
    id: 'soft-plate',
    label: 'ग्लास कार्ड',
    swatch: 'linear-gradient(135deg,#ecfdf5,#a7f3d0,#064e3b)',
    fontId: 'noto-serif',
    bodyFontId: 'noto-sans',
    effect: 'plate',
    frame: 'double',
    gradePresetId: 'emerald',
    animation: 'bokeh',
    overlayOpacity: 0.32,
    titleColor: '#FFFBEB',
    bodyColor: '#F8FAFC',
    tagColor: '#A7F3D0',
    frameColor: '#E9C46A',
  },
];

export const STUDIO_COLOR_SWATCHES: Array<{label: string; color: string}> = [
  {label: 'सफ़ेद', color: '#FFFFFF'},
  {label: 'स्वर्ण', color: '#FFE8A3'},
  {label: 'आइवरी', color: '#FFF6E5'},
  {label: 'अम्बर', color: '#FBBF24'},
  {label: 'गुलाब', color: '#FDA4AF'},
  {label: 'पुदीना', color: '#6EE7B7'},
  {label: 'आसमानी', color: '#7DD3FC'},
  {label: 'लैवेंडर', color: '#C4B5FD'},
  {label: 'हरा', color: '#133833'},
  {label: 'कत्थई', color: '#4A1E0A'},
  {label: 'चारकोल', color: '#111827'},
];

export interface TextTemplatePreset {
  id: string;
  label: string;
  sampleText: string;
  fontId: StudioFontId;
  color: string;
  effect: TextEffectId;
  effectColor: string;
  plateColor: string;
  fontSize: number;
  letterSpacing: number;
  faith?: 'hindu' | 'muslim';
}

export const getTextTemplatePresets = (faithMode: FaithMode): TextTemplatePreset[] => {
  const shared: TextTemplatePreset[] = [
    {
      id: 'tt-moment',
      label: 'Moment',
      sampleText: 'Moment\nLike This',
      fontId: 'playfair',
      color: '#FDE047',
      effect: 'shadow',
      effectColor: '#000000',
      plateColor: 'rgba(0,0,0,0)',
      fontSize: 64,
      letterSpacing: 1,
    },
    {
      id: 'tt-sunkissed',
      label: 'Dream',
      sampleText: 'Chasing Dreams',
      fontId: 'kalam',
      color: '#7DD3FC',
      effect: 'glow',
      effectColor: '#0EA5E9',
      plateColor: 'rgba(0,0,0,0)',
      fontSize: 56,
      letterSpacing: 0,
    },
    {
      id: 'tt-bday',
      label: 'Birthday',
      sampleText: 'Happy Birthday',
      fontId: 'yatra',
      color: '#FFE8A3',
      effect: 'gold-foil',
      effectColor: '#B45309',
      plateColor: 'rgba(0,0,0,0)',
      fontSize: 62,
      letterSpacing: 1,
    },
    {
      id: 'tt-neon',
      label: 'Neon Pop',
      sampleText: 'STAY BLESSED',
      fontId: 'teko',
      color: '#F0F9FF',
      effect: 'neon',
      effectColor: '#22D3EE',
      plateColor: 'rgba(0,0,0,0)',
      fontSize: 72,
      letterSpacing: 4,
    },
    {
      id: 'tt-outline',
      label: 'Bold Edge',
      sampleText: 'ख़ास पल',
      fontId: 'poppins',
      color: '#FFFFFF',
      effect: 'outline',
      effectColor: '#BE123C',
      plateColor: 'rgba(0,0,0,0)',
      fontSize: 64,
      letterSpacing: 1,
    },
    {
      id: 'tt-plate',
      label: 'Label',
      sampleText: 'दिल की बात',
      fontId: 'rozha',
      color: '#FFFDF8',
      effect: 'plate',
      effectColor: '#0F172A',
      plateColor: 'rgba(15,23,42,0.78)',
      fontSize: 52,
      letterSpacing: 1,
    },
    {
      id: 'tt-gold-badge',
      label: 'Royal',
      sampleText: 'हमेशा खुश रहें',
      fontId: 'noto-serif',
      color: '#FFE8A3',
      effect: 'gold-foil',
      effectColor: '#78350F',
      plateColor: 'rgba(0,0,0,0)',
      fontSize: 54,
      letterSpacing: 1,
    },
    {
      id: 'tt-quote',
      label: 'Minimal',
      sampleText: 'Take It Easy',
      fontId: 'poppins',
      color: '#FFFFFF',
      effect: 'plate',
      effectColor: '#000000',
      plateColor: 'rgba(255,255,255,0.18)',
      fontSize: 44,
      letterSpacing: 3,
    },
  ];
  const faithItems: TextTemplatePreset[] =
    faithMode === 'muslim'
      ? [
          {
            id: 'tt-eid',
            label: 'Eid',
            sampleText: 'ईद मुबारक',
            fontId: 'rozha',
            color: '#FFE8A3',
            effect: 'gold-foil',
            effectColor: '#065F46',
            plateColor: 'rgba(0,0,0,0)',
            fontSize: 66,
            letterSpacing: 1,
            faith: 'muslim',
          },
          {
            id: 'tt-dua',
            label: 'Dua',
            sampleText: 'दुआओं में याद रखें',
            fontId: 'kalam',
            color: '#A7F3D0',
            effect: 'shadow',
            effectColor: '#022C22',
            plateColor: 'rgba(0,0,0,0)',
            fontSize: 52,
            letterSpacing: 0,
            faith: 'muslim',
          },
          {
            id: 'tt-jummah',
            label: 'Jummah',
            sampleText: 'जुम्मा मुबारक',
            fontId: 'yatra',
            color: '#FEF08A',
            effect: 'glow',
            effectColor: '#10B981',
            plateColor: 'rgba(0,0,0,0)',
            fontSize: 60,
            letterSpacing: 1,
            faith: 'muslim',
          },
        ]
      : [
          {
            id: 'tt-shubh',
            label: 'Shubh',
            sampleText: 'शुभकामनाएँ',
            fontId: 'yatra',
            color: '#FFE8A3',
            effect: 'gold-foil',
            effectColor: '#7C2D12',
            plateColor: 'rgba(0,0,0,0)',
            fontSize: 64,
            letterSpacing: 1,
            faith: 'hindu',
          },
          {
            id: 'tt-prabhat',
            label: 'Suprabhat',
            sampleText: 'शुभ प्रभात',
            fontId: 'rozha',
            color: '#FED7AA',
            effect: 'glow',
            effectColor: '#EA580C',
            plateColor: 'rgba(0,0,0,0)',
            fontSize: 62,
            letterSpacing: 1,
            faith: 'hindu',
          },
          {
            id: 'tt-mangal',
            label: 'Mangal',
            sampleText: 'मंगलमय दिवस',
            fontId: 'kalam',
            color: '#FFFFFF',
            effect: 'outline',
            effectColor: '#9A3412',
            plateColor: 'rgba(0,0,0,0)',
            fontSize: 54,
            letterSpacing: 0,
            faith: 'hindu',
          },
        ];
  return [...faithItems, ...shared];
};

export const LIGHT_FX_LIST: Array<{
  id: 'none' | 'sunflare' | 'leak-warm' | 'prism' | 'rim-gold' | 'film-burn' | 'aura-cyan' | 'aura-rose';
  label: string;
  swatch: string;
}> = [
  {id: 'none', label: 'कोई नहीं', swatch: '#1e293b'},
  {id: 'sunflare', label: 'सनफ़्लेयर', swatch: 'radial-gradient(circle at 20% 20%, #fef08a, #ea580c 40%, #0f172a 85%)'},
  {id: 'leak-warm', label: 'लाइट लीक', swatch: 'linear-gradient(125deg, #f97316, #fbbf24 30%, #0f172a 75%)'},
  {id: 'prism', label: 'प्रिज़्म', swatch: 'linear-gradient(135deg, #f43f5e, #fde047, #22d3ee, #0f172a 80%)'},
  {id: 'rim-gold', label: 'गोल्ड रिम', swatch: 'radial-gradient(circle at 50% 50%, #0f172a 48%, #f59e0b 100%)'},
  {id: 'film-burn', label: 'फ़िल्म बर्न', swatch: 'linear-gradient(90deg, #dc2626, #f59e0b 28%, transparent 70%)'},
  {id: 'aura-cyan', label: 'नियॉन ऑरा', swatch: 'radial-gradient(circle at 80% 20%, #22d3ee, #1d4ed8 45%, #020617 85%)'},
  {id: 'aura-rose', label: 'रोज़ ऑरा', swatch: 'radial-gradient(circle at 80% 80%, #fb7185, #9d174d 45%, #09090b 85%)'},
];

export const ENHANCE_PRESETS: Array<{
  id: 'none' | 'auto' | 'hdr' | 'colorize' | 'repair';
  label: string;
  desc: string;
}> = [
  {id: 'none', label: 'मूल', desc: 'साधारण'},
  {id: 'auto', label: 'Auto HD', desc: 'साफ़ व ब्राइट'},
  {id: 'hdr', label: 'HDR-1', desc: 'डीप डिटेल'},
  {id: 'colorize', label: 'Colorize', desc: 'गहरे रंग'},
  {id: 'repair', label: 'Soft Glow', desc: 'चिकना टोन'},
];

export const DRAW_COLORS = [
  '#FFFFFF',
  '#FFE8A3',
  '#FBBF24',
  '#FB7185',
  '#22D3EE',
  '#34D399',
  '#A78BFA',
  '#F97316',
  '#111827',
];

