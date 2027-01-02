import React, {useCallback, useDeferredValue, useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {
  Bookmark,
  BookOpen,
  Brush,
  Check,
  ChevronLeft,
  Copy,
  Download,
  Film,
  FolderOpen,
  Frame,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Loader2,
  Maximize2,
  Move,
  Palette,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCw,
  Scissors,
  Search,
  Share2,
  Shuffle,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  DEFAULT_COLOR_GRADE,
  STUDIO_ASPECTS,
  type StickerCatalogItem,
  type TextTemplatePreset,
} from '../data/cardStudioData';
import {
  CARD_BACKGROUNDS,
  GREETING_CATEGORIES,
  GREETING_TEMPLATES,
  type CardBackgroundOption,
  type GreetingCategoryId,
} from '../data/greetingTemplates';
import {
  HINDU_ONLY_BG_IDS,
  ISLAMIC_CARD_BACKGROUNDS,
  ISLAMIC_GREETING_CATEGORIES,
  ISLAMIC_GREETING_TEMPLATES,
} from '../data/islamicGreetingTemplates';
import {GITA_CHAPTERS, GITA_SHLOKAS} from '../data/gitaData';
import {HADITH_CATEGORIES, HADITH_COLLECTION, QURAN_SURAHS} from '../data/islamicData';
import {INITIAL_JOKES, JOKE_CATEGORIES} from '../data/jokesData';
import {INITIAL_SHAYARI, SHAYARI_CATEGORIES} from '../data/shayariData';
import type {FaithMode} from '../lib/appPreferences';
import {renderStudioCardToCanvas} from '../lib/cardStudioRenderer';
import {recordAnimatedCardVideo, supportsCanvasVideoExport} from '../lib/cardVideoExport';
import {isNativePlatform, saveAndShareBlobNative, shareTextNative} from '../lib/nativeBridge';
import {compressImageFile} from '../lib/storage';
import type {
  CardTemplateSource,
  DrawStroke,
  ExportFormat,
  GreetingCardDraft,
  ImageLayer,
  SavedCardDesign,
  SelectedLayerRef,
  StickerLayer,
  StudioDesignState,
  StudioTemplateItem,
  StudioToolId,
  TextLayer,
} from '../types/cardStudio';
import {BgRemoverModal} from './studio/BgRemoverModal';
import {StudioToolPanel, type AdjustMetricId} from './studio/StudioToolPanel';

export type {CardTemplateSource, GreetingCardDraft};

const ISLAMIC_BG_IDS = new Set<string>(ISLAMIC_CARD_BACKGROUNDS.map((b) => b.id));
const SAVED_DESIGNS_KEY = 'lanternleaf:savedCardDesigns:v1';
const TEMPLATE_PAGE_SIZE = 24;
const MAX_HISTORY = 24;

const GITA_BG_CYCLE = [
  'img-gita-sunrise',
  'img-gita-lotus',
  'img-chariot-sun',
  'img-peacock-royal',
  'img-temple-diya',
  'img-misty-peaks',
];

const getSuggestedBgId = (
  source: CardTemplateSource,
  category: string,
  isMuslim = false
): string => {
  if (source === 'islamic') {
    return category.toLowerCase().includes('हदीस') ? 'img-hadith-art' : 'img-quran-banner';
  }
  if (source === 'gita') {
    const chMatch = category.match(/\d+/);
    const num = chMatch ? Number(chMatch[0]) : 1;
    return GITA_BG_CYCLE[(Math.max(1, num) - 1) % GITA_BG_CYCLE.length];
  }
  if (source === 'shayari') {
    const map: Record<string, string> = {
      'मोहब्बत': 'img-moon-rose',
      'ज़िंदगी': 'img-misty-peaks',
      'प्रेरणा': isMuslim ? 'img-hijri-sky' : 'img-chariot-sun',
      'दोस्ती': 'img-tea-house',
      'दर्द व तन्हाई': 'img-rain-station',
      'यादें': 'img-vintage-paper',
      'एटीट्यूड व स्वाभिमान': isMuslim ? 'grad-obsidian-gold' : 'img-peacock-royal',
      'खामोशी व रात': 'grad-indigo-night',
    };
    return map[category] ?? 'img-moon-rose';
  }
  if (source === 'jokes') {
    const cleanCat = category.replace(/^चुटकुला\s*·\s*/, '');
    const map: Record<string, string> = {
      'स्कूल व पढ़ाई': 'img-comedy-pop',
      'दोस्ती': 'grad-mango-pop',
      'घर-परिवार': 'grad-teal-laugh',
      'पति-पत्नी': 'img-golden-bokeh',
      'डॉक्टर व मरीज़': 'img-ayurveda-nature',
      'चतुर जवाब': 'img-tenali-court',
      'ऑफ़िस व काम': 'grad-amber-sunset',
    };
    return map[cleanCat] ?? 'img-comedy-pop';
  }
  return isMuslim ? 'img-hijri-sky' : 'img-chariot-sun';
};

const loadHtmlImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });

const makeInitialState = (tpl: StudioTemplateItem): StudioDesignState => ({
  aspect: 'square',
  bgId: tpl.bgId,
  customPhotoUrl: null,
  customPhotoOriginalUrl: null,
  bgRemovedMode: false,
  bgZoom: 1,
  bgOffsetX: 0,
  bgOffsetY: 0,
  bgFitMode: 'cover',
  bgPadColor: '#0f172a',
  bgFlipX: false,
  overlayOpacity: 0.48,
  overlayColor: '#000000',
  frame: 'double',
  frameColor: '#E9C46A',
  grade: {...DEFAULT_COLOR_GRADE},
  enhanceMode: 'none',
  lightFx: 'none',
  lightFxIntensity: 0.65,
  animation: 'sparkle',
  animationSpeed: 1,
  animationIntensity: 0.9,
  drawStrokes: [],
  mainText: {
    tag: tpl.footerTag,
    title: tpl.titleHi,
    message: tpl.messageHi,
    fontId: 'rozha',
    bodyFontId: 'noto-serif',
    titleColor: tpl.textColor,
    bodyColor: '#FFFDF8',
    tagColor: '#E9C46A',
    align: 'center',
    fontScale: 1,
    letterSpacing: 0,
    lineHeight: 1.48,
    effect: 'shadow',
    effectColor: '#0F172A',
    plateColor: 'rgba(10,14,20,0.58)',
    verticalOffset: 0,
    showDivider: true,
    visible: true,
  },
  textLayers: [],
  stickerLayers: [],
  imageLayers: [],
  brand: {
    enabled: false,
    cornerPos: 'bottom-left',
    name: '',
    subtitle: '',
    meta: '',
    avatarUrl: null,
    avatarOriginalUrl: null,
    avatarBgRemoved: false,
    avatarShape: 'circle',
    avatarSize: 108,
    avatarZoom: 1,
    avatarPanX: 0,
    avatarPanY: 0,
    ringColor: '#E9C46A',
    bgEnabled: true,
  },
});

type DockToolDef = {
  id: StudioToolId | 'cutout';
  label: string;
  icon: React.ComponentType<{className?: string}>;
};

const DOCK_TOOLS: DockToolDef[] = [
  {id: 'templates', label: 'Templates', icon: LayoutGrid},
  {id: 'fit', label: 'Fit', icon: Maximize2},
  {id: 'filter', label: 'Filter', icon: Palette},
  {id: 'adjust', label: 'Adjust', icon: SlidersHorizontal},
  {id: 'text', label: 'Text', icon: Type},
  {id: 'stickers', label: 'Sticker', icon: Smile},
  {id: 'image', label: 'Add', icon: ImageIcon},
  {id: 'draw', label: 'Draw', icon: Brush},
  {id: 'fx', label: 'FX', icon: Sparkles},
  {id: 'frame', label: 'Frame', icon: Frame},
  {id: 'cutout', label: 'Cutout', icon: Scissors},
  {id: 'motion', label: 'Motion', icon: Film},
  {id: 'layers', label: 'Layers', icon: Layers},
  {id: 'brand', label: 'Brand', icon: UserCircle2},
];

const getSubTabs = (
  tool: StudioToolId,
  isMuslim: boolean,
  hasSelectedImageLayer: boolean
): Array<{id: string; label: string}> => {
  switch (tool) {
    case 'templates':
      return [
        {id: 'style', label: 'Style'},
        {id: 'wish', label: 'Templates'},
      ];
    case 'fit':
      return [
        {id: 'ratio', label: 'Ratio'},
        {id: 'bg', label: 'BG Fit'},
      ];
    case 'filter':
      return [{id: 'filter', label: 'Filter'}];
    case 'adjust':
      return [{id: 'adjust', label: 'Adjust'}];
    case 'text':
      return [
        {id: 'templates', label: 'Templates'},
        {id: 'font', label: 'Font'},
        {id: 'effect', label: 'Effect'},
        {id: 'edit', label: 'Edit'},
      ];
    case 'stickers':
      return [
        {id: 'faith', label: isMuslim ? 'Islamic' : 'Shubh'},
        {id: 'ornament', label: 'Design'},
        {id: 'celebrate', label: 'Party'},
        {id: 'nature', label: 'Nature'},
      ];
    case 'image':
      return [
        {id: 'bg', label: 'BG / Add'},
        ...(hasSelectedImageLayer ? [{id: 'layer', label: 'Edit Photo'}] : []),
      ];
    case 'draw':
      return [{id: 'draw', label: 'Draw / Neon'}];
    case 'fx':
      return [
        {id: 'light', label: 'Light FX'},
        {id: 'enhance', label: 'Enhance'},
      ];
    case 'frame':
      return [{id: 'frame', label: 'Frame'}];
    case 'motion':
      return [{id: 'motion', label: 'Motion'}];
    case 'layers':
      return [{id: 'layers', label: 'Layers'}];
    case 'brand':
      return [{id: 'brand', label: 'Brand'}];
  }
};

