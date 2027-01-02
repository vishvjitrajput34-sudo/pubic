import React, {useMemo} from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Brush,
  Copy,
  Eraser,
  Eye,
  EyeOff,
  FlipHorizontal,
  FlipVertical,
  Minus,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import {
  CARD_ANIMATIONS,
  COLOR_GRADE_PRESETS,
  DEFAULT_COLOR_GRADE,
  DRAW_COLORS,
  ENHANCE_PRESETS,
  FRAME_STYLES,
  getStudioStickers,
  getTextTemplatePresets,
  IMAGE_MASKS,
  LIGHT_FX_LIST,
  STUDIO_ASPECTS,
  STUDIO_COLOR_SWATCHES,
  STUDIO_FONTS,
  STUDIO_STYLE_PRESETS,
  TEXT_EFFECTS,
  type StickerCatalogItem,
  type TextTemplatePreset,
} from '../../data/cardStudioData';
import type {CardBackgroundOption} from '../../data/greetingTemplates';
import type {FaithMode} from '../../lib/appPreferences';
import type {
  CardTemplateSource,
  ImageLayer,
  SelectedLayerRef,
  StickerLayer,
  StudioAspectId,
  StudioDesignState,
  StudioTemplateItem,
  StudioToolId,
  TextLayer,
} from '../../types/cardStudio';
import {StickerPreviewSvg} from './StickerPreview';

export type AdjustMetricId =
  | 'auto'
  | 'brightness'
  | 'contrast'
  | 'saturation'
  | 'warmth'
  | 'hue'
  | 'blur'
  | 'vignette'
  | 'fade'
  | 'grain'
  | 'overlay'
  | 'tint';

const ADJUST_ITEMS: Array<{
  id: AdjustMetricId;
  label: string;
  min: number;
  max: number;
  unit?: string;
}> = [
  {id: 'auto', label: 'Auto Adjust', min: 0, max: 1},
  {id: 'brightness', label: 'Brightness', min: 55, max: 155, unit: '%'},
  {id: 'contrast', label: 'Contrast', min: 55, max: 165, unit: '%'},
  {id: 'saturation', label: 'Saturation', min: 0, max: 200, unit: '%'},
  {id: 'warmth', label: 'Warmth', min: -50, max: 50},
  {id: 'hue', label: 'HSL Hue', min: -180, max: 180, unit: '°'},
  {id: 'blur', label: 'Blur', min: 0, max: 14, unit: 'px'},
  {id: 'vignette', label: 'Vignette', min: 0, max: 85, unit: '%'},
  {id: 'fade', label: 'Fade', min: 0, max: 50, unit: '%'},
  {id: 'grain', label: 'Grain', min: 0, max: 40, unit: '%'},
  {id: 'overlay', label: 'Dimmer', min: 0, max: 88, unit: '%'},
  {id: 'tint', label: 'Tint', min: 0, max: 55, unit: '%'},
];

export interface StudioToolPanelProps {
  layout: 'mobile-strip' | 'desktop-panel';
  activeTool: StudioToolId;
  subTab: string;
  faithMode: FaithMode;
  state: StudioDesignState;
  updateState: (updater: (prev: StudioDesignState) => StudioDesignState, pushHistory?: boolean) => void;
  selectedLayer: SelectedLayerRef;
  setSelectedLayer: (ref: SelectedLayerRef) => void;
  availableBackgrounds: CardBackgroundOption[];
  // Templates
  templateSource: CardTemplateSource;
  setTemplateSource: (s: CardTemplateSource) => void;
  visibleTemplates: StudioTemplateItem[];
  selectedTemplateId: string;
  onApplyTemplate: (tpl: StudioTemplateItem) => void;
  onOpenTemplateBrowser: () => void;
  // Adjust active metric
  adjustMetric: AdjustMetricId;
  setAdjustMetric: (m: AdjustMetricId) => void;
  // Draw brush state
  brushColor: string;
  setBrushColor: (c: string) => void;
  brushSize: number;
  setBrushSize: (s: number) => void;
  brushNeon: boolean;
  setBrushNeon: (v: boolean) => void;
  brushEraser: boolean;
  setBrushEraser: (v: boolean) => void;
  onUndoStroke: () => void;
  onClearStrokes: () => void;
  // Layer & upload actions
  onUploadBg: () => void;
  onUploadImageLayer: () => void;
  onUploadAvatar: () => void;
  onOpenBgRemover: (target: {kind: 'bg' | 'avatar' | 'layer'; layerId?: string; src: string; label: string}) => void;
  onAddTextLayer: (preset?: TextTemplatePreset) => void;
  onAddSticker: (item: StickerCatalogItem) => void;
  onDuplicateLayer: (ref: SelectedLayerRef) => void;
  onDeleteLayer: (ref: SelectedLayerRef) => void;
  onPlayAnimation: () => void;
  onOpenTextModal: () => void;
}

