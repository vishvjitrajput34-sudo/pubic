import type {FaithMode} from '../lib/appPreferences';

export type CardTemplateSource = 'greeting' | 'shayari' | 'jokes' | 'gita' | 'islamic';

export type StudioAspectId = 'square' | 'portrait' | 'story' | 'landscape' | 'card';

export type StudioFontId =
  | 'noto-serif'
  | 'noto-sans'
  | 'yatra'
  | 'rozha'
  | 'kalam'
  | 'teko'
  | 'poppins'
  | 'playfair';

export type TextEffectId =
  | 'none'
  | 'shadow'
  | 'glow'
  | 'outline'
  | 'neon'
  | 'gold-foil'
  | 'emboss'
  | 'plate';

export type StudioFrameId =
  | 'none'
  | 'minimal'
  | 'gold'
  | 'double'
  | 'corners'
  | 'arch'
  | 'ornate'
  | 'cinema';

export type CardAnimationId =
  | 'none'
  | 'sparkle'
  | 'petals'
  | 'bokeh'
  | 'confetti'
  | 'lanterns'
  | 'stars'
  | 'hearts'
  | 'rays'
  | 'snow'
  | 'rain';

export type ImageMaskId = 'none' | 'circle' | 'rounded' | 'arch' | 'diamond' | 'oval';

export type CornerPos =
  | 'bottom-left'
  | 'bottom-right'
  | 'bottom-center'
  | 'top-left'
  | 'top-right';

export type AvatarShape = 'circle' | 'rounded' | 'square';

export type ExportFormat = 'png' | 'jpeg' | 'webp';

export type LightFxId =
  | 'none'
  | 'sunflare'
  | 'leak-warm'
  | 'prism'
  | 'rim-gold'
  | 'film-burn'
  | 'aura-cyan'
  | 'aura-rose';

export type EnhanceModeId = 'none' | 'auto' | 'hdr' | 'colorize' | 'repair';

export type BgFitMode = 'cover' | 'blur-fit' | 'color-fit';

export interface DrawStroke {
  id: string;
  points: Array<{x: number; y: number}>; // normalized 0..1
  color: string;
  size: number; // px at 1080 base width
  opacity: number;
  neon: boolean;
  eraser: boolean;
}

export type StudioToolId =
  | 'templates'
  | 'fit'
  | 'filter'
  | 'adjust'
  | 'text'
  | 'stickers'
  | 'image'
  | 'draw'
  | 'fx'
  | 'motion'
  | 'frame'
  | 'layers'
  | 'brand';

export interface ColorGradeState {
  presetId: string;
  brightness: number; // 50..160 (default 100)
  contrast: number; // 50..170 (default 100)
  saturation: number; // 0..200 (default 100)
  warmth: number; // -50..50 (default 0)
  hue: number; // -180..180 (default 0)
  blur: number; // 0..16 px (default 0)
  vignette: number; // 0..85 % (default 20)
  fade: number; // 0..50 % (default 0)
  grain: number; // 0..40 % (default 0)
  tintColor: string;
  tintOpacity: number; // 0..60 % (default 0)
}

export interface TextLayer {
  id: string;
  text: string;
  x: number; // 0..1 relative to canvas width
  y: number; // 0..1 relative to canvas height
  fontId: StudioFontId;
  fontSize: number; // px at 1080 base width
  color: string;
  align: 'left' | 'center' | 'right';
  bold: boolean;
  italic: boolean;
  letterSpacing: number; // -2..16
  lineHeight: number; // 1.0..2.2
  rotation: number; // -45..45 deg
  opacity: number; // 0.1..1
  effect: TextEffectId;
  effectColor: string;
  plateColor: string;
  maxWidth: number; // 0.3..0.95
  visible: boolean;
}

export interface StickerLayer {
  id: string;
  kind: 'emoji' | 'svg';
  value: string; // emoji char or svg key
  label: string;
  x: number; // 0..1
  y: number; // 0..1
  size: number; // 40..360 px
  rotation: number; // -180..180
  opacity: number; // 0.1..1
  color: string;
  flipX: boolean;
  shadow: boolean;
  visible: boolean;
}

export interface ImageLayer {
  id: string;
  name: string;
  src: string;
  originalSrc?: string;
  x: number; // 0..1
  y: number; // 0..1
  width: number; // 0.12..1.0 of canvas width
  rotation: number; // -180..180
  opacity: number; // 0.1..1
  mask: ImageMaskId;
  borderWidth: number; // 0..16
  borderColor: string;
  shadow: boolean;
  flipX: boolean;
  flipY: boolean;
  bgRemoved?: boolean;
  visible: boolean;
}

export interface MainTextSettings {
  tag: string;
  title: string;
  message: string;
  fontId: StudioFontId;
  bodyFontId: StudioFontId;
  titleColor: string;
  bodyColor: string;
  tagColor: string;
  align: 'left' | 'center' | 'right';
  fontScale: number; // 0.65..1.5
  letterSpacing: number; // -1..10
  lineHeight: number; // 1.1..2.0
  effect: TextEffectId;
  effectColor: string;
  plateColor: string;
  verticalOffset: number; // -30..30 %
  showDivider: boolean;
  visible: boolean;
}

export interface BrandBadgeState {
  enabled: boolean;
  cornerPos: CornerPos;
  name: string;
  subtitle: string;
  meta: string;
  avatarUrl: string | null;
  avatarOriginalUrl: string | null;
  avatarBgRemoved: boolean;
  avatarShape: AvatarShape;
  avatarSize: number;
  avatarZoom: number;
  avatarPanX: number;
  avatarPanY: number;
  ringColor: string;
  bgEnabled: boolean;
}

export interface StudioDesignState {
  aspect: StudioAspectId;
  bgId: string;
  customPhotoUrl: string | null;
  customPhotoOriginalUrl: string | null;
  bgRemovedMode: boolean;
  bgZoom: number;
  bgOffsetX: number;
  bgOffsetY: number;
  bgFitMode: BgFitMode;
  bgPadColor: string;
  bgFlipX: boolean;
  overlayOpacity: number;
  overlayColor: string;
  frame: StudioFrameId;
  frameColor: string;
  grade: ColorGradeState;
  enhanceMode: EnhanceModeId;
  lightFx: LightFxId;
  lightFxIntensity: number; // 0.2..1.0
  animation: CardAnimationId;
  animationSpeed: number; // 0.4..2.0
  animationIntensity: number; // 0.3..1.6
  drawStrokes: DrawStroke[];
  mainText: MainTextSettings;
  textLayers: TextLayer[];
  stickerLayers: StickerLayer[];
  imageLayers: ImageLayer[];
  brand: BrandBadgeState;
}

export interface SavedCardDesign {
  id: string;
  name: string;
  savedAt: string;
  faithMode: FaithMode;
  thumbnail: string;
  state: StudioDesignState;
}

export interface StudioTemplateItem {
  id: string;
  index: number;
  category: string;
  titleHi: string;
  messageHi: string;
  footerTag: string;
  bgId: string;
  textColor: string;
  kind?: 'quran' | 'hadith';
}

export interface GreetingCardDraft {
  id: string;
  source: CardTemplateSource;
  title: string;
  message: string;
  footerTag?: string;
  bgId?: string;
}

export type SelectedLayerRef =
  | {type: 'main'}
  | {type: 'text'; id: string}
  | {type: 'sticker'; id: string}
  | {type: 'image'; id: string}
  | null;