const loadSavedDesigns = (): SavedCardDesign[] => {
  try {
    const raw = window.localStorage.getItem(SAVED_DESIGNS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

interface GreetingCardStudioProps {
  initialDraft?: GreetingCardDraft | null;
  faithMode?: FaithMode;
  onExit?: () => void;
  onSwitchToStory?: () => void;
}

export const GreetingCardStudio: React.FC<GreetingCardStudioProps> = ({
  initialDraft,
  faithMode = 'hindu',
  onExit,
  onSwitchToStory,
}) => {
  const isMuslim = faithMode === 'muslim';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bgFileRef = useRef<HTMLInputElement | null>(null);
  const layerFileRef = useRef<HTMLInputElement | null>(null);
  const avatarFileRef = useRef<HTMLInputElement | null>(null);
  const animTimeRef = useRef<number>(1.2);

  // Drag / Resize-Rotate / Freehand Draw refs
  const dragRef = useRef<{
    type: 'text' | 'sticker' | 'image';
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const transformRef = useRef<{
    type: 'text' | 'sticker' | 'image';
    id: string;
    centerX: number;
    centerY: number;
    startDist: number;
    startAngle: number;
    origScale: number; // fontSize / size / width
    origRotation: number;
  } | null>(null);
  const drawingRef = useRef<DrawStroke | null>(null);

  const initialTpl: StudioTemplateItem = isMuslim
    ? ISLAMIC_GREETING_TEMPLATES[0]
    : GREETING_TEMPLATES[0];

  const [state, setState] = useState<StudioDesignState>(() => makeInitialState(initialTpl));
  const [history, setHistory] = useState<StudioDesignState[]>([]);
  const [future, setFuture] = useState<StudioDesignState[]>([]);
  const snapshotBeforeToolRef = useRef<StudioDesignState | null>(null);

  // Mobile/Tablet starts at null (clean full canvas + main dock)
  // Desktop always displays a tool panel (default 'templates')
  const [mobileTool, setMobileTool] = useState<StudioToolId | null>(null);
  const [desktopTool, setDesktopTool] = useState<StudioToolId>('templates');
  const [subTab, setSubTab] = useState<string>('style');
  const [adjustMetric, setAdjustMetric] = useState<AdjustMetricId>('brightness');

  const [selectedLayer, setSelectedLayer] = useState<SelectedLayerRef>({type: 'main'});
  const [isPlayingAnim, setIsPlayingAnim] = useState<boolean>(true);
  const [canvasRect, setCanvasRect] = useState<{w: number; h: number}>({w: 360, h: 360});
  const [isDesktopScreen, setIsDesktopScreen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktopScreen(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Draw brush controls
  const [brushColor, setBrushColor] = useState<string>('#FF5E6C');
  const [brushSize, setBrushSize] = useState<number>(16);
  const [brushNeon, setBrushNeon] = useState<boolean>(false);
  const [brushEraser, setBrushEraser] = useState<boolean>(false);

  // Templates & filtering
  const [templateSource, setTemplateSource] = useState<CardTemplateSource>('greeting');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [visibleCount, setVisibleCount] = useState<number>(TEMPLATE_PAGE_SIZE);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(initialTpl.id);

  // Modals & sheets
  const [templateBrowserOpen, setTemplateBrowserOpen] = useState(false);
  const [textModalOpen, setTextModalOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportQuality, setExportQuality] = useState<number>(0.92);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [bgRemoverTarget, setBgRemoverTarget] = useState<{
    kind: 'bg' | 'avatar' | 'layer';
    layerId?: string;
    src: string;
    label: string;
  } | null>(null);

  const [savedDesigns, setSavedDesigns] = useState<SavedCardDesign[]>(() => loadSavedDesigns());

  // Loaded HTMLImageElement caches
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const avatarImgRef = useRef<HTMLImageElement | null>(null);
  const layerImgsRef = useRef<Record<string, HTMLImageElement>>({});
  const [imgTick, setImgTick] = useState(0);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Measure displayed canvas box for exact on-canvas selection handles
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const updateSize = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setCanvasRect({w: r.width, h: r.height});
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [state.aspect]);

  // Available backgrounds filtered by faithMode
  const availableBackgrounds = useMemo<CardBackgroundOption[]>(() => {
    if (isMuslim) {
      const neutral = CARD_BACKGROUNDS.filter((b) => !HINDU_ONLY_BG_IDS.has(b.id));
      return [...ISLAMIC_CARD_BACKGROUNDS, ...neutral];
    }
    return CARD_BACKGROUNDS;
  }, [isMuslim]);

  const activeBgMeta = useMemo<CardBackgroundOption>(() => {
    return (
      availableBackgrounds.find((b) => b.id === state.bgId) ??
      CARD_BACKGROUNDS.find((b) => b.id === state.bgId) ??
      availableBackgrounds[0]
    );
  }, [availableBackgrounds, state.bgId]);

  // Update state helper with optional history stack push
  const updateState = useCallback(
    (updater: (prev: StudioDesignState) => StudioDesignState, pushHistory = true) => {
      setState((prev) => {
        const next = updater(prev);
        if (pushHistory) {
          setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
          setFuture([]);
        }
        return next;
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setState((cur) => {
        setFuture((f) => [cur, ...f.slice(0, MAX_HISTORY - 1)]);
        return previous;
      });
      return h.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setState((cur) => {
        setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), cur]);
        return next;
      });
      return f.slice(1);
    });
  }, []);

  // Load initialDraft from Gita / Quran / Hadith / Shayari / Jokes reader buttons
  useEffect(() => {
    if (!initialDraft) return;
    const targetBg =
      initialDraft.bgId && (!isMuslim || !HINDU_ONLY_BG_IDS.has(initialDraft.bgId))
        ? initialDraft.bgId
        : getSuggestedBgId(initialDraft.source, initialDraft.footerTag ?? '', isMuslim);
    setState((prev) => ({
      ...prev,
      bgId: targetBg,
      customPhotoUrl: null,
      customPhotoOriginalUrl: null,
      mainText: {
        ...prev.mainText,
        tag: initialDraft.footerTag || (isMuslim ? 'इस्लामिक पैग़ाम' : 'शुभकामना संदेश'),
        title: initialDraft.title,
        message: initialDraft.message,
      },
    }));
    setSelectedLayer({type: 'main'});
    setTemplateSource(initialDraft.source);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDraft?.id]);

  // Faith mode switch sync
  useEffect(() => {
    setTemplateSource((cur) => {
      if (isMuslim && cur === 'gita') return 'islamic';
      if (!isMuslim && cur === 'islamic') return 'gita';
      return cur;
    });
    setSelectedCategory('all');
    setState((prev) => {
      if (isMuslim && HINDU_ONLY_BG_IDS.has(prev.bgId)) {
        const fb = ISLAMIC_GREETING_TEMPLATES[0];
        return {
          ...prev,
          bgId: fb.bgId,
          mainText: {
            ...prev.mainText,
            title: fb.titleHi,
            message: fb.messageHi,
            tag: fb.footerTag,
          },
        };
      }
      if (!isMuslim && ISLAMIC_BG_IDS.has(prev.bgId)) {
        const fb = GREETING_TEMPLATES[0];
        return {
          ...prev,
          bgId: fb.bgId,
          mainText: {
            ...prev.mainText,
            title: fb.titleHi,
            message: fb.messageHi,
            tag: fb.footerTag,
          },
        };
      }
      return prev;
    });
  }, [isMuslim]);

  // Template catalog builder
  const sourceTemplates = useMemo<StudioTemplateItem[]>(() => {
    if (templateSource === 'greeting') {
      return isMuslim ? ISLAMIC_GREETING_TEMPLATES : GREETING_TEMPLATES;
    }
    if (templateSource === 'gita') {
      return GITA_SHLOKAS.map((sh, i) => ({
        id: `gita-${sh.id}`,
        index: i + 1,
        category: `अध्याय ${sh.chapter}`,
        titleHi: `श्रीमद्भगवद्गीता · ${sh.chapter}.${sh.verse}`,
        messageHi: sh.bhavarth || sh.sutra || sh.sanskrit,
        footerTag: `गीता · अध्याय ${sh.chapter}, श्लोक ${sh.verse}`,
        bgId: GITA_BG_CYCLE[(Math.max(1, sh.chapter) - 1) % GITA_BG_CYCLE.length],
        textColor: '#FFF3D4',
      }));
    }
    if (templateSource === 'islamic') {
      const quranItems: StudioTemplateItem[] = QURAN_SURAHS.map((su, i) => ({
        id: `quran-${su.surahNumber}`,
        index: i + 1,
        category: 'क़ुरआन मजीद',
        titleHi: `${su.titleHi} (${su.titleEn})`,
        messageHi: su.verses[0]?.meaningHi || su.virtueHi,
        footerTag: `सूरह ${su.surahNumber} · ${su.totalAyahs} आयतें`,
        bgId: 'img-quran-banner',
        textColor: '#FEF3C7',
        kind: 'quran',
      }));
      const hadithItems: StudioTemplateItem[] = HADITH_COLLECTION.map((h, i) => ({
        id: `hadith-${h.id}`,
        index: quranItems.length + i + 1,
        category: `हदीस · ${h.category}`,
        titleHi: h.titleHi,
        messageHi: h.translationHi,
        footerTag: h.source,
        bgId: 'img-hadith-art',
        textColor: '#ECFDF5',
        kind: 'hadith',
      }));
      return [...quranItems, ...hadithItems];
    }
    if (templateSource === 'shayari') {
      return INITIAL_SHAYARI.map((sh, i) => ({
        id: `shayari-${sh.id}`,
        index: i + 1,
        category: sh.category,
        titleHi: sh.category,
        messageHi: sh.text,
        footerTag: sh.author || sh.category,
        bgId: getSuggestedBgId('shayari', sh.category, isMuslim),
        textColor: '#FFF7ED',
      }));
    }
    return INITIAL_JOKES.map((jk, i) => ({
      id: `joke-${jk.id}`,
      index: i + 1,
      category: jk.category,
      titleHi: jk.category,
      messageHi: jk.text,
      footerTag: `चुटकुला · ${jk.category}`,
      bgId: getSuggestedBgId('jokes', jk.category, isMuslim),
      textColor: '#FEF08A',
    }));
  }, [templateSource, isMuslim]);

  const categoryOptions = useMemo(() => {
    if (templateSource === 'greeting') {
      const list = isMuslim ? ISLAMIC_GREETING_CATEGORIES : GREETING_CATEGORIES;
      return [{id: 'all', label: 'सभी'}, ...list.map((c) => ({id: c.id, label: c.labelHi}))];
    }
    if (templateSource === 'gita') {
      return [
        {id: 'all', label: 'सभी'},
        ...GITA_CHAPTERS.map((ch) => ({id: `अध्याय ${ch.chapter}`, label: `अ. ${ch.chapter}`})),
      ];
    }
    if (templateSource === 'islamic') {
      return [
        {id: 'all', label: 'सभी'},
        {id: 'क़ुरआन मजीद', label: 'क़ुरआन'},
        ...HADITH_CATEGORIES.filter((c) => c !== 'सभी').map((c) => ({
          id: `हदीस · ${c}`,
          label: c,
        })),
      ];
    }
    if (templateSource === 'shayari') {
      return [
        {id: 'all', label: 'सभी'},
        ...SHAYARI_CATEGORIES.filter((c) => c !== 'All').map((c) => ({id: c, label: c})),
      ];
    }
    return [
      {id: 'all', label: 'सभी'},
      ...JOKE_CATEGORIES.filter((c) => c !== 'All').map((c) => ({id: c, label: c})),
    ];
  }, [templateSource, isMuslim]);

  const filteredTemplates = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return sourceTemplates.filter((t) => {
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        t.titleHi.toLowerCase().includes(q) ||
        t.messageHi.toLowerCase().includes(q) ||
        t.footerTag.toLowerCase().includes(q)
      );
    });
  }, [sourceTemplates, selectedCategory, deferredSearch]);

  const visibleTemplates = useMemo(
    () => filteredTemplates.slice(0, visibleCount),
    [filteredTemplates, visibleCount]
  );

  // Load images asynchronously when URLs change
  useEffect(() => {
    const url = state.customPhotoUrl ?? (activeBgMeta.type === 'image' ? activeBgMeta.imageUrl : null);
    if (!url) {
      bgImgRef.current = null;
      setImgTick((n) => n + 1);
      return;
    }
    let cancelled = false;
    loadHtmlImage(url)
      .then((img) => {
        if (!cancelled) {
          bgImgRef.current = img;
          setImgTick((n) => n + 1);
        }
      })
      .catch(() => {
        if (!cancelled) {
          bgImgRef.current = null;
          setImgTick((n) => n + 1);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [state.customPhotoUrl, activeBgMeta.type, activeBgMeta.imageUrl]);

  useEffect(() => {
    const url = state.brand.avatarUrl;
    if (!url) {
      avatarImgRef.current = null;
      setImgTick((n) => n + 1);
      return;
    }
    let cancelled = false;
    loadHtmlImage(url)
      .then((img) => {
        if (!cancelled) {
          avatarImgRef.current = img;
          setImgTick((n) => n + 1);
        }
      })
      .catch(() => {
        if (!cancelled) avatarImgRef.current = null;
      });
    return () => {
      cancelled = true;
    };
  }, [state.brand.avatarUrl]);

  useEffect(() => {
    const aliveIds = new Set(state.imageLayers.map((l) => l.id));
    Object.keys(layerImgsRef.current).forEach((k) => {
      if (!aliveIds.has(k)) delete layerImgsRef.current[k];
    });
    let cancelled = false;
    state.imageLayers.forEach((l) => {
      const existing = layerImgsRef.current[l.id];
      if (existing && existing.src === l.src) return;
      loadHtmlImage(l.src)
        .then((img) => {
          if (!cancelled) {
            layerImgsRef.current[l.id] = img;
            setImgTick((n) => n + 1);
          }
        })
        .catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [state.imageLayers]);

  // Preload fonts then repaint once ready
  useEffect(() => {
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(() => setImgTick((n) => n + 1));
    }
  }, []);

  // Live Canvas render loop (runs rAF only when animation is active & playing)
  const renderOnce = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      renderStudioCardToCanvas(canvas, state, {
        bgImg: bgImgRef.current,
        bgMeta: activeBgMeta,
        avatarImg: avatarImgRef.current,
        imageLayerImgs: layerImgsRef.current,
        timeSec,
        isMuslim,
      });
    },
    [state, activeBgMeta, isMuslim]
  );

  useEffect(() => {
    renderOnce(animTimeRef.current);
  }, [renderOnce, imgTick]);

  useEffect(() => {
    if (state.animation === 'none' || !isPlayingAnim || isRecordingVideo) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      animTimeRef.current += dt * state.animationSpeed;
      renderOnce(animTimeRef.current);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.animation, state.animationSpeed, isPlayingAnim, isRecordingVideo, renderOnce]);

  // Tool opening helpers (mobile vs desktop)
  const openTool = (id: StudioToolId | 'cutout') => {
    if (id === 'cutout') {
      if (selectedLayer?.type === 'image') {
        const im = state.imageLayers.find((x) => x.id === selectedLayer.id);
        if (im) {
          setBgRemoverTarget({
            kind: 'layer',
            layerId: im.id,
            src: im.originalSrc ?? im.src,
            label: 'फ़ोटो का बैकग्राउंड हटाएँ',
          });
          return;
        }
      }
      if (state.customPhotoUrl) {
        setBgRemoverTarget({
          kind: 'bg',
          src: state.customPhotoOriginalUrl ?? state.customPhotoUrl,
          label: 'बैकग्राउंड रिमूवर',
        });
        return;
      }
      if (state.brand.avatarUrl) {
        setBgRemoverTarget({
          kind: 'avatar',
          src: state.brand.avatarOriginalUrl ?? state.brand.avatarUrl,
          label: 'प्रोफ़ाइल फ़ोटो कटआउट',
        });
        return;
      }
      showToast('पहले अपनी फ़ोटो जोड़ें, फिर Cutout चलाएँ!');
      setMobileTool('image');
      setDesktopTool('image');
      setSubTab('bg');
      return;
    }

    snapshotBeforeToolRef.current = state;
    setMobileTool(id);
    setDesktopTool(id);
    const tabs = getSubTabs(id, isMuslim, selectedLayer?.type === 'image');
    setSubTab(tabs[0]?.id ?? 'default');
  };

  const confirmMobileTool = () => {
    if (snapshotBeforeToolRef.current && snapshotBeforeToolRef.current !== state) {
      setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), snapshotBeforeToolRef.current!]);
      setFuture([]);
    }
    snapshotBeforeToolRef.current = null;
    setMobileTool(null);
  };

  const cancelMobileTool = () => {
    if (snapshotBeforeToolRef.current) {
      setState(snapshotBeforeToolRef.current);
    }
    snapshotBeforeToolRef.current = null;
    setMobileTool(null);
  };

  // Keep subTab valid when tool or layer changes
  const activeToolForPanel: StudioToolId = mobileTool ?? desktopTool;
  const activeSubTabs = useMemo(
    () => getSubTabs(activeToolForPanel, isMuslim, selectedLayer?.type === 'image'),
    [activeToolForPanel, isMuslim, selectedLayer?.type]
  );

  useEffect(() => {
    if (!activeSubTabs.some((t) => t.id === subTab)) {
      setSubTab(activeSubTabs[0]?.id ?? 'default');
    }
  }, [activeSubTabs, subTab]);

  // Actions
  const handleApplyTemplate = (tpl: StudioTemplateItem) => {
    setSelectedTemplateId(tpl.id);
    updateState((prev) => ({
      ...prev,
      bgId: tpl.bgId && (!isMuslim || !HINDU_ONLY_BG_IDS.has(tpl.bgId)) ? tpl.bgId : prev.bgId,
      customPhotoUrl: null,
      customPhotoOriginalUrl: null,
      mainText: {
        ...prev.mainText,
        tag: tpl.footerTag,
        title: tpl.titleHi,
        message: tpl.messageHi,
        titleColor: tpl.textColor || prev.mainText.titleColor,
        visible: true,
      },
    }));
    setTemplateBrowserOpen(false);
    showToast('टेम्पलेट लग गया');
  };

  const handleShuffleDesign = () => {
    if (filteredTemplates.length === 0) return;
    const randTpl = filteredTemplates[Math.floor(Math.random() * filteredTemplates.length)];
    const randBg = availableBackgrounds[Math.floor(Math.random() * availableBackgrounds.length)];
    updateState((prev) => ({
      ...prev,
      bgId: randBg.id,
      customPhotoUrl: null,
      customPhotoOriginalUrl: null,
      mainText: {
        ...prev.mainText,
        tag: randTpl.footerTag,
        title: randTpl.titleHi,
        message: randTpl.messageHi,
      },
    }));
    setSelectedTemplateId(randTpl.id);
    showToast('नया डिज़ाइन तैयार!');
  };

  const handleUploadBg = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1400, 0.86);
      updateState((p) => ({
        ...p,
        customPhotoUrl: dataUrl,
        customPhotoOriginalUrl: dataUrl,
        bgRemovedMode: false,
      }));
      showToast('बैकग्राउंड फ़ोटो लग गई');
    } catch {
      showToast('फ़ोटो लोड नहीं हो सकी');
    }
  };

  const handleUploadImageLayer = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 960, 0.88);
      const id = `img-${Date.now()}`;
      const newLayer: ImageLayer = {
        id,
        name: file.name.slice(0, 18) || 'Photo',
        src: dataUrl,
        originalSrc: dataUrl,
        x: 0.5,
        y: 0.36,
        width: 0.42,
        rotation: 0,
        opacity: 1,
        mask: 'rounded',
        borderWidth: 4,
        borderColor: '#FFFFFF',
        shadow: true,
        flipX: false,
        flipY: false,
        bgRemoved: false,
        visible: true,
      };
      updateState((p) => ({...p, imageLayers: [...p.imageLayers, newLayer]}));
      setSelectedLayer({type: 'image', id});
      showToast('फ़ोटो लेयर जुड़ गई — Cutout से BG हटाएँ!');
    } catch {
      showToast('फ़ोटो लोड नहीं हो सकी');
    }
  };

  const handleUploadAvatar = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 520, 0.88);
      updateState((p) => ({
        ...p,
        brand: {
          ...p.brand,
          enabled: true,
          avatarUrl: dataUrl,
          avatarOriginalUrl: dataUrl,
          avatarBgRemoved: false,
        },
      }));
      showToast('प्रोफ़ाइल फ़ोटो जुड़ गई');
    } catch {
      showToast('फ़ोटो लोड नहीं हो सकी');
    }
  };

  const handleAddTextLayer = (preset?: TextTemplatePreset) => {
    const id = `txt-${Date.now()}`;
    const layer: TextLayer = {
      id,
      text: preset ? preset.sampleText : isMuslim ? 'दुआओं में याद' : 'शुभ संदेश',
      x: 0.5,
      y: 0.25 + (state.textLayers.length % 3) * 0.08,
      fontId: preset?.fontId ?? 'rozha',
      fontSize: preset?.fontSize ?? 64,
      color: preset?.color ?? '#FFFFFF',
      align: 'center',
      bold: false,
      italic: false,
      letterSpacing: preset?.letterSpacing ?? 0,
      lineHeight: 1.25,
      rotation: 0,
      opacity: 1,
      effect: preset?.effect ?? 'shadow',
      effectColor: preset?.effectColor ?? '#0F172A',
      plateColor: preset?.plateColor ?? 'rgba(15,23,42,0.72)',
      maxWidth: 0.82,
      visible: true,
    };
    updateState((p) => ({...p, textLayers: [...p.textLayers, layer]}));
    setSelectedLayer({type: 'text', id});
  };

  const handleAddSticker = (item: StickerCatalogItem) => {
    const id = `stk-${Date.now()}`;
    const layer: StickerLayer = {
      id,
      kind: item.kind,
      value: item.value,
      label: item.label,
      x: 0.5,
      y: 0.22 + (state.stickerLayers.length % 4) * 0.05,
      size: 132,
      rotation: 0,
      opacity: 1,
      color: item.defaultColor,
      flipX: false,
      shadow: true,
      visible: true,
    };
    updateState((p) => ({...p, stickerLayers: [...p.stickerLayers, layer]}));
    setSelectedLayer({type: 'sticker', id});
  };

  const handleDuplicateLayer = (ref: SelectedLayerRef) => {
    if (!ref || ref.type === 'main') return;
    if (ref.type === 'text') {
      const src = state.textLayers.find((x) => x.id === ref.id);
      if (!src) return;
      const id = `txt-${Date.now()}`;
      updateState((p) => ({
        ...p,
        textLayers: [...p.textLayers, {...src, id, x: Math.min(0.88, src.x + 0.05), y: Math.min(0.88, src.y + 0.05)}],
      }));
      setSelectedLayer({type: 'text', id});
    } else if (ref.type === 'sticker') {
      const src = state.stickerLayers.find((x) => x.id === ref.id);
      if (!src) return;
      const id = `stk-${Date.now()}`;
      updateState((p) => ({
        ...p,
        stickerLayers: [...p.stickerLayers, {...src, id, x: Math.min(0.88, src.x + 0.05), y: Math.min(0.88, src.y + 0.05)}],
      }));
      setSelectedLayer({type: 'sticker', id});
    } else if (ref.type === 'image') {
      const src = state.imageLayers.find((x) => x.id === ref.id);
      if (!src) return;
      const id = `img-${Date.now()}`;
      updateState((p) => ({
        ...p,
        imageLayers: [...p.imageLayers, {...src, id, x: Math.min(0.88, src.x + 0.05), y: Math.min(0.88, src.y + 0.05)}],
      }));
      setSelectedLayer({type: 'image', id});
    }
  };

  const handleDeleteLayer = (ref: SelectedLayerRef) => {
    if (!ref || ref.type === 'main') return;
    updateState((p) => ({
      ...p,
      textLayers: ref.type === 'text' ? p.textLayers.filter((x) => x.id !== ref.id) : p.textLayers,
      stickerLayers: ref.type === 'sticker' ? p.stickerLayers.filter((x) => x.id !== ref.id) : p.stickerLayers,
      imageLayers: ref.type === 'image' ? p.imageLayers.filter((x) => x.id !== ref.id) : p.imageLayers,
    }));
    setSelectedLayer({type: 'main'});
  };

  // === Canvas Pointer Handlers (Freehand Draw + Layer Select & Drag) ===
  const isDrawMode = isDesktopScreen ? desktopTool === 'draw' : mobileTool === 'draw';

  const getNormPoint = (clientX: number, clientY: number) => {
    const el = canvasRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width))),
      y: Math.max(0, Math.min(1, (clientY - r.top) / Math.max(1, r.height))),
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getNormPoint(e.clientX, e.clientY);
    if (!pt) return;

    // Freehand drawing mode
    if (isDrawMode) {
      e.currentTarget.setPointerCapture(e.pointerId);
      const stroke: DrawStroke = {
        id: `dr-${Date.now()}`,
        points: [pt],
        color: brushColor,
        size: brushSize,
        opacity: 1,
        neon: brushNeon,
        eraser: brushEraser,
      };
      drawingRef.current = stroke;
      updateState((p) => ({...p, drawStrokes: [...p.drawStrokes, stroke]}), false);
      return;
    }

    // Hit-test layers top-to-bottom (image -> sticker -> text)
    for (let i = state.imageLayers.length - 1; i >= 0; i--) {
      const im = state.imageLayers[i];
      if (!im.visible) continue;
      if (Math.abs(pt.x - im.x) <= im.width * 0.55 && Math.abs(pt.y - im.y) <= im.width * 0.55) {
        setSelectedLayer({type: 'image', id: im.id});
        dragRef.current = {type: 'image', id: im.id, startX: e.clientX, startY: e.clientY, origX: im.x, origY: im.y};
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
    for (let i = state.stickerLayers.length - 1; i >= 0; i--) {
      const s = state.stickerLayers[i];
      if (!s.visible) continue;
      const rad = Math.max(0.08, s.size / 1400);
      if (Math.hypot(pt.x - s.x, pt.y - s.y) <= rad * 1.35) {
        setSelectedLayer({type: 'sticker', id: s.id});
        dragRef.current = {type: 'sticker', id: s.id, startX: e.clientX, startY: e.clientY, origX: s.x, origY: s.y};
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
    for (let i = state.textLayers.length - 1; i >= 0; i--) {
      const t = state.textLayers[i];
      if (!t.visible) continue;
      if (Math.abs(pt.x - t.x) <= 0.34 && Math.abs(pt.y - t.y) <= 0.11) {
        setSelectedLayer({type: 'text', id: t.id});
        dragRef.current = {type: 'text', id: t.id, startX: e.clientX, startY: e.clientY, origX: t.x, origY: t.y};
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
    setSelectedLayer({type: 'main'});
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Draw mode stroke append
    if (drawingRef.current) {
      const pt = getNormPoint(e.clientX, e.clientY);
      if (!pt) return;
      const strokeId = drawingRef.current.id;
      drawingRef.current.points.push(pt);
      setState((p) => ({
        ...p,
        drawStrokes: p.drawStrokes.map((st) =>
          st.id === strokeId ? {...st, points: [...drawingRef.current!.points]} : st
        ),
      }));
      return;
    }

    // Drag layer
    const d = dragRef.current;
    if (!d) return;
    const dx = (e.clientX - d.startX) / Math.max(1, canvasRect.w);
    const dy = (e.clientY - d.startY) / Math.max(1, canvasRect.h);
    const nx = Math.max(0.06, Math.min(0.94, d.origX + dx));
    const ny = Math.max(0.06, Math.min(0.94, d.origY + dy));

    if (d.type === 'text') {
      updateState((p) => ({
        ...p,
        textLayers: p.textLayers.map((t) => (t.id === d.id ? {...t, x: nx, y: ny} : t)),
      }), false);
    } else if (d.type === 'sticker') {
      updateState((p) => ({
        ...p,
        stickerLayers: p.stickerLayers.map((s) => (s.id === d.id ? {...s, x: nx, y: ny} : s)),
      }), false);
    } else if (d.type === 'image') {
      updateState((p) => ({
        ...p,
        imageLayers: p.imageLayers.map((im) => (im.id === d.id ? {...im, x: nx, y: ny} : im)),
      }), false);
    }
  };

  const handleCanvasPointerUp = () => {
    if (drawingRef.current) {
      setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), state]);
      setFuture([]);
      drawingRef.current = null;
    }
    dragRef.current = null;
  };

  // === On-canvas Selection Box Overlay Geometry (Screenshot 5) ===
  const selectionBox = useMemo(() => {
    if (!selectedLayer || selectedLayer.type === 'main' || isDrawMode || isRecordingVideo) {
      return null;
    }
    const aspectRatio = STUDIO_ASPECTS[state.aspect].h / STUDIO_ASPECTS[state.aspect].w;
    if (selectedLayer.type === 'sticker') {
      const s = state.stickerLayers.find((x) => x.id === selectedLayer.id);
      if (!s || !s.visible) return null;
      const pctW = Math.max(14, (s.size / STUDIO_ASPECTS[state.aspect].w) * 120);
      const pctH = pctW / aspectRatio;
      return {
        kind: 'sticker' as const,
        id: s.id,
        left: s.x * 100,
        top: s.y * 100,
        widthPct: Math.min(82, pctW),
        heightPct: Math.min(82, pctH),
        rotation: s.rotation,
        scale: s.size,
      };
    }
    if (selectedLayer.type === 'image') {
      const im = state.imageLayers.find((x) => x.id === selectedLayer.id);
      if (!im || !im.visible) return null;
      const pctW = Math.max(18, im.width * 100);
      const pctH = Math.min(88, pctW / aspectRatio);
      return {
        kind: 'image' as const,
        id: im.id,
        left: im.x * 100,
        top: im.y * 100,
        widthPct: pctW,
        heightPct: pctH,
        rotation: im.rotation,
        scale: im.width,
      };
    }
    const t = state.textLayers.find((x) => x.id === selectedLayer.id);
    if (!t || !t.visible) return null;
    const estW = Math.min(88, Math.max(28, t.text.length * (t.fontSize / 26) + 12));
    const lines = Math.max(1, t.text.split('\n').length);
    const estH = Math.min(60, Math.max(10, (lines * t.fontSize * t.lineHeight * 135) / STUDIO_ASPECTS[state.aspect].h));
    return {
      kind: 'text' as const,
      id: t.id,
      left: t.x * 100,
      top: t.y * 100,
      widthPct: estW,
      heightPct: estH,
      rotation: t.rotation,
      scale: t.fontSize,
    };
  }, [selectedLayer, state.aspect, state.stickerLayers, state.imageLayers, state.textLayers, isDrawMode, isRecordingVideo]);

  const handleBoxMoveDown = (e: React.PointerEvent) => {
    if (!selectionBox) return;
    e.stopPropagation();
    const orig =
      selectionBox.kind === 'text'
        ? state.textLayers.find((x) => x.id === selectionBox.id)
        : selectionBox.kind === 'sticker'
          ? state.stickerLayers.find((x) => x.id === selectionBox.id)
          : state.imageLayers.find((x) => x.id === selectionBox.id);
    if (!orig) return;
    dragRef.current = {
      type: selectionBox.kind,
      id: selectionBox.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: orig.x,
      origY: orig.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleBoxMove = (e: React.PointerEvent) => {
    if (transformRef.current) {
      const tr = transformRef.current;
      const dist = Math.max(16, Math.hypot(e.clientX - tr.centerX, e.clientY - tr.centerY));
      const ratio = dist / Math.max(16, tr.startDist);
      const angleDeg = (Math.atan2(e.clientY - tr.centerY, e.clientX - tr.centerX) * 180) / Math.PI;
      const newRot = Math.round(tr.origRotation + (angleDeg - tr.startAngle));

      if (tr.type === 'text') {
        const nextSize = Math.max(22, Math.min(160, Math.round(tr.origScale * ratio)));
        updateState((p) => ({
          ...p,
          textLayers: p.textLayers.map((t) =>
            t.id === tr.id ? {...t, fontSize: nextSize, rotation: newRot} : t
          ),
        }), false);
      } else if (tr.type === 'sticker') {
        const nextSize = Math.max(40, Math.min(380, Math.round(tr.origScale * ratio)));
        updateState((p) => ({
          ...p,
          stickerLayers: p.stickerLayers.map((s) =>
            s.id === tr.id ? {...s, size: nextSize, rotation: newRot} : s
          ),
        }), false);
      } else if (tr.type === 'image') {
        const nextW = Math.max(0.14, Math.min(1.0, Number((tr.origScale * ratio).toFixed(2))));
        updateState((p) => ({
          ...p,
          imageLayers: p.imageLayers.map((im) =>
            im.id === tr.id ? {...im, width: nextW, rotation: newRot} : im
          ),
        }), false);
      }
      return;
    }

    if (dragRef.current) {
      const d = dragRef.current;
      const dx = (e.clientX - d.startX) / Math.max(1, canvasRect.w);
      const dy = (e.clientY - d.startY) / Math.max(1, canvasRect.h);
      const nx = Math.max(0.06, Math.min(0.94, d.origX + dx));
      const ny = Math.max(0.06, Math.min(0.94, d.origY + dy));
      if (d.type === 'text') {
        updateState((p) => ({
          ...p,
          textLayers: p.textLayers.map((t) => (t.id === d.id ? {...t, x: nx, y: ny} : t)),
        }), false);
      } else if (d.type === 'sticker') {
        updateState((p) => ({
          ...p,
          stickerLayers: p.stickerLayers.map((s) => (s.id === d.id ? {...s, x: nx, y: ny} : s)),
        }), false);
      } else {
        updateState((p) => ({
          ...p,
          imageLayers: p.imageLayers.map((im) => (im.id === d.id ? {...im, x: nx, y: ny} : im)),
        }), false);
      }
    }
  };

  const handleBoxPointerUp = () => {
    dragRef.current = null;
    transformRef.current = null;
  };

  const handleResizeRotateDown = (e: React.PointerEvent) => {
    if (!selectionBox || !canvasRef.current) return;
    e.stopPropagation();
    const r = canvasRef.current.getBoundingClientRect();
    const cx = r.left + (selectionBox.left / 100) * r.width;
    const cy = r.top + (selectionBox.top / 100) * r.height;
    transformRef.current = {
      type: selectionBox.kind,
      id: selectionBox.id,
      centerX: cx,
      centerY: cy,
      startDist: Math.max(16, Math.hypot(e.clientX - cx, e.clientY - cy)),
      startAngle: (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI,
      origScale: selectionBox.scale,
      origRotation: selectionBox.rotation,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  // === Export / Save / Video / Share ===
  const getCanvasBlob = (fmt: ExportFormat, quality: number): Promise<Blob> =>
    new Promise((resolve, reject) => {
      renderOnce(animTimeRef.current);
      const canvas = canvasRef.current;
      if (!canvas) {
        reject(new Error('Canvas unavailable'));
        return;
      }
      const mime = fmt === 'jpeg' ? 'image/jpeg' : fmt === 'webp' ? 'image/webp' : 'image/png';
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Export failed'))),
        mime,
        fmt === 'png' ? undefined : quality
      );
    });

  const handleDownloadImage = async () => {
    setBusyAction('download');
    try {
      const blob = await getCanvasBlob(exportFormat, exportQuality);
      const filename = `lanternleaf-card-${Date.now()}.${exportFormat === 'jpeg' ? 'jpg' : exportFormat}`;
      if (isNativePlatform()) {
        await saveAndShareBlobNative(blob, filename, state.mainText.title);
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      showToast('कार्ड सेव हो गया!');
    } catch {
      showToast('सेव करने में दिक्कत आई');
    } finally {
      setBusyAction(null);
    }
  };

  const handleShareCard = async () => {
    setBusyAction('share');
    try {
      const blob = await getCanvasBlob('png', 0.94);
      const filename = `lanternleaf-card-${Date.now()}.png`;
      if (isNativePlatform()) {
        await saveAndShareBlobNative(blob, filename, `${state.mainText.title}\n${state.mainText.message}`);
        showToast('शेयर खुल गया!');
        return;
      }
      const file = new File([blob], filename, {type: 'image/png'});
      if (navigator.canShare && navigator.canShare({files: [file]})) {
        await navigator.share({
          files: [file],
          title: state.mainText.title,
          text: state.mainText.message,
        });
      } else {
        await shareTextNative(state.mainText.title, `${state.mainText.title}\n\n${state.mainText.message}`);
        showToast('संदेश शेयर / कॉपी हो गया');
      }
    } catch {
      showToast('शेयर रद्द हुआ');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!supportsCanvasVideoExport()) {
      showToast('इस ब्राउज़र में वीडियो एक्सपोर्ट उपलब्ध नहीं है');
      return;
    }
    setIsRecordingVideo(true);
    setVideoProgress(0);
    try {
      const {blob, ext} = await recordAnimatedCardVideo(
        canvas,
        (t) => renderOnce(t * state.animationSpeed),
        4,
        30,
        (pct) => setVideoProgress(pct)
      );
      const filename = `lanternleaf-reel-${Date.now()}.${ext}`;
      if (isNativePlatform()) {
        await saveAndShareBlobNative(blob, filename, state.mainText.title);
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      }
      showToast('4-सेकंड एनिमेटेड वीडियो तैयार!');
    } catch {
      showToast('वीडियो नहीं बन सका');
    } finally {
      setIsRecordingVideo(false);
      setVideoProgress(0);
    }
  };

  const handleSaveDraft = () => {
    try {
      renderOnce(animTimeRef.current);
      const c = canvasRef.current;
      let thumb = '';
      if (c) {
        const tc = document.createElement('canvas');
        tc.width = 220;
        tc.height = 220;
        const tctx = tc.getContext('2d');
        if (tctx) {
          tctx.drawImage(c, 0, 0, 220, 220);
          thumb = tc.toDataURL('image/jpeg', 0.65);
        }
      }
      const item: SavedCardDesign = {
        id: `draft-${Date.now()}`,
        name: state.mainText.title.slice(0, 28) || 'मेरा कार्ड',
        savedAt: new Date().toLocaleDateString('hi-IN'),
        faithMode,
        thumbnail: thumb,
        state,
      };
      const next = [item, ...savedDesigns].slice(0, 12);
      setSavedDesigns(next);
      window.localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(next));
      showToast('ड्राफ्ट सेव हो गया!');
    } catch {
      showToast('स्टोरेज भर गया है, पुराने ड्राफ्ट हटाएँ');
    }
  };

  const handleDeleteDraft = (id: string) => {
    const next = savedDesigns.filter((x) => x.id !== id);
    setSavedDesigns(next);
    try {
      window.localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleCopyText = async () => {
    const txt = `${state.mainText.title}\n\n${state.mainText.message}\n— ${state.mainText.tag}`;
    try {
      await navigator.clipboard.writeText(txt);
      showToast('संदेश कॉपी हो गया!');
    } catch {
      showToast('कॉपी नहीं हो सका');
    }
  };

  const activeTextLayer =
    selectedLayer?.type === 'text'
      ? state.textLayers.find((x) => x.id === selectedLayer.id)
      : undefined;

  const sharedPanelProps = {
    activeTool: activeToolForPanel,
    subTab,
    faithMode,
    state,
    updateState,
    selectedLayer,
    setSelectedLayer,
    availableBackgrounds,
    templateSource,
    setTemplateSource,
    visibleTemplates,
    selectedTemplateId,
    onApplyTemplate: handleApplyTemplate,
    onOpenTemplateBrowser: () => setTemplateBrowserOpen(true),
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
    onUndoStroke: () =>
      updateState((p) => ({...p, drawStrokes: p.drawStrokes.slice(0, -1)})),
    onClearStrokes: () => updateState((p) => ({...p, drawStrokes: []})),
    onUploadBg: () => bgFileRef.current?.click(),
    onUploadImageLayer: () => layerFileRef.current?.click(),
    onUploadAvatar: () => avatarFileRef.current?.click(),
    onOpenBgRemover: (t: {kind: 'bg' | 'avatar' | 'layer'; layerId?: string; src: string; label: string}) =>
      setBgRemoverTarget(t),
    onAddTextLayer: handleAddTextLayer,
    onAddSticker: handleAddSticker,
    onDuplicateLayer: handleDuplicateLayer,
    onDeleteLayer: handleDeleteLayer,
    onPlayAnimation: () => setIsPlayingAnim(true),
    onOpenTextModal: () => setTextModalOpen(true),
  };

  const aspectInfo = STUDIO_ASPECTS[state.aspect];

  return (
    <div className="fixed inset-0 z-[90] flex flex-col overflow-hidden bg-[#0D0D10] text-white select-none">
      {/* Hidden native file inputs */}
      <input
        ref={bgFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUploadBg(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={layerFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUploadImageLayer(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={avatarFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUploadAvatar(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* === COMPACT FLOATING TOP BAR (Matching Screenshot 1 & 3) === */}
      <header className="pt-safe flex h-[54px] shrink-0 items-center justify-between gap-2 border-b border-white/8 bg-[#0D0D10] px-2.5 sm:px-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (mobileTool) {
                cancelMobileTool();
              } else if (onExit) {
                onExit();
              }
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white active:scale-95 hover:bg-white/15 cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-white/90 disabled:opacity-30 hover:bg-white/15 cursor-pointer"
            aria-label="Undo"
            title="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-white/90 disabled:opacity-30 hover:bg-white/15 cursor-pointer"
            aria-label="Redo"
            title="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleShuffleDesign}
            className="hidden h-9 w-9 items-center justify-center rounded-full bg-white/8 text-white/90 hover:bg-white/15 sm:flex cursor-pointer"
            aria-label="Shuffle"
            title="नया डिज़ाइन"
          >
            <Shuffle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDraftsOpen(true)}
            className="flex h-9 items-center gap-1 rounded-full bg-white/8 px-2.5 text-xs font-semibold text-white/90 hover:bg-white/15 cursor-pointer"
            title="Saved Drafts"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">ड्राफ्ट</span>
            {savedDesigns.length > 0 && (
              <span className="rounded-full bg-[#FF5E6C] px-1.5 text-[10px] font-bold text-white">
                {savedDesigns.length}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onSwitchToStory && (
            <button
              type="button"
              onClick={onSwitchToStory}
              className="hidden h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white/85 hover:bg-white/10 sm:inline-flex cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>कहानी लिखें</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-black shadow-sm transition-transform active:scale-95 hover:bg-neutral-100 cursor-pointer"
          >
            <span>Save</span>
          </button>
        </div>
      </header>

      {/* === MAIN WORKSPACE: Zero-scroll on Mobile, Tablet & PC === */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Left Slim Vertical Rail (lg+) */}
        <aside className="hidden w-[78px] shrink-0 flex-col items-center gap-1 overflow-y-auto border-r border-white/10 bg-[#111115] py-2.5 no-scrollbar lg:flex">
          {DOCK_TOOLS.map((item) => {
            const Icon = item.icon;
            const active = item.id !== 'cutout' && desktopTool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openTool(item.id)}
                className={`flex w-[64px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl py-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white/12 text-white'
                    : item.id === 'cutout'
                      ? 'text-emerald-400 hover:bg-emerald-500/15'
                      : 'text-white/60 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium leading-none">{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Desktop Collapsible Inspector Drawer (lg+) */}
        <aside className="hidden w-[320px] shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[#141419] lg:flex">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <h2 className="text-sm font-bold tracking-tight text-white">
              {DOCK_TOOLS.find((t) => t.id === desktopTool)?.label ?? 'Studio'}
            </h2>
            {desktopTool === 'templates' && (
              <button
                type="button"
                onClick={() => setTemplateBrowserOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/15 cursor-pointer"
              >
                <Search className="h-3 w-3" />
                <span>सभी</span>
              </button>
            )}
          </div>
          {activeSubTabs.length > 1 && (
            <div className="flex items-center gap-4 border-b border-white/10 px-4">
              {activeSubTabs.map((st) => {
                const active = subTab === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSubTab(st.id)}
                    className={`relative py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active ? 'text-white' : 'text-white/50 hover:text-white/80'
                    }`}
                  >
                    {st.label}
                    {active && (
                      <span className="absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-[#FF5E6C]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto p-3.5 no-scrollbar">
            <StudioToolPanel layout="desktop-panel" {...sharedPanelProps} />
          </div>
        </aside>

        {/* === CENTER CANVAS STAGE (Unobstructed 65–70% height on mobile, huge on PC!) === */}
        <main
          ref={stageRef}
          className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden bg-[#0A0A0D] p-2 sm:p-4 lg:p-6"
        >
          <div className="relative flex h-full w-full items-center justify-center">
            <div
              className="relative flex items-center justify-center"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                aspectRatio: `${aspectInfo.w} / ${aspectInfo.h}`,
              }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className={`block h-full w-full max-h-[calc(100vh-225px)] max-w-full rounded-lg shadow-2xl ring-1 ring-white/10 lg:max-h-[calc(100vh-110px)] ${
                  isDrawMode ? 'cursor-crosshair' : 'cursor-move'
                }`}
                style={{touchAction: 'none'}}
              />

              {/* === ON-CANVAS INTERACTIVE SELECTION BOX (Screenshot 5!) === */}
              {selectionBox && (
                <div
                  onPointerDown={handleBoxMoveDown}
                  onPointerMove={handleBoxMove}
                  onPointerUp={handleBoxPointerUp}
                  onPointerCancel={handleBoxPointerUp}
                  className="pointer-events-auto absolute border-[1.5px] border-white/95 shadow-[0_0_0_1px_rgba(0,0,0,0.45)]"
                  style={{
                    left: `${selectionBox.left}%`,
                    top: `${selectionBox.top}%`,
                    width: `${selectionBox.widthPct}%`,
                    height: `${selectionBox.heightPct}%`,
                    transform: `translate(-50%, -50%) rotate(${selectionBox.rotation}deg)`,
                    touchAction: 'none',
                  }}
                >
                  {/* Top-left Delete × */}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteLayer(selectedLayer);
                    }}
                    className="absolute -top-3.5 -left-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-black shadow-md active:scale-90 cursor-pointer"
                    aria-label="Delete layer"
                  >
                    <X className="h-3.5 w-3.5 stroke-[2.5]" />
                  </button>

                  {/* Top-right Edit / Cutout Pill */}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (selectionBox.kind === 'text') {
                        setTextModalOpen(true);
                      } else if (selectionBox.kind === 'image') {
                        const im = state.imageLayers.find((x) => x.id === selectionBox.id);
                        if (im) {
                          setBgRemoverTarget({
                            kind: 'layer',
                            layerId: im.id,
                            src: im.originalSrc ?? im.src,
                            label: 'फ़ोटो का बैकग्राउंड हटाएँ',
                          });
                        }
                      } else {
                        updateState((p) => ({
                          ...p,
                          stickerLayers: p.stickerLayers.map((s) =>
                            s.id === selectionBox.id ? {...s, flipX: !s.flipX} : s
                          ),
                        }));
                      }
                    }}
                    className="absolute -top-3.5 -right-3 flex h-7 items-center rounded-full bg-white px-2.5 text-[10.5px] font-bold text-black shadow-md active:scale-95 cursor-pointer"
                  >
                    {selectionBox.kind === 'text'
                      ? 'Edit'
                      : selectionBox.kind === 'image'
                        ? 'Cutout'
                        : 'Flip'}
                  </button>

                  {/* Bottom-left Duplicate ⧉ */}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDuplicateLayer(selectedLayer);
                    }}
                    className="absolute -bottom-3.5 -left-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-black shadow-md active:scale-90 cursor-pointer"
                    aria-label="Duplicate layer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>

                  {/* Bottom-right Resize & Rotate handle ↘↻ */}
                  <button
                    type="button"
                    onPointerDown={handleResizeRotateDown}
                    className="absolute -right-3.5 -bottom-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-black shadow-md active:scale-90 cursor-nwse-resize"
                    aria-label="Resize and rotate"
                  >
                    <RotateCw className="h-3.5 w-3.5 stroke-[2.2]" />
                  </button>
                </div>
              )}

              {/* Draw mode indicator pill */}
              {isDrawMode && (
                <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {brushEraser ? 'इरेज़र मोड — उंगली से मिटाएँ' : brushNeon ? 'नियॉन ब्रश — कार्ड पर लिखें' : 'कैनवास पर उंगली से ड्रॉ करें'}
                </div>
              )}

              {/* Play/Pause floating motion chip */}
              {state.animation !== 'none' && !isRecordingVideo && (
                <button
                  type="button"
                  onClick={() => setIsPlayingAnim((v) => !v)}
                  className="absolute right-2.5 bottom-2.5 flex h-8 items-center gap-1 rounded-full bg-black/65 px-2.5 text-[10.5px] font-semibold text-white backdrop-blur-sm hover:bg-black/80 cursor-pointer"
                >
                  {isPlayingAnim ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{isPlayingAnim ? 'Live' : 'Paused'}</span>
                </button>
              )}

              {/* Video export progress overlay */}
              {isRecordingVideo && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-black/75 backdrop-blur-sm">
                  <Loader2 className="h-8 w-8 animate-spin text-[#FF5E6C]" />
                  <p className="text-sm font-bold text-white">वीडियो बन रहा है... {videoProgress}%</p>
                </div>
              )}
            </div>
          </div>

          {/* Floating Toast */}
          {toastMsg && (
            <div className="pointer-events-none fixed top-16 left-1/2 z-[140] -translate-x-1/2 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-black shadow-lg">
              {toastMsg}
            </div>
          )}
        </main>
      </div>

      {/* === MOBILE & TABLET ZERO-SCROLL BOTTOM DOCK (lg:hidden) === */}
      <footer className="pb-safe shrink-0 border-t border-white/10 bg-[#0D0D10] lg:hidden">
        {mobileTool === null ? (
          /* Main horizontal scrollable icon bar (Screenshot 1) */
          <div className="flex items-center gap-1 overflow-x-auto px-2 py-2.5 no-scrollbar">
            {DOCK_TOOLS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openTool(item.id)}
                  className={`flex min-w-[60px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl px-1.5 py-1.5 active:scale-95 cursor-pointer ${
                    item.id === 'cutout' ? 'text-emerald-400' : 'text-white/90 hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-[22px] w-[22px]" />
                  <span className="text-[10.5px] font-medium leading-none whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          /* Active Sub-Tool Panel + Bottom [× | Sub-tabs with #FF5E6C underline | ✓] (Screenshots 2, 3, 5, 7, 8!) */
          <div className="flex flex-col">
            <div className="max-h-[146px] overflow-y-auto px-3 pt-2.5 pb-1.5 no-scrollbar">
              <StudioToolPanel layout="mobile-strip" {...sharedPanelProps} />
            </div>

            <div className="flex h-[48px] items-center justify-between border-t border-white/8 bg-[#121216] px-2">
              <button
                type="button"
                onClick={cancelMobileTool}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/80 active:bg-white/10 cursor-pointer"
                aria-label="Cancel tool"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex min-w-0 flex-1 items-center justify-center gap-5 overflow-x-auto px-2 no-scrollbar">
                {activeSubTabs.map((st) => {
                  const active = subTab === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSubTab(st.id)}
                      className={`relative shrink-0 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                        active ? 'text-white' : 'text-white/50'
                      }`}
                    >
                      {st.label}
                      {active && (
                        <span className="absolute right-0 bottom-0 left-0 mx-auto h-[2.5px] w-6 rounded-full bg-[#FF5E6C]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={confirmMobileTool}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white active:bg-white/10 cursor-pointer"
                aria-label="Apply tool"
              >
                <Check className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </footer>

      {/* === TEXT EDITOR MODAL (clean keyboard-friendly input) === */}
      {textModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4">
            <div className="w-full max-w-lg rounded-t-3xl border border-white/15 bg-[#18181F] p-5 text-white shadow-2xl sm:rounded-3xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-bold">
                  {activeTextLayer ? 'चुना गया टेक्स्ट संपादित करें' : 'कार्ड संदेश संपादित करें'}
                </h3>
                <button
                  type="button"
                  onClick={() => setTextModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {activeTextLayer ? (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={activeTextLayer.text}
                    onChange={(e) =>
                      updateState((p) => ({
                        ...p,
                        textLayers: p.textLayers.map((t) =>
                          t.id === activeTextLayer.id ? {...t, text: e.target.value} : t
                        ),
                      }), false)
                    }
                    className="w-full rounded-2xl border border-white/15 bg-black/35 p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#FF5E6C]"
                    placeholder="टेक्स्ट लिखें..."
                    autoFocus
                  />
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        handleAddTextLayer();
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>नया टेक्स्ट जोड़ें</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextModalOpen(false)}
                      className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] text-white/65">ऊपरी टैग / स्रोत</label>
                    <input
                      type="text"
                      value={state.mainText.tag}
                      onChange={(e) =>
                        updateState((p) => ({...p, mainText: {...p.mainText, tag: e.target.value}}), false)
                      }
                      className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#FF5E6C]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/65">शीर्षक (Title)</label>
                    <input
                      type="text"
                      value={state.mainText.title}
                      onChange={(e) =>
                        updateState((p) => ({...p, mainText: {...p.mainText, title: e.target.value}}), false)
                      }
                      className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#FF5E6C]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/65">मुख्य संदेश</label>
                    <textarea
                      rows={4}
                      value={state.mainText.message}
                      onChange={(e) =>
                        updateState((p) => ({...p, mainText: {...p.mainText, message: e.target.value}}), false)
                      }
                      className="w-full rounded-xl border border-white/15 bg-black/35 p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#FF5E6C]"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => handleAddTextLayer()}
                      className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>अतिरिक्त टेक्स्ट लेयर</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextModalOpen(false)}
                      className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* === FULL TEMPLATE SEARCH BROWSER MODAL === */}
      {templateBrowserOpen &&
        createPortal(
          <div className="fixed inset-0 z-[120] flex flex-col bg-[#0D0D10] text-white">
            <div className="pt-safe flex items-center gap-2 border-b border-white/10 px-3 py-3">
              <button
                type="button"
                onClick={() => setTemplateBrowserOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/45" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(TEMPLATE_PAGE_SIZE);
                  }}
                  placeholder={isMuslim ? 'मुबारकबाद, क़ुरआन, हदीस, शायरी खोजें...' : 'शुभकामना, गीता, शायरी, चुटकुले खोजें...'}
                  className="h-10 w-full rounded-full border border-white/15 bg-white/8 pr-3 pl-9 text-xs text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#FF5E6C]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto border-b border-white/8 px-3 py-2 no-scrollbar">
              {(
                [
                  {id: 'greeting', label: isMuslim ? 'मुबारकबाद' : 'शुभकामनाएँ'},
                  {id: isMuslim ? 'islamic' : 'gita', label: isMuslim ? 'क़ुरआन/हदीस' : 'गीता श्लोक'},
                  {id: 'shayari', label: 'शायरी'},
                  {id: 'jokes', label: 'चुटकुले'},
                ] as Array<{id: CardTemplateSource; label: string}>
              ).map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => {
                    setTemplateSource(src.id);
                    setSelectedCategory('all');
                    setVisibleCount(TEMPLATE_PAGE_SIZE);
                  }}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    templateSource === src.id
                      ? 'bg-[#FF5E6C] text-white'
                      : 'bg-white/8 text-white/75'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto px-3 py-2 no-scrollbar">
              {categoryOptions.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setVisibleCount(TEMPLATE_PAGE_SIZE);
                  }}
                  className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'border-white bg-white text-black'
                      : 'border-white/12 bg-white/5 text-white/75'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="rounded-2xl border border-white/12 bg-white/5 p-3.5 text-left transition-colors hover:border-[#FF5E6C] hover:bg-[#FF5E6C]/10 cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#FFD580]">{tpl.titleHi}</p>
                    <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-white/90">
                      {tpl.messageHi}
                    </p>
                    <p className="mt-2 text-[10px] text-white/50">{tpl.footerTag}</p>
                  </button>
                ))}
              </div>
              {visibleTemplates.length < filteredTemplates.length && (
                <div className="mt-4 flex justify-center pb-6">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((n) => n + TEMPLATE_PAGE_SIZE)}
                    className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black cursor-pointer"
                  >
                    और दिखाएँ ({filteredTemplates.length - visibleTemplates.length} शेष)
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* === EXPORT / SAVE SHEET === */}
      {exportOpen &&
        createPortal(
          <div className="fixed inset-0 z-[125] flex items-end justify-center bg-black/75 sm:items-center sm:p-4">
            <div className="w-full max-w-md rounded-t-3xl border border-white/15 bg-[#18181F] p-5 text-white shadow-2xl sm:rounded-3xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold">सेव और शेयर करें</h3>
                <button
                  type="button"
                  onClick={() => setExportOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  {(['png', 'jpeg', 'webp'] as ExportFormat[]).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setExportFormat(fmt)}
                      className={`flex-1 rounded-xl border py-2 text-xs font-bold uppercase cursor-pointer ${
                        exportFormat === fmt
                          ? 'border-white bg-white text-black'
                          : 'border-white/15 bg-white/5 text-white/75'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>

                {exportFormat !== 'png' && (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-white/70">क्वालिटी</span>
                    <input
                      type="range"
                      min={60}
                      max={100}
                      value={Math.round(exportQuality * 100)}
                      onChange={(e) => setExportQuality(Number(e.target.value) / 100)}
                      className="h-1.5 flex-1 accent-white"
                    />
                    <span className="w-10 text-right text-xs tabular-nums">
                      {Math.round(exportQuality * 100)}%
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleDownloadImage}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-white px-4 text-xs font-extrabold text-black cursor-pointer disabled:opacity-50"
                  >
                    {busyAction === 'download' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    <span>इमेज सेव करें</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleShareCard}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                  >
                    {busyAction === 'share' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                    <span>शेयर / WA</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isRecordingVideo}
                  onClick={() => {
                    setExportOpen(false);
                    handleExportVideo();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#FF5E6C]/60 bg-[#FF5E6C]/15 text-xs font-bold text-[#FF9BA4] hover:bg-[#FF5E6C]/25 cursor-pointer"
                >
                  <Film className="h-4 w-4" />
                  <span>4-सेकंड एनिमेटेड वीडियो बनाएँ</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>ड्राफ्ट सेव करें</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>टेक्स्ट कॉपी</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* === SAVED DRAFTS SHEET === */}
      {draftsOpen &&
        createPortal(
          <div className="fixed inset-0 z-[125] flex items-end justify-center bg-black/75 sm:items-center sm:p-4">
            <div className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-t-3xl border border-white/15 bg-[#18181F] p-5 text-white shadow-2xl sm:rounded-3xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-bold">मेरे सेव डिज़ाइन</h3>
                <button
                  type="button"
                  onClick={() => setDraftsOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {savedDesigns.length === 0 ? (
                <p className="py-10 text-center text-xs text-white/55">
                  अभी कोई ड्राफ्ट सेव नहीं है। &ldquo;Save → ड्राफ्ट सेव करें&rdquo; दबाएँ।
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 overflow-y-auto pb-2 sm:grid-cols-3">
                  {savedDesigns.map((d) => (
                    <div
                      key={d.id}
                      className="overflow-hidden rounded-2xl border border-white/12 bg-white/5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setState({
                            ...makeInitialState(initialTpl),
                            ...d.state,
                            drawStrokes: d.state.drawStrokes ?? [],
                            bgFitMode: d.state.bgFitMode ?? 'cover',
                            bgPadColor: d.state.bgPadColor ?? '#0f172a',
                            enhanceMode: d.state.enhanceMode ?? 'none',
                            lightFx: d.state.lightFx ?? 'none',
                            lightFxIntensity: d.state.lightFxIntensity ?? 0.65,
                          });
                          setDraftsOpen(false);
                          showToast('ड्राफ्ट खुल गया');
                        }}
                        className="block w-full text-left cursor-pointer"
                      >
                        {d.thumbnail ? (
                          <img src={d.thumbnail} alt={d.name} className="h-28 w-full object-cover" />
                        ) : (
                          <div className="h-28 w-full bg-white/10" />
                        )}
                        <div className="px-2 py-1.5">
                          <p className="truncate text-[11px] font-bold">{d.name}</p>
                          <p className="text-[9.5px] text-white/50">{d.savedAt}</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDraft(d.id)}
                        className="flex w-full items-center justify-center gap-1 border-t border-white/10 py-1.5 text-[10px] text-[#FF8A95] hover:bg-white/5 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>हटाएँ</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* === OFFLINE BACKGROUND REMOVER MODAL === */}
      {bgRemoverTarget && (
        <BgRemoverModal
          open={true}
          sourceUrl={bgRemoverTarget.src}
          label={bgRemoverTarget.label}
          onClose={() => setBgRemoverTarget(null)}
          onApply={(transparentUrl) => {
            if (bgRemoverTarget.kind === 'bg') {
              updateState((p) => ({
                ...p,
                customPhotoUrl: transparentUrl,
                bgRemovedMode: true,
              }));
            } else if (bgRemoverTarget.kind === 'avatar') {
              updateState((p) => ({
                ...p,
                brand: {...p.brand, avatarUrl: transparentUrl, avatarBgRemoved: true},
              }));
            } else if (bgRemoverTarget.kind === 'layer' && bgRemoverTarget.layerId) {
              updateState((p) => ({
                ...p,
                imageLayers: p.imageLayers.map((im) =>
                  im.id === bgRemoverTarget.layerId
                    ? {...im, src: transparentUrl, bgRemoved: true}
                    : im
                ),
              }));
            }
            setBgRemoverTarget(null);
            showToast('बैकग्राउंड साफ़ हो गया!');
          }}
        />
      )}
    </div>
  );
};