export const StudioToolPanel: React.FC<StudioToolPanelProps> = ({
  layout,
  activeTool,
  subTab,
  faithMode,
  state,
  updateState,
  selectedLayer,
  setSelectedLayer,
  availableBackgrounds,
  visibleTemplates,
  selectedTemplateId,
  onApplyTemplate,
  onOpenTemplateBrowser,
  adjustMetric,
  setAdjustMetric,
  brushColor,
  setBrushColor,
  brushSize,
  setBrushSize,
  brushNeon,
  setBrushNeon,
  brushEraser,
  setBrushEraser,
  onUndoStroke,
  onClearStrokes,
  onUploadBg,
  onUploadImageLayer,
  onUploadAvatar,
  onOpenBgRemover,
  onAddTextLayer,
  onAddSticker,
  onDuplicateLayer,
  onDeleteLayer,
  onPlayAnimation,
  onOpenTextModal,
}) => {
  const isMuslim = faithMode === 'muslim';
  const isDesktop = layout === 'desktop-panel';

  const activeTextLayer: TextLayer | undefined =
    selectedLayer?.type === 'text'
      ? state.textLayers.find((t) => t.id === selectedLayer.id)
      : undefined;
  const activeStickerLayer: StickerLayer | undefined =
    selectedLayer?.type === 'sticker'
      ? state.stickerLayers.find((s) => s.id === selectedLayer.id)
      : undefined;
  const activeImageLayer: ImageLayer | undefined =
    selectedLayer?.type === 'image'
      ? state.imageLayers.find((im) => im.id === selectedLayer.id)
      : undefined;

  const textTemplates = useMemo(() => getTextTemplatePresets(faithMode), [faithMode]);
  const allStickers = useMemo(() => getStudioStickers(faithMode), [faithMode]);

  const applyStylePreset = (presetId: string) => {
    const p = STUDIO_STYLE_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    const g = COLOR_GRADE_PRESETS.find((x) => x.id === p.gradePresetId);
    updateState((prev) => ({
      ...prev,
      frame: p.frame,
      frameColor: p.frameColor,
      overlayOpacity: p.overlayOpacity,
      animation: p.animation,
      grade: g ? {...DEFAULT_COLOR_GRADE, ...g.grade} : prev.grade,
      mainText: {
        ...prev.mainText,
        fontId: p.fontId,
        bodyFontId: p.bodyFontId,
        effect: p.effect,
        titleColor: p.titleColor,
        bodyColor: p.bodyColor,
        tagColor: p.tagColor,
      },
    }));
    if (p.animation !== 'none') onPlayAnimation();
  };

  const getAdjustValue = (id: AdjustMetricId): number => {
    if (id === 'brightness') return state.grade.brightness;
    if (id === 'contrast') return state.grade.contrast;
    if (id === 'saturation') return state.grade.saturation;
    if (id === 'warmth') return state.grade.warmth;
    if (id === 'hue') return state.grade.hue;
    if (id === 'blur') return state.grade.blur;
    if (id === 'vignette') return state.grade.vignette;
    if (id === 'fade') return state.grade.fade;
    if (id === 'grain') return state.grade.grain;
    if (id === 'overlay') return Math.round(state.overlayOpacity * 100);
    if (id === 'tint') return state.grade.tintOpacity;
    return 0;
  };

  const setAdjustValue = (id: AdjustMetricId, val: number) => {
    if (id === 'overlay') {
      updateState((p) => ({...p, overlayOpacity: val / 100}), false);
      return;
    }
    if (id === 'tint') {
      updateState((p) => ({...p, grade: {...p.grade, presetId: 'custom', tintOpacity: val}}), false);
      return;
    }
    if (id === 'auto') return;
    updateState((p) => ({...p, grade: {...p.grade, presetId: 'custom', [id]: val}}), false);
  };

  // Horizontal wrapper on mobile/tablet vs grid wrapper on desktop
  const stripClass = isDesktop
    ? 'grid grid-cols-2 gap-2'
    : 'flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar';

  // === TEMPLATES & 1-TAP STYLES ===
  if (activeTool === 'templates') {
    if (subTab === 'style') {
      return (
        <div className={stripClass}>
          {STUDIO_STYLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyStylePreset(preset.id)}
              className={`shrink-0 overflow-hidden rounded-xl border border-white/15 bg-white/5 text-left active:scale-95 cursor-pointer ${
                isDesktop ? 'w-full' : 'w-[92px]'
              }`}
            >
              <div className="h-12 w-full" style={{background: preset.swatch}} />
              <span className="block truncate px-2 py-1.5 text-[10.5px] font-semibold text-white">
                {preset.label}
              </span>
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className={isDesktop ? 'space-y-2.5' : 'flex items-stretch gap-2 overflow-x-auto pb-1'}>
        <button
          type="button"
          onClick={onOpenTemplateBrowser}
          className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/25 bg-white/5 text-white hover:bg-white/10 cursor-pointer ${
            isDesktop ? 'min-h-[44px] w-full flex-row px-3' : 'min-h-[70px] w-[78px] px-2'
          }`}
        >
          <Search className="h-4 w-4 text-[#FF5E6C]" />
          <span className="text-[10.5px] font-semibold whitespace-nowrap">सभी खोजें</span>
        </button>
        <div className={isDesktop ? 'grid grid-cols-1 gap-2' : 'flex items-stretch gap-2'}>
          {visibleTemplates.slice(0, isDesktop ? 16 : 14).map((tpl) => {
            const active = selectedTemplateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onApplyTemplate(tpl)}
                className={`shrink-0 rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                  isDesktop ? 'w-full' : 'w-[148px]'
                } ${
                  active
                    ? 'border-[#FF5E6C] bg-[#FF5E6C]/15'
                    : 'border-white/12 bg-white/5 hover:bg-white/10'
                }`}
              >
                <p className="truncate text-[11px] font-semibold text-white">{tpl.titleHi}</p>
                <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-white/65">
                  {tpl.messageHi}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // === FIT / CROP / BLUR BACKDROP ===
  if (activeTool === 'fit') {
    if (subTab === 'bg') {
      return (
        <div className={isDesktop ? 'space-y-3' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
          {(
            [
              {id: 'cover', label: 'पूरा फ़िट (Cover)'},
              {id: 'blur-fit', label: 'ब्लर बैकड्रॉप'},
              {id: 'color-fit', label: 'सॉलिड बॉर्डर'},
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => updateState((p) => ({...p, bgFitMode: m.id}))}
              className={`min-h-[40px] shrink-0 rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                state.bgFitMode === m.id
                  ? 'border-[#FF5E6C] bg-[#FF5E6C] text-white'
                  : 'border-white/15 bg-white/5 text-white/85'
              } ${isDesktop ? 'w-full' : ''}`}
            >
              {m.label}
            </button>
          ))}
          {state.bgFitMode === 'color-fit' && (
            <div className="flex shrink-0 items-center gap-1.5 pl-1">
              {['#0f172a', '#ffffff', '#14532d', '#450a0a', '#1c1917', '#e7e5e4'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateState((p) => ({...p, bgPadColor: c}))}
                  className={`h-7 w-7 shrink-0 rounded-full border cursor-pointer ${
                    state.bgPadColor === c ? 'scale-110 ring-2 ring-[#FF5E6C]' : 'border-white/30'
                  }`}
                  style={{backgroundColor: c}}
                />
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className={isDesktop ? 'grid grid-cols-2 gap-2' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
        {(Object.keys(STUDIO_ASPECTS) as StudioAspectId[]).map((id) => {
          const active = state.aspect === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => updateState((p) => ({...p, aspect: id}))}
              className={`flex min-h-[54px] shrink-0 flex-col items-center justify-center rounded-xl border px-4 cursor-pointer ${
                isDesktop ? 'w-full' : 'min-w-[78px]'
              } ${
                active
                  ? 'border-[#FF5E6C] bg-[#FF5E6C]/20 text-white'
                  : 'border-white/15 bg-white/5 text-white/75'
              }`}
            >
              <span className="text-xs font-bold">{STUDIO_ASPECTS[id].shortLabel}</span>
              <span className="text-[10px] opacity-75">{STUDIO_ASPECTS[id].label.replace(/^\S+\s+/, '')}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => updateState((p) => ({...p, bgFlipX: !p.bgFlipX}))}
          className="flex min-h-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-white/15 bg-white/5 px-3 text-white/80 cursor-pointer"
        >
          <FlipHorizontal className="h-4 w-4" />
          <span className="text-[10px] font-medium">फ़्लिप</span>
        </button>
      </div>
    );
  }

  // === FILTER (Screenshot 8 style thumbnail strip!) ===
  if (activeTool === 'filter') {
    return (
      <div className={isDesktop ? 'grid grid-cols-3 gap-2' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
        {COLOR_GRADE_PRESETS.map((preset) => {
          const active = state.grade.presetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                updateState((p) => ({
                  ...p,
                  grade: {...DEFAULT_COLOR_GRADE, ...preset.grade},
                }))
              }
              className={`shrink-0 overflow-hidden rounded-xl border text-center transition-transform active:scale-95 cursor-pointer ${
                isDesktop ? 'w-full' : 'w-[68px]'
              } ${
                active ? 'border-[#FF5E6C] ring-2 ring-[#FF5E6C]/50' : 'border-white/12'
              }`}
            >
              <div className="h-12 w-full" style={{background: preset.swatch}} />
              <span className="block truncate bg-black/50 px-1 py-1 text-[9.5px] font-semibold text-white">
                {preset.label}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  // === ADJUST (EXACT Screenshot 2 style: single active slider above horizontal Adjust icons!) ===
  if (activeTool === 'adjust') {
    const activeMeta = ADJUST_ITEMS.find((x) => x.id === adjustMetric) ?? ADJUST_ITEMS[1];
    const currentVal = getAdjustValue(activeMeta.id);

    return (
      <div className="space-y-3">
        {activeMeta.id !== 'auto' ? (
          <div className="flex items-center gap-3 px-1">
            <span className="w-20 shrink-0 truncate text-[11px] font-medium text-white/80">
              {activeMeta.label}
            </span>
            <input
              type="range"
              min={activeMeta.min}
              max={activeMeta.max}
              value={currentVal}
              onChange={(e) => setAdjustValue(activeMeta.id, Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-white/20 accent-white"
            />
            <span className="w-11 shrink-0 text-right text-[11px] font-semibold tabular-nums text-white">
              {currentVal}
              {activeMeta.unit ?? ''}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs text-white/80">1-टैप में ब्राइटनेस, कंट्रास्ट व रंग बेहतर करें</span>
            <button
              type="button"
              onClick={() =>
                updateState((p) => ({
                  ...p,
                  enhanceMode: p.enhanceMode === 'auto' ? 'none' : 'auto',
                  grade: {
                    ...DEFAULT_COLOR_GRADE,
                    presetId: 'auto',
                    brightness: 106,
                    contrast: 112,
                    saturation: 116,
                    vignette: 18,
                  },
                }))
              }
              className="min-h-[34px] shrink-0 rounded-full bg-white px-4 text-xs font-bold text-black cursor-pointer"
            >
              {state.enhanceMode === 'auto' ? 'Auto लगा है' : 'Auto लगाएँ'}
            </button>
          </div>
        )}

        <div className={isDesktop ? 'grid grid-cols-3 gap-1.5' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
          {ADJUST_ITEMS.map((item) => {
            const active = adjustMetric === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAdjustMetric(item.id);
                  if (item.id === 'auto') {
                    updateState((p) => ({
                      ...p,
                      enhanceMode: p.enhanceMode === 'auto' ? 'none' : 'auto',
                      grade: {...p.grade, brightness: 106, contrast: 112, saturation: 116},
                    }));
                  }
                }}
                className={`flex min-h-[42px] shrink-0 items-center justify-center rounded-xl border px-3 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-white bg-white text-black'
                    : 'border-white/12 bg-white/5 text-white/80 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              updateState((p) => ({
                ...p,
                enhanceMode: 'none',
                grade: {...DEFAULT_COLOR_GRADE},
                overlayOpacity: 0.45,
              }))
            }
            className="flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 text-[11px] font-semibold text-[#FF8A95] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>रीसेट</span>
          </button>
        </div>
      </div>
    );
  }

  // === TEXT (EXACT Screenshot 5 style: Templates / Font / Effect / Color / Edit!) ===
  if (activeTool === 'text') {
    const editingCustom = Boolean(activeTextLayer);

    if (subTab === 'templates') {
      return (
        <div className={isDesktop ? 'grid grid-cols-2 gap-2' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
          <button
            type="button"
            onClick={onOpenTextModal}
            className={`flex min-h-[64px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/25 bg-white/5 px-3 text-white cursor-pointer ${
              isDesktop ? 'w-full' : 'w-[84px]'
            }`}
          >
            <Plus className="h-4 w-4 text-[#FF5E6C]" />
            <span className="text-[10px] font-semibold whitespace-nowrap">नया / Edit</span>
          </button>
          {textTemplates.map((tp) => {
            const f = STUDIO_FONTS.find((x) => x.id === tp.fontId);
            return (
              <button
                key={tp.id}
                type="button"
                onClick={() => onAddTextLayer(tp)}
                className={`flex min-h-[64px] shrink-0 flex-col items-center justify-center rounded-xl border border-white/12 bg-[#1F1F26] px-3 py-1.5 text-center transition-transform active:scale-95 cursor-pointer ${
                  isDesktop ? 'w-full' : 'w-[106px]'
                }`}
              >
                <span
                  className="line-clamp-2 text-[14px] leading-tight"
                  style={{fontFamily: f?.familyCss, color: tp.color}}
                >
                  {tp.sampleText}
                </span>
                <span className="mt-1 text-[9px] text-white/50">{tp.label}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (subTab === 'font') {
      const currentFont = activeTextLayer ? activeTextLayer.fontId : state.mainText.fontId;
      return (
        <div className={isDesktop ? 'grid grid-cols-2 gap-2' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
          {STUDIO_FONTS.map((f) => {
            const active = currentFont === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  if (activeTextLayer) {
                    updateState((p) => ({
                      ...p,
                      textLayers: p.textLayers.map((t) =>
                        t.id === activeTextLayer.id ? {...t, fontId: f.id} : t
                      ),
                    }));
                  } else {
                    updateState((p) => ({...p, mainText: {...p.mainText, fontId: f.id}}));
                  }
                }}
                className={`flex min-h-[54px] shrink-0 flex-col items-center justify-center rounded-xl border px-3 cursor-pointer ${
                  isDesktop ? 'w-full' : 'min-w-[96px]'
                } ${
                  active ? 'border-[#FF5E6C] bg-[#FF5E6C]/20' : 'border-white/12 bg-white/5'
                }`}
              >
                <span className="truncate text-base text-white" style={{fontFamily: f.familyCss}}>
                  {f.sample}
                </span>
                <span className="text-[9.5px] text-white/60">{f.label}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (subTab === 'effect') {
      const currentFx = activeTextLayer ? activeTextLayer.effect : state.mainText.effect;
      return (
        <div className="space-y-2.5">
          <div className={isDesktop ? 'grid grid-cols-2 gap-1.5' : 'flex items-center gap-1.5 overflow-x-auto pb-1'}>
            {TEXT_EFFECTS.map((ef) => (
              <button
                key={ef.id}
                type="button"
                onClick={() => {
                  if (activeTextLayer) {
                    updateState((p) => ({
                      ...p,
                      textLayers: p.textLayers.map((t) =>
                        t.id === activeTextLayer.id ? {...t, effect: ef.id} : t
                      ),
                    }));
                  } else {
                    updateState((p) => ({...p, mainText: {...p.mainText, effect: ef.id}}));
                  }
                }}
                className={`min-h-[40px] shrink-0 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  currentFx === ef.id
                    ? 'border-[#FF5E6C] bg-[#FF5E6C] text-white'
                    : 'border-white/12 bg-white/5 text-white/80'
                }`}
              >
                {ef.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {STUDIO_COLOR_SWATCHES.map((sw) => (
              <button
                key={sw.color}
                type="button"
                onClick={() => {
                  if (activeTextLayer) {
                    updateState((p) => ({
                      ...p,
                      textLayers: p.textLayers.map((t) =>
                        t.id === activeTextLayer.id ? {...t, color: sw.color, effectColor: sw.color} : t
                      ),
                    }));
                  } else {
                    updateState((p) => ({
                      ...p,
                      mainText: {...p.mainText, titleColor: sw.color},
                    }));
                  }
                }}
                className="h-7 w-7 shrink-0 rounded-full border border-white/25 cursor-pointer"
                style={{backgroundColor: sw.color}}
              />
            ))}
          </div>
        </div>
      );
    }

    // SubTab === 'edit' (align, size, colors, keyboard editor)
    return (
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTextModal}
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-black cursor-pointer"
          >
            <span>{editingCustom ? 'चुना गया टेक्स्ट लिखें' : 'मुख्य कार्ड संदेश लिखें'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (activeTextLayer) {
                updateState((p) => ({
                  ...p,
                  textLayers: p.textLayers.map((t) =>
                    t.id === activeTextLayer.id
                      ? {...t, align: t.align === 'left' ? 'center' : t.align === 'center' ? 'right' : 'left'}
                      : t
                  ),
                }));
              } else {
                updateState((p) => ({
                  ...p,
                  mainText: {
                    ...p.mainText,
                    align:
                      p.mainText.align === 'left' ? 'center' : p.mainText.align === 'center' ? 'right' : 'left',
                  },
                }));
              }
            }}
            className="flex h-[38px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/5 text-white cursor-pointer"
          >
            {(activeTextLayer?.align ?? state.mainText.align) === 'left' ? (
              <AlignLeft className="h-4 w-4" />
            ) : (activeTextLayer?.align ?? state.mainText.align) === 'right' ? (
              <AlignRight className="h-4 w-4" />
            ) : (
              <AlignCenter className="h-4 w-4" />
            )}
          </button>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-12 shrink-0 text-[11px] text-white/75">साइज़</span>
          <input
            type="range"
            min={activeTextLayer ? 22 : 65}
            max={activeTextLayer ? 140 : 145}
            value={
              activeTextLayer
                ? activeTextLayer.fontSize
                : Math.round(state.mainText.fontScale * 100)
            }
            onChange={(e) => {
              const v = Number(e.target.value);
              if (activeTextLayer) {
                updateState((p) => ({
                  ...p,
                  textLayers: p.textLayers.map((t) =>
                    t.id === activeTextLayer.id ? {...t, fontSize: v} : t
                  ),
                }), false);
              } else {
                updateState((p) => ({...p, mainText: {...p.mainText, fontScale: v / 100}}), false);
              }
            }}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-white/20 accent-white"
          />
          <button
            type="button"
            onClick={() =>
              updateState((p) => ({
                ...p,
                mainText: {...p.mainText, visible: !p.mainText.visible},
              }))
            }
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white cursor-pointer"
            title="मुख्य टेक्स्ट दिखाएँ/छिपाएँ"
          >
            {state.mainText.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    );
  }

  // === STICKERS ===
  if (activeTool === 'stickers') {
    const filtered =
      subTab === 'all' ? allStickers : allStickers.filter((s) => s.group === subTab);
    return (
      <div className={isDesktop ? 'grid grid-cols-4 gap-2' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onAddSticker(item)}
            className={`flex min-h-[60px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-white/12 bg-white/5 px-2 transition-transform active:scale-95 cursor-pointer ${
              isDesktop ? 'w-full' : 'w-[64px]'
            }`}
          >
            {item.kind === 'svg' ? (
              <div className="flex h-8 w-8 items-center justify-center">
                <StickerPreviewSvg value={item.value} color={item.defaultColor} />
              </div>
            ) : (
              <span className="text-2xl leading-none">{item.value}</span>
            )}
            <span className="w-full truncate text-center text-[9px] text-white/65">{item.label}</span>
          </button>
        ))}
      </div>
    );
  }

  // === IMAGE / ADD PHOTO / BACKGROUNDS / BG REMOVE ===
  if (activeTool === 'image') {
    if (subTab === 'layer' && activeImageLayer) {
      return (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() =>
                onOpenBgRemover({
                  kind: 'layer',
                  layerId: activeImageLayer.id,
                  src: activeImageLayer.originalSrc ?? activeImageLayer.src,
                  label: 'फ़ोटो का बैकग्राउंड हटाएँ',
                })
              }
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white cursor-pointer"
            >
              <Scissors className="h-3.5 w-3.5" />
              <span>BG Remove</span>
            </button>
            {IMAGE_MASKS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  updateState((p) => ({
                    ...p,
                    imageLayers: p.imageLayers.map((im) =>
                      im.id === activeImageLayer.id ? {...im, mask: m.id} : im
                    ),
                  }))
                }
                className={`min-h-[38px] shrink-0 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                  activeImageLayer.mask === m.id
                    ? 'border-[#FF5E6C] bg-[#FF5E6C] text-white'
                    : 'border-white/15 bg-white/5 text-white/80'
                }`}
              >
                {m.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                updateState((p) => ({
                  ...p,
                  imageLayers: p.imageLayers.map((im) =>
                    im.id === activeImageLayer.id ? {...im, flipX: !im.flipX} : im
                  ),
                }))
              }
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white cursor-pointer"
            >
              <FlipHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                updateState((p) => ({
                  ...p,
                  imageLayers: p.imageLayers.map((im) =>
                    im.id === activeImageLayer.id ? {...im, flipY: !im.flipY} : im
                  ),
                }))
              }
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white cursor-pointer"
            >
              <FlipVertical className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-12 shrink-0 text-[11px] text-white/75">बॉर्डर</span>
            <input
              type="range"
              min={0}
              max={16}
              value={activeImageLayer.borderWidth}
              onChange={(e) =>
                updateState((p) => ({
                  ...p,
                  imageLayers: p.imageLayers.map((im) =>
                    im.id === activeImageLayer.id ? {...im, borderWidth: Number(e.target.value)} : im
                  ),
                }), false)
              }
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-white/20 accent-white"
            />
            <span className="w-10 text-right text-[11px] tabular-nums">{activeImageLayer.borderWidth}px</span>
          </div>
        </div>
      );
    }

    return (
      <div className={isDesktop ? 'space-y-3' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
        <div className={isDesktop ? 'grid grid-cols-2 gap-2' : 'flex shrink-0 items-center gap-2'}>
          <button
            type="button"
            onClick={onUploadBg}
            className="flex min-h-[60px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl bg-white px-3 text-black cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span className="text-[10px] font-bold whitespace-nowrap">BG फ़ोटो</span>
          </button>
          <button
            type="button"
            onClick={onUploadImageLayer}
            className="flex min-h-[60px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3 text-white cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#FF5E6C]" />
            <span className="text-[10px] font-semibold whitespace-nowrap">फ़ोटो जोड़ें</span>
          </button>
          {(state.customPhotoUrl || activeImageLayer) && (
            <button
              type="button"
              onClick={() => {
                if (activeImageLayer) {
                  onOpenBgRemover({
                    kind: 'layer',
                    layerId: activeImageLayer.id,
                    src: activeImageLayer.originalSrc ?? activeImageLayer.src,
                    label: 'फ़ोटो कटआउट',
                  });
                } else if (state.customPhotoUrl) {
                  onOpenBgRemover({
                    kind: 'bg',
                    src: state.customPhotoOriginalUrl ?? state.customPhotoUrl,
                    label: 'बैकग्राउंड रिमूवर',
                  });
                }
              }}
              className="flex min-h-[60px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 text-white cursor-pointer"
            >
              <Scissors className="h-4 w-4" />
              <span className="text-[10px] font-bold whitespace-nowrap">Cutout BG</span>
            </button>
          )}
        </div>

        <div className={isDesktop ? 'grid grid-cols-3 gap-1.5' : 'flex items-center gap-2'}>
          {availableBackgrounds.map((bg) => {
            const active = !state.customPhotoUrl && state.bgId === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() =>
                  updateState((p) => ({
                    ...p,
                    bgId: bg.id,
                    customPhotoUrl: null,
                    customPhotoOriginalUrl: null,
                  }))
                }
                className={`shrink-0 overflow-hidden rounded-xl border cursor-pointer ${
                  isDesktop ? 'w-full' : 'w-[62px]'
                } ${active ? 'border-[#FF5E6C] ring-2 ring-[#FF5E6C]/50' : 'border-white/15'}`}
              >
                {bg.type === 'image' && bg.imageUrl ? (
                  <img src={bg.imageUrl} alt={bg.labelHi} loading="lazy" className="h-12 w-full object-cover" />
                ) : (
                  <div
                    className="h-12 w-full"
                    style={{
                      background: `linear-gradient(135deg, ${bg.gradient?.[0]}, ${bg.gradient?.[1]}, ${bg.gradient?.[2]})`,
                    }}
                  />
                )}
                <span className="block truncate bg-black/55 px-1 py-0.5 text-[9px] text-white">
                  {bg.labelHi}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // === DRAW (FREEHAND / NEON BRUSH / ERASER!) ===
  if (activeTool === 'draw') {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => {
              setBrushEraser(false);
              setBrushNeon(false);
            }}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
              !brushEraser && !brushNeon
                ? 'border-white bg-white text-black'
                : 'border-white/15 bg-white/5 text-white/80'
            }`}
          >
            <Brush className="h-3.5 w-3.5" />
            <span>ब्रश</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setBrushEraser(false);
              setBrushNeon(true);
            }}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
              !brushEraser && brushNeon
                ? 'border-[#22D3EE] bg-[#22D3EE] text-black'
                : 'border-white/15 bg-white/5 text-white/80'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>नियॉन</span>
          </button>
          <button
            type="button"
            onClick={() => setBrushEraser(true)}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
              brushEraser
                ? 'border-[#FF5E6C] bg-[#FF5E6C] text-white'
                : 'border-white/15 bg-white/5 text-white/80'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>इरेज़र</span>
          </button>
          <button
            type="button"
            onClick={onUndoStroke}
            disabled={state.drawStrokes.length === 0}
            className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white disabled:opacity-35 cursor-pointer"
            title="Undo stroke"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClearStrokes}
            disabled={state.drawStrokes.length === 0}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 text-[11px] font-semibold text-[#FF8A95] disabled:opacity-35 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>साफ़</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {DRAW_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setBrushEraser(false);
                  setBrushColor(c);
                }}
                className={`h-7 w-7 shrink-0 rounded-full border cursor-pointer ${
                  !brushEraser && brushColor.toLowerCase() === c.toLowerCase()
                    ? 'scale-110 ring-2 ring-white'
                    : 'border-white/25'
                }`}
                style={{backgroundColor: c}}
              />
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBrushSize(Math.max(4, brushSize - 4))}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-[11px] font-semibold tabular-nums">{brushSize}</span>
            <button
              type="button"
              onClick={() => setBrushSize(Math.min(54, brushSize + 4))}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // === ENHANCE & LIGHT FX (Screenshots 4 & 7!) ===
  if (activeTool === 'fx') {
    if (subTab === 'enhance') {
      return (
        <div className={isDesktop ? 'grid grid-cols-2 gap-2' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
          {ENHANCE_PRESETS.map((ep) => (
            <button
              key={ep.id}
              type="button"
              onClick={() => updateState((p) => ({...p, enhanceMode: ep.id}))}
              className={`min-h-[54px] shrink-0 rounded-xl border px-3.5 text-left cursor-pointer ${
                isDesktop ? 'w-full' : 'min-w-[96px]'
              } ${
                state.enhanceMode === ep.id
                  ? 'border-[#FF5E6C] bg-[#FF5E6C]/20 text-white'
                  : 'border-white/12 bg-white/5 text-white/80'
              }`}
            >
              <p className="text-xs font-bold">{ep.label}</p>
              <p className="text-[10px] text-white/60">{ep.desc}</p>
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-2.5">
        <div className={isDesktop ? 'grid grid-cols-2 gap-2' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
          {LIGHT_FX_LIST.map((fx) => {
            const active = state.lightFx === fx.id;
            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => updateState((p) => ({...p, lightFx: fx.id}))}
                className={`shrink-0 overflow-hidden rounded-xl border cursor-pointer ${
                  isDesktop ? 'w-full' : 'w-[74px]'
                } ${active ? 'border-[#FF5E6C] ring-2 ring-[#FF5E6C]/50' : 'border-white/12'}`}
              >
                <div className="h-11 w-full" style={{background: fx.swatch}} />
                <span className="block truncate bg-black/55 px-1.5 py-1 text-[9.5px] font-semibold text-white">
                  {fx.label}
                </span>
              </button>
            );
          })}
        </div>
        {state.lightFx !== 'none' && (
          <div className="flex items-center gap-3 px-1">
            <span className="text-[11px] text-white/75">तीव्रता</span>
            <input
              type="range"
              min={20}
              max={100}
              value={Math.round(state.lightFxIntensity * 100)}
              onChange={(e) =>
                updateState((p) => ({...p, lightFxIntensity: Number(e.target.value) / 100}), false)
              }
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-white/20 accent-white"
            />
            <span className="w-10 text-right text-[11px] tabular-nums">
              {Math.round(state.lightFxIntensity * 100)}%
            </span>
          </div>
        )}
      </div>
    );
  }

  // === FRAME ===
  if (activeTool === 'frame') {
    return (
      <div className="space-y-2.5">
        <div className={isDesktop ? 'grid grid-cols-2 gap-1.5' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
          {FRAME_STYLES.map((fr) => (
            <button
              key={fr.id}
              type="button"
              onClick={() => updateState((p) => ({...p, frame: fr.id}))}
              className={`min-h-[42px] shrink-0 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                state.frame === fr.id
                  ? 'border-[#FF5E6C] bg-[#FF5E6C] text-white'
                  : 'border-white/15 bg-white/5 text-white/80'
              }`}
            >
              {fr.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          {['#E9C46A', '#FFFFFF', '#FBBF24', '#FDA4AF', '#38BDF8', '#34D399', '#111827'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => updateState((p) => ({...p, frameColor: c}))}
              className={`h-7 w-7 shrink-0 rounded-full border cursor-pointer ${
                state.frameColor.toLowerCase() === c.toLowerCase()
                  ? 'scale-110 ring-2 ring-white'
                  : 'border-white/25'
              }`}
              style={{backgroundColor: c}}
            />
          ))}
        </div>
      </div>
    );
  }

  // === MOTION ===
  if (activeTool === 'motion') {
    return (
      <div className="space-y-2.5">
        <div className={isDesktop ? 'grid grid-cols-2 gap-1.5' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
          {CARD_ANIMATIONS.map((an) => (
            <button
              key={an.id}
              type="button"
              onClick={() => {
                updateState((p) => ({...p, animation: an.id}));
                if (an.id !== 'none') onPlayAnimation();
              }}
              className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                state.animation === an.id
                  ? 'border-[#FF5E6C] bg-[#FF5E6C] text-white'
                  : 'border-white/12 bg-white/5 text-white/85'
              }`}
            >
              <span>{an.symbol}</span>
              <span>{an.label}</span>
            </button>
          ))}
        </div>
        {state.animation !== 'none' && (
          <div className="flex items-center gap-3 px-1">
            <span className="text-[11px] text-white/75">रफ़्तार</span>
            <input
              type="range"
              min={40}
              max={200}
              value={Math.round(state.animationSpeed * 100)}
              onChange={(e) =>
                updateState((p) => ({...p, animationSpeed: Number(e.target.value) / 100}), false)
              }
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-white/20 accent-white"
            />
            <span className="w-9 text-right text-[11px] tabular-nums">
              {state.animationSpeed.toFixed(1)}×
            </span>
          </div>
        )}
      </div>
    );
  }

  // === LAYERS ===
  if (activeTool === 'layers') {
    const items: Array<{ref: SelectedLayerRef; label: string; badge: string}> = [
      ...state.imageLayers.map((im) => ({
        ref: {type: 'image' as const, id: im.id},
        label: im.name,
        badge: im.bgRemoved ? 'Cutout' : 'Photo',
      })),
      ...state.stickerLayers.map((s) => ({
        ref: {type: 'sticker' as const, id: s.id},
        label: s.label,
        badge: s.kind === 'emoji' ? s.value : 'SVG',
      })),
      ...state.textLayers.map((t) => ({
        ref: {type: 'text' as const, id: t.id},
        label: t.text.slice(0, 18) || 'Text',
        badge: 'T',
      })),
      {ref: {type: 'main' as const}, label: 'मुख्य संदेश', badge: 'Main'},
    ];

    return (
      <div className={isDesktop ? 'space-y-2' : 'flex items-center gap-2 overflow-x-auto pb-1'}>
        {items.map((it, idx) => {
          const isSelected = Boolean(
            selectedLayer &&
              it.ref &&
              selectedLayer.type === it.ref.type &&
              (it.ref.type === 'main' ||
                (selectedLayer.type !== 'main' && selectedLayer.id === it.ref.id))
          );
          return (
            <div
              key={idx}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-2 ${
                isDesktop ? 'w-full' : 'min-w-[140px]'
              } ${
                isSelected ? 'border-[#FF5E6C] bg-[#FF5E6C]/20' : 'border-white/12 bg-white/5'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedLayer(it.ref)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[10px] font-bold">
                  {it.badge}
                </span>
                <span className="truncate text-[11px] font-semibold text-white">{it.label}</span>
              </button>
              {it.ref?.type !== 'main' && (
                <>
                  <button
                    type="button"
                    onClick={() => onDuplicateLayer(it.ref)}
                    className="p-1 text-white/70 hover:text-white cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLayer(it.ref)}
                    className="p-1 text-[#FF8A95] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // === BRAND / SENDER BADGE ===
  const b = state.brand;
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
        <button
          type="button"
          onClick={() => updateState((p) => ({...p, brand: {...p.brand, enabled: !p.brand.enabled}}))}
          className={`min-h-[38px] shrink-0 rounded-xl px-3.5 text-xs font-bold cursor-pointer ${
            b.enabled ? 'bg-[#FF5E6C] text-white' : 'border border-white/20 bg-white/5 text-white/80'
          }`}
        >
          {b.enabled ? 'बैज चालू' : 'बैज बंद'}
        </button>
        <button
          type="button"
          onClick={onUploadAvatar}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-black cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>{b.avatarUrl ? 'फ़ोटो बदलें' : 'मेरी फ़ोटो'}</span>
        </button>
        {b.avatarUrl && (
          <button
            type="button"
            onClick={() =>
              onOpenBgRemover({
                kind: 'avatar',
                src: b.avatarOriginalUrl ?? b.avatarUrl!,
                label: 'प्रोफ़ाइल फ़ोटो कटआउट',
              })
            }
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white cursor-pointer"
          >
            <Scissors className="h-3.5 w-3.5" />
            <span>BG Remove</span>
          </button>
        )}
      </div>
      <div className={`grid gap-2 ${isDesktop ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3'}`}>
        <input
          type="text"
          value={b.name}
          onChange={(e) =>
            updateState((p) => ({
              ...p,
              brand: {...p.brand, name: e.target.value, enabled: Boolean(e.target.value.trim()) || p.brand.enabled},
            }), false)
          }
          placeholder="आपका नाम"
          className="min-h-[38px] w-full rounded-xl border border-white/15 bg-white/10 px-3 text-xs text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#FF5E6C]"
        />
        <input
          type="text"
          value={b.subtitle}
          onChange={(e) =>
            updateState((p) => ({
              ...p,
              brand: {...p.brand, subtitle: e.target.value, enabled: Boolean(e.target.value.trim()) || p.brand.enabled},
            }), false)
          }
          placeholder={isMuslim ? 'दुआओं सहित' : 'शुभकामनाओं सहित'}
          className="min-h-[38px] w-full rounded-xl border border-white/15 bg-white/10 px-3 text-xs text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#FF5E6C]"
        />
        <input
          type="text"
          value={b.meta}
          onChange={(e) =>
            updateState((p) => ({
              ...p,
              brand: {...p.brand, meta: e.target.value, enabled: Boolean(e.target.value.trim()) || p.brand.enabled},
            }), false)
          }
          placeholder="शहर / फ़ोन"
          className={`min-h-[38px] w-full rounded-xl border border-white/15 bg-white/10 px-3 text-xs text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#FF5E6C] ${
            isDesktop ? '' : 'col-span-2 sm:col-span-1'
          }`}
        />
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {(
          [
            {id: 'bottom-left', label: 'नीचे बाएँ'},
            {id: 'bottom-right', label: 'नीचे दाएँ'},
            {id: 'bottom-center', label: 'बीच'},
            {id: 'top-left', label: 'ऊपर बाएँ'},
            {id: 'top-right', label: 'ऊपर दाएँ'},
          ] as const
        ).map((pos) => (
          <button
            key={pos.id}
            type="button"
            onClick={() => updateState((p) => ({...p, brand: {...p.brand, cornerPos: pos.id}}))}
            className={`min-h-[32px] shrink-0 rounded-lg border px-2.5 text-[10.5px] font-semibold cursor-pointer ${
              b.cornerPos === pos.id
                ? 'border-[#FF5E6C] bg-[#FF5E6C] text-white'
                : 'border-white/15 bg-white/5 text-white/75'
            }`}
          >
            {pos.label}
          </button>
        ))}
      </div>
    </div>
  );
};
