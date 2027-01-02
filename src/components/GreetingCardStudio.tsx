import React, {useCallback, useDeferredValue, useEffect, useMemo, useRef, useState} from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  LayoutGrid,
  RotateCcw,
  Search,
  Share2,
  Shuffle,
  Trash2,
  Type,
  Upload,
  UserCircle2,
} from 'lucide-react';
import {
  CARD_BACKGROUNDS,
  CARD_TEXT_COLORS,
  GREETING_CATEGORIES,
  GREETING_TEMPLATES,
  type GreetingCategoryId,
  type GreetingTemplate,
  PHOTO_FILTERS,
  TOTAL_GREETING_TEMPLATES,
} from '../data/greetingTemplates';
import {
  HINDU_ONLY_BG_IDS,
  ISLAMIC_CARD_BACKGROUNDS,
  ISLAMIC_GREETING_CATEGORIES,
  ISLAMIC_GREETING_TEMPLATES,
  TOTAL_ISLAMIC_GREETING_TEMPLATES,
} from '../data/islamicGreetingTemplates';
import {GITA_CHAPTERS, GITA_SHLOKAS} from '../data/gitaData';
import {HADITH_CATEGORIES, HADITH_COLLECTION, QURAN_SURAHS} from '../data/islamicData';
import {INITIAL_JOKES, JOKE_CATEGORIES} from '../data/jokesData';
import {INITIAL_SHAYARI, SHAYARI_CATEGORIES} from '../data/shayariData';
import type {FaithMode} from '../lib/appPreferences';
import {compressImageFile} from '../lib/storage';

export type CardTemplateSource = 'greeting' | 'shayari' | 'jokes' | 'gita' | 'islamic';

const ISLAMIC_BG_IDS = new Set<string>(ISLAMIC_CARD_BACKGROUNDS.map((b) => b.id));

interface StudioTemplate {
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

type StudioTab = 'templates' | 'photo' | 'corner' | 'text';
type BgFilter = 'all' | 'image' | 'gradient';
type AspectId = 'square' | 'portrait' | 'story';
type FrameId = 'none' | 'gold' | 'double' | 'corners';
type CornerPos = 'bottom-left' | 'bottom-right' | 'bottom-center' | 'top-left' | 'top-right';
type AvatarShape = 'circle' | 'rounded' | 'square';
type ExportFormat = 'png' | 'jpeg' | 'webp';

const BADGE_RING_COLORS: Array<{labelHi: string; color: string}> = [
  {labelHi: 'स्वर्ण', color: '#E9C46A'},
  {labelHi: 'सफ़ेद', color: '#FFFFFF'},
  {labelHi: 'केसरिया', color: '#FF9F43'},
  {labelHi: 'मैरून', color: '#9E2A2B'},
  {labelHi: 'हरा', color: '#1A4A43'},
];

const CORNER_OPTIONS: Array<{id: CornerPos; labelHi: string}> = [
  {id: 'bottom-left', labelHi: 'नीचे बाएँ'},
  {id: 'bottom-right', labelHi: 'नीचे दाएँ'},
  {id: 'bottom-center', labelHi: 'नीचे बीच'},
  {id: 'top-left', labelHi: 'ऊपर बाएँ'},
  {id: 'top-right', labelHi: 'ऊपर दाएँ'},
];

const ASPECT_MAP: Record<AspectId, {w: number; h: number; label: string}> = {
  square: {w: 1080, h: 1080, label: '1:1 (पोस्ट)'},
  portrait: {w: 1080, h: 1350, label: '4:5 (पोर्ट्रेट)'},
  story: {w: 1080, h: 1920, label: '9:16 (स्टेटस)'},
};

const TEMPLATE_PAGE_SIZE = 24;

const wrapLines = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] => {
  const result: string[] = [];
  const paragraphs = text.split('\n');
  for (const raw of paragraphs) {
    const para = raw.trim();
    if (!para) {
      result.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        result.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) result.push(current);
  }
  return result;
};

const loadHtmlImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });

interface GreetingCardStudioProps {
  initialDraft?: GreetingCardDraft | null;
  faithMode?: FaithMode;
}

export const GreetingCardStudio: React.FC<GreetingCardStudioProps> = ({
  initialDraft,
  faithMode = 'hindu',
}) => {
  const isMuslim = faithMode === 'muslim';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgFileRef = useRef<HTMLInputElement | null>(null);
  const avatarFileRef = useRef<HTMLInputElement | null>(null);

  const initial: StudioTemplate = isMuslim
    ? ISLAMIC_GREETING_TEMPLATES[0]
    : GREETING_TEMPLATES[0];
  const [studioTab, setStudioTab] = useState<StudioTab>('templates');
  const [templateSource, setTemplateSource] = useState<CardTemplateSource>('greeting');
  const [bgFilter, setBgFilter] = useState<BgFilter>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(initial.id);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(TEMPLATE_PAGE_SIZE);

  // Editable card content
  const [title, setTitle] = useState(initial.titleHi);
  const [message, setMessage] = useState(initial.messageHi);
  const [footerTag, setFooterTag] = useState(initial.footerTag);
  const [senderName, setSenderName] = useState('');
  const [senderSubtitle, setSenderSubtitle] = useState('');
  const [senderMeta, setSenderMeta] = useState('');

  // Visuals & photo editing
  const [aspect, setAspect] = useState<AspectId>('square');
  const [bgId, setBgId] = useState(initial.bgId);
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [photoFilter, setPhotoFilter] = useState('none');
  const [zoom, setZoom] = useState(1.0);
  const [offsetX, setOffsetX] = useState(0); // -50..50
  const [offsetY, setOffsetY] = useState(0); // -50..50
  const [overlayOpacity, setOverlayOpacity] = useState(0.5);
  const [frame, setFrame] = useState<FrameId>('double');

  // Corner Name & Photo Badge Controls
  const [showCornerBadge, setShowCornerBadge] = useState(false);
  const [cornerPos, setCornerPos] = useState<CornerPos>('bottom-left');
  const [avatarShape, setAvatarShape] = useState<AvatarShape>('circle');
  const [avatarSize, setAvatarSize] = useState(112); // 72..160
  const [avatarZoom, setAvatarZoom] = useState(1.0); // 1.0..2.4
  const [avatarPanX, setAvatarPanX] = useState(0); // -50..50
  const [avatarPanY, setAvatarPanY] = useState(0); // -50..50
  const [badgeRingColor, setBadgeRingColor] = useState('#E9C46A');
  const [badgeBgEnabled, setBadgeBgEnabled] = useState(true);

  // Typography
  const [textColor, setTextColor] = useState(initial.textColor);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
  const [fontScale, setFontScale] = useState(1.0);

  // Export settings
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportQuality, setExportQuality] = useState<number>(0.94);

  // Loaded HTMLImageElement cache
  const [loadedBgImg, setLoadedBgImg] = useState<HTMLImageElement | null>(null);
  const [loadedAvatarImg, setLoadedAvatarImg] = useState<HTMLImageElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [imgCopied, setImgCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [sharing, setSharing] = useState(false);

  const availableBackgrounds = useMemo(
    () =>
      isMuslim
        ? CARD_BACKGROUNDS.filter((b) => !HINDU_ONLY_BG_IDS.has(b.id))
        : CARD_BACKGROUNDS.filter((b) => !ISLAMIC_BG_IDS.has(b.id)),
    [isMuslim]
  );

  const activeBg = useMemo(
    () => availableBackgrounds.find((b) => b.id === bgId) ?? availableBackgrounds[0] ?? CARD_BACKGROUNDS[0],
    [availableBackgrounds, bgId]
  );

  // Resolve and load background image (custom uploaded photo takes priority)
  useEffect(() => {
    const src = customPhotoUrl ?? (activeBg.type === 'image' ? activeBg.imageUrl : undefined);
    if (!src) {
      setLoadedBgImg(null);
      return;
    }
    let cancelled = false;
    loadHtmlImage(src)
      .then((img) => {
        if (!cancelled) setLoadedBgImg(img);
      })
      .catch(() => {
        if (!cancelled) setLoadedBgImg(null);
      });
    return () => {
      cancelled = true;
    };
  }, [customPhotoUrl, activeBg]);

  useEffect(() => {
    if (!avatarUrl) {
      setLoadedAvatarImg(null);
      return;
    }
    let cancelled = false;
    loadHtmlImage(avatarUrl)
      .then((img) => {
        if (!cancelled) setLoadedAvatarImg(img);
      })
      .catch(() => {
        if (!cancelled) setLoadedAvatarImg(null);
      });
    return () => {
      cancelled = true;
    };
  }, [avatarUrl]);

  // Draw crisp greeting card onto canvas whenever any parameter changes
  const renderCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const {w, h} = ASPECT_MAP[aspect];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);

    // 1. Background image or royal gradient
    const filterCss = PHOTO_FILTERS.find((f) => f.id === photoFilter)?.cssFilter ?? 'none';
    if (loadedBgImg) {
      ctx.save();
      ctx.filter = filterCss;
      const imgAspect = loadedBgImg.width / Math.max(1, loadedBgImg.height);
      const boxAspect = w / h;
      let drawW = w;
      let drawH = h;
      if (imgAspect > boxAspect) {
        drawH = h * zoom;
        drawW = drawH * imgAspect;
      } else {
        drawW = w * zoom;
        drawH = drawW / imgAspect;
      }
      const maxShiftX = (drawW - w) / 2;
      const maxShiftY = (drawH - h) / 2;
      const dx = (w - drawW) / 2 + (offsetX / 50) * Math.max(maxShiftX, w * 0.15);
      const dy = (h - drawH) / 2 + (offsetY / 50) * Math.max(maxShiftY, h * 0.15);
      ctx.drawImage(loadedBgImg, dx, dy, drawW, drawH);
      ctx.restore();
    } else {
      const gradColors = activeBg.gradient ?? ['#7C1D0E', '#B84714', '#E68A1E'];
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, gradColors[0]);
      g.addColorStop(0.55, gradColors[1]);
      g.addColorStop(1, gradColors[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Subtle glowing halo
      const halo = ctx.createRadialGradient(w * 0.5, h * 0.35, 40, w * 0.5, h * 0.35, w * 0.6);
      halo.addColorStop(0, 'rgba(255, 240, 190, 0.22)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Readability overlay dimmer
    if (overlayOpacity > 0) {
      const isLightText = textColor.toLowerCase() !== '#4a1e0a' && textColor.toLowerCase() !== '#133833';
      const ov = ctx.createLinearGradient(0, 0, 0, h);
      if (isLightText) {
        ov.addColorStop(0, `rgba(12, 10, 8, ${overlayOpacity * 0.72})`);
        ov.addColorStop(0.45, `rgba(12, 10, 8, ${overlayOpacity})`);
        ov.addColorStop(1, `rgba(12, 10, 8, ${Math.min(0.92, overlayOpacity * 1.15)})`);
      } else {
        ov.addColorStop(0, `rgba(255, 248, 232, ${overlayOpacity * 0.85})`);
        ov.addColorStop(1, `rgba(255, 242, 214, ${overlayOpacity * 0.92})`);
      }
      ctx.fillStyle = ov;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Decorative Frames
    const pad = 42;
    if (frame !== 'none') {
      ctx.save();
      ctx.strokeStyle =
        textColor.toLowerCase() === '#4a1e0a'
          ? 'rgba(138, 66, 18, 0.68)'
          : 'rgba(235, 194, 102, 0.78)';
      if (frame === 'gold') {
        ctx.lineWidth = 6;
        ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      } else if (frame === 'double') {
        ctx.lineWidth = 4;
        ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
        ctx.lineWidth = 1.6;
        ctx.strokeRect(pad + 16, pad + 16, w - (pad + 16) * 2, h - (pad + 16) * 2);
      } else if (frame === 'corners') {
        ctx.lineWidth = 7;
        const arm = 90;
        const pts: Array<[number, number, number, number]> = [
          [pad, pad, 1, 1],
          [w - pad, pad, -1, 1],
          [pad, h - pad, 1, -1],
          [w - pad, h - pad, -1, -1],
        ];
        for (const [cx, cy, sx, sy] of pts) {
          ctx.beginPath();
          ctx.moveTo(cx, cy + sy * arm);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx + sx * arm, cy);
          ctx.stroke();
        }
        ctx.lineWidth = 2;
        ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);
      }
      ctx.restore();
    }

    // 4. Typography Layout
    const isLightText = textColor.toLowerCase() !== '#4a1e0a' && textColor.toLowerCase() !== '#133833';
    const contentX =
      textAlign === 'left' ? pad + 64 : textAlign === 'right' ? w - pad - 64 : w / 2;
    const maxTextWidth = w - (pad + 68) * 2;
    ctx.textAlign = textAlign;
    ctx.textBaseline = 'top';

    if (isLightText) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 3;
    } else {
      ctx.shadowColor = 'rgba(255, 255, 255, 0.35)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 1;
    }

    // Top Festive Subtitle Tag (push down cleanly if sender badge is in a top corner)
    const badgeAtTop = showCornerBadge && (cornerPos === 'top-left' || cornerPos === 'top-right');
    let cursorY =
      (aspect === 'story' ? 230 : aspect === 'portrait' ? 145 : 115) +
      (badgeAtTop ? Math.max(96, avatarSize + 18) : 0);
    if (footerTag.trim()) {
      ctx.fillStyle = isLightText ? '#E9C46A' : '#8C4310';
      ctx.font = `600 ${Math.round(30 * fontScale)}px "Noto Sans Devanagari", sans-serif`;
      ctx.fillText(footerTag.trim(), contentX, cursorY);
      cursorY += Math.round(58 * fontScale);
    }

    // Decorative hairline rule
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.fillStyle = isLightText ? 'rgba(235,194,102,0.8)' : 'rgba(138,66,18,0.55)';
    const ruleW = 140;
    const ruleX =
      textAlign === 'left'
        ? contentX
        : textAlign === 'right'
          ? contentX - ruleW
          : contentX - ruleW / 2;
    ctx.fillRect(ruleX, cursorY, ruleW, 3);
    ctx.restore();
    cursorY += 44;

    // Title
    const titleSize = Math.round((aspect === 'story' ? 68 : 60) * fontScale);
    ctx.fillStyle = textColor;
    ctx.font = `700 ${titleSize}px "Noto Serif Devanagari", Georgia, serif`;
    const titleLines = wrapLines(
      ctx,
      title.trim() || (isMuslim ? 'मुबारकबाद संदेश' : 'शुभकामना संदेश'),
      maxTextWidth
    );
    for (const line of titleLines) {
      ctx.fillText(line, contentX, cursorY);
      cursorY += Math.round(titleSize * 1.28);
    }

    cursorY += Math.round(34 * fontScale);

    // Wish / Shayari Message Body
    const msgSize = Math.round((aspect === 'story' ? 44 : 40) * fontScale);
    ctx.fillStyle = isLightText ? '#FFFDF8' : '#2C1B10';
    ctx.font = `500 ${msgSize}px "Noto Serif Devanagari", "Noto Sans Devanagari", serif`;
    const msgLines = wrapLines(ctx, message.trim(), maxTextWidth);
    const maxBodyBottom = h - (loadedAvatarImg ? 290 : 220);
    for (const line of msgLines) {
      if (cursorY > maxBodyBottom) break;
      if (!line) {
        cursorY += Math.round(msgSize * 0.65);
        continue;
      }
      ctx.fillText(line, contentX, cursorY);
      cursorY += Math.round(msgSize * 1.52);
    }

    // 5. Customizable Corner Name & Photo Badge
    if (showCornerBadge && (senderName.trim() || senderSubtitle.trim() || senderMeta.trim() || loadedAvatarImg)) {
      const avSize = loadedAvatarImg ? avatarSize : 0;
      const isRight = cornerPos === 'bottom-right' || cornerPos === 'top-right';
      const isCenter = cornerPos === 'bottom-center';
      const isTop = cornerPos === 'top-left' || cornerPos === 'top-right';
      const edgePadX = pad + 36;
      const edgePadY = pad + 32;

      const textLines: Array<{text: string; font: string; color: string; lh: number}> = [];
      if (senderSubtitle.trim()) {
        textLines.push({
          text: senderSubtitle.trim(),
          font: '500 22px "Noto Sans Devanagari", sans-serif',
          color: badgeRingColor,
          lh: 30,
        });
      }
      if (senderName.trim()) {
        textLines.push({
          text: senderName.trim(),
          font: '700 34px "Noto Serif Devanagari", serif',
          color: isLightText || badgeBgEnabled ? '#FFFFFF' : '#2C1B10',
          lh: 44,
        });
      }
      if (senderMeta.trim()) {
        textLines.push({
          text: senderMeta.trim(),
          font: '500 20px "Noto Sans Devanagari", sans-serif',
          color: isLightText || badgeBgEnabled ? 'rgba(255,253,248,0.85)' : '#4A2C16',
          lh: 28,
        });
      }

      ctx.save();
      ctx.shadowBlur = 0;
      let maxTxtW = 0;
      let totalTxtH = 0;
      for (const tl of textLines) {
        ctx.font = tl.font;
        maxTxtW = Math.max(maxTxtW, ctx.measureText(tl.text).width);
        totalTxtH += tl.lh;
      }

      const gap = loadedAvatarImg && textLines.length > 0 ? 22 : 0;
      const innerPadX = badgeBgEnabled ? 22 : 0;
      const innerPadY = badgeBgEnabled ? 16 : 0;
      const badgeContentW = avSize + gap + maxTxtW;
      const badgeContentH = Math.max(avSize, totalTxtH);
      const badgeW = Math.min(w - edgePadX * 2, badgeContentW + innerPadX * 2);
      const badgeH = badgeContentH + innerPadY * 2;

      const boxX = isCenter
        ? (w - badgeW) / 2
        : isRight
          ? w - edgePadX - badgeW
          : edgePadX;
      const boxY = isTop ? edgePadY : h - edgePadY - badgeH;

      // Optional translucent rounded card backdrop behind corner name & photo
      if (badgeBgEnabled) {
        ctx.save();
        const r = 24;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, badgeW, badgeH, r);
        ctx.fillStyle = isLightText ? 'rgba(14, 12, 10, 0.62)' : 'rgba(255, 248, 232, 0.85)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = badgeRingColor;
        ctx.stroke();
        ctx.restore();
      }

      // Draw photo inside corner badge
      const contentStartX = boxX + innerPadX;
      const contentCenterY = boxY + badgeH / 2;
      if (loadedAvatarImg) {
        const avX = isRight ? boxX + badgeW - innerPadX - avSize : contentStartX;
        const avY = contentCenterY - avSize / 2;

        const drawShapePath = (x: number, y: number, s: number) => {
          ctx.beginPath();
          if (avatarShape === 'circle') {
            ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
          } else if (avatarShape === 'rounded') {
            ctx.roundRect(x, y, s, s, Math.round(s * 0.22));
          } else {
            ctx.rect(x, y, s, s);
          }
        };

        // Ring border
        ctx.save();
        drawShapePath(avX - 4, avY - 4, avSize + 8);
        ctx.fillStyle = badgeRingColor;
        ctx.fill();
        ctx.restore();

        // Clipped face-cropped photo
        ctx.save();
        drawShapePath(avX, avY, avSize);
        ctx.clip();
        const aRatio = loadedAvatarImg.width / Math.max(1, loadedAvatarImg.height);
        let aw = avSize * avatarZoom;
        let ah = avSize * avatarZoom;
        if (aRatio > 1) aw = ah * aRatio;
        else ah = aw / aRatio;
        const shiftX = (avatarPanX / 50) * Math.max((aw - avSize) / 2, avSize * 0.22);
        const shiftY = (avatarPanY / 50) * Math.max((ah - avSize) / 2, avSize * 0.22);
        ctx.drawImage(
          loadedAvatarImg,
          avX + (avSize - aw) / 2 + shiftX,
          avY + (avSize - ah) / 2 + shiftY,
          aw,
          ah
        );
        ctx.restore();
      }

      // Draw text lines next to photo
      if (textLines.length > 0) {
        const txtX = isRight
          ? boxX + badgeW - innerPadX - (loadedAvatarImg ? avSize + gap : 0)
          : isCenter && !loadedAvatarImg
            ? w / 2
            : contentStartX + (loadedAvatarImg ? avSize + gap : 0);
        ctx.textAlign = isRight ? 'right' : isCenter && !loadedAvatarImg ? 'center' : 'left';
        ctx.textBaseline = 'top';
        let ty = contentCenterY - totalTxtH / 2;
        for (const tl of textLines) {
          ctx.font = tl.font;
          ctx.fillStyle = tl.color;
          ctx.fillText(tl.text, txtX, ty);
          ty += tl.lh;
        }
      }
      ctx.restore();
    }
  }, [
    aspect,
    activeBg,
    loadedBgImg,
    loadedAvatarImg,
    photoFilter,
    zoom,
    offsetX,
    offsetY,
    overlayOpacity,
    frame,
    textColor,
    textAlign,
    fontScale,
    footerTag,
    title,
    message,
    senderName,
    senderSubtitle,
    senderMeta,
    showCornerBadge,
    cornerPos,
    avatarShape,
    avatarSize,
    avatarZoom,
    avatarPanX,
    avatarPanY,
    badgeRingColor,
    badgeBgEnabled,
    isMuslim,
  ]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      renderCard();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [renderCard]);

  const deferredSearch = useDeferredValue(searchQuery);
  const appliedDraftIdRef = useRef<string | null>(null);

  // Pre-fill card when user clicks "कार्ड बनाएँ" from Bhakti/Ibadat or Jokes & Shayari tabs
  useEffect(() => {
    if (!initialDraft || appliedDraftIdRef.current === initialDraft.id) return;
    appliedDraftIdRef.current = initialDraft.id;
    setSelectedTemplateId(initialDraft.id);
    setTemplateSource(initialDraft.source);
    setTitle(initialDraft.title);
    setMessage(initialDraft.message);
    setFooterTag(initialDraft.footerTag ?? '');
    setCustomPhotoUrl(null);
    const targetBgId =
      initialDraft.bgId ?? getSuggestedBgId(initialDraft.source, initialDraft.title, isMuslim);
    const bgMeta =
      availableBackgrounds.find((b) => b.id === targetBgId) ??
      CARD_BACKGROUNDS.find((b) => b.id === targetBgId);
    if (bgMeta) {
      setBgId(bgMeta.id);
      setTextColor(bgMeta.defaultTextColor);
    }
    setStudioTab('photo');
  }, [initialDraft, isMuslim, availableBackgrounds]);

  // Unified template pools
  const islamicGreetingAsTemplates = useMemo<StudioTemplate[]>(
    () =>
      ISLAMIC_GREETING_TEMPLATES.map((item) => ({
        id: item.id,
        index: item.index,
        category: item.category,
        titleHi: item.titleHi,
        messageHi: item.messageHi,
        footerTag: item.footerTag,
        bgId: item.bgId,
        textColor: item.textColor,
      })),
    []
  );

  const quranHadithAsTemplates = useMemo<StudioTemplate[]>(() => {
    const list: StudioTemplate[] = [];
    let idx = 1;
    for (const surah of QURAN_SURAHS) {
      for (const verse of surah.verses) {
        const bgId = idx % 2 === 1 ? 'img-quran-banner' : 'img-islamic-allah';
        const bgMeta = CARD_BACKGROUNDS.find((b) => b.id === bgId);
        list.push({
          id: `card-quran-${surah.id}-${verse.ayah}`,
          index: idx++,
          category: 'क़ुरआन मजीद',
          titleHi: `${surah.titleHi} · आयत ${verse.ayah}`,
          messageHi: `${verse.arabic}\n\n${verse.meaningHi}`,
          footerTag: `क़ुरआन मजीद · सूरह ${surah.surahNumber}`,
          bgId,
          textColor: bgMeta?.defaultTextColor ?? '#FFF6D8',
          kind: 'quran',
        });
      }
    }
    for (const hadith of HADITH_COLLECTION) {
      const bgId = idx % 2 === 0 ? 'img-hadith-art' : 'img-hijri-sky';
      const bgMeta = CARD_BACKGROUNDS.find((b) => b.id === bgId);
      list.push({
        id: `card-hadith-${hadith.id}`,
        index: idx++,
        category: hadith.category,
        titleHi: hadith.titleHi,
        messageHi: hadith.arabic
          ? `${hadith.arabic}\n\n${hadith.translationHi}`
          : hadith.translationHi,
        footerTag: `हदीस शरीफ़ · ${hadith.source}`,
        bgId,
        textColor: bgMeta?.defaultTextColor ?? '#FFE8A3',
        kind: 'hadith',
      });
    }
    return list;
  }, []);

  const shayariAsTemplates = useMemo<StudioTemplate[]>(
    () =>
      INITIAL_SHAYARI.map((item, idx) => {
        const bgId = getSuggestedBgId('shayari', item.category, isMuslim);
        const bgMeta = CARD_BACKGROUNDS.find((b) => b.id === bgId);
        return {
          id: `card-sh-${item.id}`,
          index: idx + 1,
          category: 'shayari',
          titleHi: item.category,
          messageHi: item.text,
          footerTag: item.author ? `— ${item.author}` : `हिंदी शायरी · ${item.category}`,
          bgId,
          textColor: bgMeta?.defaultTextColor ?? '#FFF4DE',
        };
      }),
    [isMuslim]
  );

  const jokesAsTemplates = useMemo<StudioTemplate[]>(
    () =>
      INITIAL_JOKES.map((item, idx) => {
        const bgId = getSuggestedBgId('jokes', item.category, isMuslim);
        const bgMeta = CARD_BACKGROUNDS.find((b) => b.id === bgId);
        return {
          id: `card-jk-${item.id}`,
          index: idx + 1,
          category: 'shayari',
          titleHi: `चुटकुला · ${item.category}`,
          messageHi: item.text,
          footerTag: 'हँसी-मज़ाक · Lanternleaf',
          bgId,
          textColor: bgMeta?.defaultTextColor ?? '#FFFFFF',
        };
      }),
    [isMuslim]
  );

  const gitaAsTemplates = useMemo<StudioTemplate[]>(() => {
    const chMap = new Map(GITA_CHAPTERS.map((c) => [c.chapter, c.titleHi]));
    return GITA_SHLOKAS.map((item, idx) => {
      const bgId = GITA_BG_CYCLE[(item.chapter - 1) % GITA_BG_CYCLE.length];
      const bgMeta = CARD_BACKGROUNDS.find((b) => b.id === bgId);
      const chTitle = chMap.get(item.chapter) ?? '';
      return {
        id: `card-bg-${item.id}`,
        index: idx + 1,
        category: 'morning' as GreetingCategoryId,
        titleHi: `श्रीमद्भगवद्गीता · ${item.chapter}.${item.verse}`,
        messageHi: `${item.sanskrit}\n\n${item.bhavarth}`,
        footerTag: `अध्याय ${item.chapter}: ${chTitle}`,
        bgId,
        textColor: bgMeta?.defaultTextColor ?? '#FFF6D8',
      };
    });
  }, []);

  // Automatically swap defaults when user toggles Hindu ↔ Muslim in Settings
  const prevFaithRef = useRef<FaithMode>(faithMode);
  useEffect(() => {
    if (prevFaithRef.current === faithMode) return;
    prevFaithRef.current = faithMode;
    setCategoryFilter('all');
    setSearchQuery('');
    setVisibleCount(TEMPLATE_PAGE_SIZE);
    if (faithMode === 'muslim') {
      if (templateSource === 'gita') setTemplateSource('islamic');
      else if (templateSource === 'greeting') {
        const nextTpl = ISLAMIC_GREETING_TEMPLATES[0];
        setSelectedTemplateId(nextTpl.id);
        setTitle(nextTpl.titleHi);
        setMessage(nextTpl.messageHi);
        setFooterTag(nextTpl.footerTag);
        if (!customPhotoUrl) {
          setBgId(nextTpl.bgId);
          setTextColor(nextTpl.textColor);
        }
      } else if (HINDU_ONLY_BG_IDS.has(bgId) && !customPhotoUrl) {
        setBgId('img-hijri-sky');
        setTextColor('#FFF4DE');
      }
    } else {
      if (templateSource === 'islamic') setTemplateSource('greeting');
      if (templateSource === 'greeting' || templateSource === 'islamic') {
        const nextTpl = GREETING_TEMPLATES[0];
        setSelectedTemplateId(nextTpl.id);
        setTitle(nextTpl.titleHi);
        setMessage(nextTpl.messageHi);
        setFooterTag(nextTpl.footerTag);
        if (!customPhotoUrl) {
          setBgId(nextTpl.bgId);
          setTextColor(nextTpl.textColor);
        }
      } else if (ISLAMIC_BG_IDS.has(bgId) && !customPhotoUrl) {
        setBgId('img-moon-rose');
        setTextColor('#FFF4DE');
      }
    }
  }, [faithMode, templateSource, bgId, customPhotoUrl]);

  const activeTemplatePool = useMemo<StudioTemplate[]>(() => {
    if (templateSource === 'shayari') return shayariAsTemplates;
    if (templateSource === 'jokes') return jokesAsTemplates;
    if (templateSource === 'gita' && !isMuslim) return gitaAsTemplates;
    if (templateSource === 'islamic' && isMuslim) return quranHadithAsTemplates;
    return isMuslim ? islamicGreetingAsTemplates : GREETING_TEMPLATES;
  }, [
    templateSource,
    shayariAsTemplates,
    jokesAsTemplates,
    gitaAsTemplates,
    quranHadithAsTemplates,
    islamicGreetingAsTemplates,
    isMuslim,
  ]);

  const activeCategoryChips = useMemo(() => {
    if (templateSource === 'shayari') {
      return SHAYARI_CATEGORIES.slice(1).map((label) => ({id: label, label}));
    }
    if (templateSource === 'jokes') {
      return JOKE_CATEGORIES.slice(1).map((label) => ({id: label, label}));
    }
    if (templateSource === 'gita') {
      return GITA_CHAPTERS.map((c) => ({
        id: `ch-${c.chapter}`,
        label: `अध्याय ${c.chapter}`,
      }));
    }
    if (templateSource === 'islamic') {
      return [
        {id: 'quran', label: 'क़ुरआन मजीद'},
        {id: 'hadith', label: 'हदीस शरीफ़'},
        ...HADITH_CATEGORIES.slice(1).map((cat) => ({id: `hcat-${cat}`, label: cat})),
      ];
    }
    return isMuslim
      ? ISLAMIC_GREETING_CATEGORIES.map((c) => ({id: c.id, label: c.labelHi}))
      : GREETING_CATEGORIES.map((c) => ({id: c.id, label: c.labelHi}));
  }, [templateSource, isMuslim]);

  const filteredTemplates = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return activeTemplatePool.filter((t) => {
      if (categoryFilter !== 'all') {
        if (templateSource === 'greeting') {
          if (t.category !== categoryFilter) return false;
        } else if (templateSource === 'shayari') {
          if (t.titleHi !== categoryFilter) return false;
        } else if (templateSource === 'jokes') {
          if (t.titleHi !== `चुटकुला · ${categoryFilter}`) return false;
        } else if (templateSource === 'islamic') {
          if (categoryFilter === 'quran' && t.kind !== 'quran') return false;
          if (categoryFilter === 'hadith' && t.kind !== 'hadith') return false;
          if (categoryFilter.startsWith('hcat-')) {
            const catLabel = categoryFilter.replace('hcat-', '');
            if (t.category !== catLabel) return false;
          }
        } else {
          const chNum = categoryFilter.replace('ch-', '');
          if (!t.footerTag.startsWith(`अध्याय ${chNum}:`)) return false;
        }
      }
      if (!q) return true;
      return (
        t.titleHi.toLowerCase().includes(q) ||
        t.messageHi.toLowerCase().includes(q) ||
        t.footerTag.toLowerCase().includes(q) ||
        String(t.index) === q.replace('#', '')
      );
    });
  }, [activeTemplatePool, categoryFilter, deferredSearch, templateSource]);

  const visibleTemplates = useMemo(
    () => filteredTemplates.slice(0, visibleCount),
    [filteredTemplates, visibleCount]
  );

  const filteredBackgrounds = useMemo(
    () =>
      bgFilter === 'all'
        ? availableBackgrounds
        : availableBackgrounds.filter((b) => b.type === bgFilter),
    [availableBackgrounds, bgFilter]
  );

  const applyTemplate = (tpl: StudioTemplate | GreetingTemplate) => {
    setSelectedTemplateId(tpl.id);
    setTitle(tpl.titleHi);
    setMessage(tpl.messageHi);
    setFooterTag(tpl.footerTag);
    if (!customPhotoUrl) {
      setBgId(tpl.bgId);
      setTextColor(tpl.textColor);
    }
  };

  const handleRandomTemplate = () => {
    const pool = filteredTemplates.length > 0 ? filteredTemplates : activeTemplatePool;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) applyTemplate(pick);
  };

  const totalAllItems = isMuslim
    ? TOTAL_ISLAMIC_GREETING_TEMPLATES +
      quranHadithAsTemplates.length +
      INITIAL_SHAYARI.length +
      INITIAL_JOKES.length
    : TOTAL_GREETING_TEMPLATES +
      INITIAL_SHAYARI.length +
      INITIAL_JOKES.length +
      GITA_SHLOKAS.length;

  const handleUploadFile = (
    file: File | undefined,
    onDone: (dataUrl: string) => void,
    maxDimension = 1440,
    quality = 0.88
  ) => {
    if (!file) return;
    // Downscale huge 12–50MP phone camera photos so editing stays smooth without OOM crashes
    void compressImageFile(file, maxDimension, quality)
      .then((compressed) => onDone(compressed))
      .catch(() => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            onDone(reader.result);
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleExportCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mime =
      exportFormat === 'jpeg'
        ? 'image/jpeg'
        : exportFormat === 'webp'
          ? 'image/webp'
          : 'image/png';
    const ext = exportFormat === 'jpeg' ? 'jpg' : exportFormat;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${isMuslim ? 'mubarakbad-card' : 'shubhkamna-card'}-${Date.now()}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        setDownloaded(true);
        window.setTimeout(() => setDownloaded(false), 2000);
      },
      mime,
      exportFormat === 'png' ? undefined : exportQuality
    );
  };

  const handleCopyImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (blob && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({'image/png': blob})]);
        setImgCopied(true);
        window.setTimeout(() => setImgCopied(false), 2000);
        return;
      }
      await handleCopyText();
    } catch {
      await handleCopyText();
    }
  };

  const handleShareCard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSharing(true);
    const caption = `${title}\n\n${message}${showCornerBadge && senderName.trim() ? `\n\n— ${senderName.trim()}` : ''}`;
    try {
      const mime =
        exportFormat === 'jpeg'
          ? 'image/jpeg'
          : exportFormat === 'webp'
            ? 'image/webp'
            : 'image/png';
      const ext = exportFormat === 'jpeg' ? 'jpg' : exportFormat;
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, mime, exportFormat === 'png' ? undefined : exportQuality)
      );
      if (blob && typeof navigator !== 'undefined' && navigator.share) {
        const file = new File(
          [blob],
          `${isMuslim ? 'mubarakbad-sandesh' : 'shubhkamna-sandesh'}.${ext}`,
          {type: mime}
        );
        if (navigator.canShare && navigator.canShare({files: [file]})) {
          await navigator.share({files: [file], title, text: caption});
          setSharing(false);
          return;
        }
        await navigator.share({title, text: caption});
        setSharing(false);
        return;
      }
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Cancelled
    } finally {
      setSharing(false);
    }
  };

  const handleCopyText = async () => {
    const caption = `${title}\n\n${message}${showCornerBadge && senderName.trim() ? `\n\n— ${senderName.trim()}` : ''}`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Always-mounted file inputs so upload buttons work across every studio tab */}
      <input
        ref={bgFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          handleUploadFile(
            file,
            (url) => {
              setCustomPhotoUrl(url);
              setZoom(1.0);
              setOffsetX(0);
              setOffsetY(0);
            },
            1440,
            0.88
          );
          e.target.value = '';
        }}
      />
      <input
        ref={avatarFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          handleUploadFile(
            file,
            (url) => {
              setAvatarUrl(url);
              setShowCornerBadge(true);
              setAvatarZoom(1.0);
              setAvatarPanX(0);
              setAvatarPanY(0);
            },
            512,
            0.9
          );
          e.target.value = '';
        }}
      />

      {/* Studio Heading */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--app-ink)] sm:text-3xl">
            {isMuslim
              ? 'मुबारकबाद व इस्लामी कार्ड स्टूडियो'
              : 'शुभकामना संदेश व फ़ोटो कार्ड स्टूडियो'}
          </h2>
          <p className="mt-1 text-sm text-[var(--app-muted)]">
            {isMuslim
              ? `${totalAllItems.toLocaleString('en-IN')} तैयार मुबारकबाद, क़ुरआन व हदीस, शायरी और चुटकुले · ${availableBackgrounds.length} बैकग्राउंड।`
              : `${totalAllItems.toLocaleString('en-IN')} तैयार हिंदी शुभकामना, शायरी, चुटकुले व गीता श्लोक · ${availableBackgrounds.length} बैकग्राउंड।`}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRandomTemplate}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-4 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer sm:self-auto dark:hover:bg-white/10"
        >
          <Shuffle className="h-4 w-4 text-[var(--app-accent)]" />
          <span>रैंडम टेम्पलेट</span>
        </button>
      </div>

      {/* Main Split Studio */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Live High-Res Preview & Export Actions */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 shadow-sm sm:p-4">
            <canvas
              ref={canvasRef}
              className="mx-auto block max-h-[540px] w-full rounded-2xl object-contain shadow-md"
              aria-label="Greeting card live preview"
            />

            {/* Aspect Ratio Selector */}
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {(Object.keys(ASPECT_MAP) as AspectId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAspect(id)}
                  className={`min-h-[36px] rounded-xl px-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                    aspect === id
                      ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                      : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {ASPECT_MAP[id].label}
                </button>
              ))}
            </div>

            {/* Export Format & Quality Controls */}
            <div className="mt-3 space-y-2 rounded-2xl border border-[var(--app-border)] bg-[var(--app-bg)]/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[var(--app-ink)]">एक्सपोर्ट फ़ॉर्मैट</span>
                <div className="grid grid-cols-3 gap-1">
                  {(['png', 'jpeg', 'webp'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setExportFormat(fmt)}
                      className={`min-h-[30px] rounded-lg px-2.5 text-[10.5px] font-bold uppercase cursor-pointer ${
                        exportFormat === fmt
                          ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                          : 'border border-[var(--app-border)] text-[var(--app-muted)]'
                      }`}
                    >
                      {fmt === 'jpeg' ? 'JPG' : fmt}
                    </button>
                  ))}
                </div>
              </div>
              {exportFormat !== 'png' && (
                <div className="flex items-center gap-2 text-[10.5px] text-[var(--app-muted)]">
                  <span className="shrink-0 font-semibold">क्वालिटी</span>
                  <input
                    type="range"
                    min={0.6}
                    max={1}
                    step={0.02}
                    value={exportQuality}
                    onChange={(e) => setExportQuality(Number(e.target.value))}
                    className="w-full accent-[var(--app-accent)] cursor-pointer"
                  />
                  <span className="shrink-0 tabular-nums font-semibold">
                    {Math.round(exportQuality * 100)}%
                  </span>
                </div>
              )}
            </div>

            {/* Export / Share Buttons */}
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExportCard}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--app-accent)] px-4 text-sm font-semibold text-[var(--app-accent-fg)] transition-opacity hover:opacity-90 cursor-pointer"
              >
                {downloaded ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>एक्सपोर्ट हो गया!</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>{exportFormat === 'jpeg' ? 'JPG' : exportFormat.toUpperCase()} एक्सपोर्ट</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={sharing}
                onClick={() => void handleShareCard()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-4 text-sm font-semibold text-[var(--app-ink)] transition-colors hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
              >
                <Share2 className="h-4 w-4" />
                <span>शेयर करें</span>
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleCopyImage()}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[var(--app-border)] text-xs font-semibold text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
              >
                {imgCopied ? <Check className="h-3.5 w-3.5" /> : <ImageIcon className="h-3.5 w-3.5" />}
                <span>{imgCopied ? 'फ़ोटो कॉपी' : 'फ़ोटो कॉपी करें'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[var(--app-border)] text-xs font-semibold text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'संदेश कॉपी' : 'संदेश कॉपी करें'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: 4 Clean Editor Panels */}
        <div className="overflow-hidden rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-sm lg:col-span-7">
          {/* Panel Switcher */}
          <div className="grid grid-cols-4 gap-1 border-b border-[var(--app-border)] bg-black/[0.02] p-2 dark:bg-white/[0.03]">
            {(
              [
                {id: 'templates', label: 'टेम्पलेट', icon: LayoutGrid},
                {id: 'photo', label: 'फ़ोटो', icon: ImageIcon},
                {id: 'corner', label: 'कोना व नाम', icon: UserCircle2},
                {id: 'text', label: 'संदेश', icon: Type},
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = studioTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStudioTab(tab.id)}
                  className={`flex min-h-[42px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 text-[11px] font-semibold transition-colors cursor-pointer sm:flex-row sm:gap-1.5 sm:text-xs ${
                    active
                      ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                      : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-6">
            {/* === TAB 1: 15,600+ TEMPLATES (GREETINGS + SHAYARI + JOKES + GITA) === */}
            {studioTab === 'templates' && (
              <div className="space-y-4">
                {/* Source Switcher */}
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--app-border)] bg-[var(--app-bg)]/80 p-1 sm:grid-cols-4">
                  {(
                    (isMuslim
                      ? [
                          {
                            id: 'greeting',
                            label: 'मुबारकबाद',
                            count: TOTAL_ISLAMIC_GREETING_TEMPLATES,
                          },
                          {
                            id: 'islamic',
                            label: 'क़ुरआन व हदीस',
                            count: quranHadithAsTemplates.length,
                          },
                          {id: 'shayari', label: 'शायरी', count: INITIAL_SHAYARI.length},
                          {id: 'jokes', label: 'चुटकुले', count: INITIAL_JOKES.length},
                        ]
                      : [
                          {id: 'greeting', label: 'शुभकामनाएँ', count: TOTAL_GREETING_TEMPLATES},
                          {id: 'shayari', label: 'शायरी', count: INITIAL_SHAYARI.length},
                          {id: 'jokes', label: 'चुटकुले', count: INITIAL_JOKES.length},
                          {id: 'gita', label: 'गीता श्लोक', count: GITA_SHLOKAS.length},
                        ]) as ReadonlyArray<{
                      id: CardTemplateSource;
                      label: string;
                      count: number;
                    }>
                  ).map((src) => {
                    const active = templateSource === src.id;
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => {
                          setTemplateSource(src.id);
                          setCategoryFilter('all');
                          setSearchQuery('');
                          setVisibleCount(TEMPLATE_PAGE_SIZE);
                        }}
                        className={`flex min-h-[40px] flex-col items-center justify-center rounded-xl px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer sm:text-xs ${
                          active
                            ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)] shadow-xs'
                            : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                      >
                        <span className="truncate">{src.label}</span>
                        <span className="text-[10px] opacity-85 tabular-nums">
                          ({src.count.toLocaleString('en-IN')})
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Search */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-muted)]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setVisibleCount(TEMPLATE_PAGE_SIZE);
                    }}
                    placeholder={
                      templateSource === 'islamic'
                        ? 'सूरह, आयत, हदीस, ईमान, सब्र या दुआ खोजें...'
                        : templateSource === 'gita'
                          ? '2.47, कर्म, आत्मा, अध्याय या गीता श्लोक खोजें...'
                          : templateSource === 'shayari'
                            ? 'मोहब्बत, ज़िंदगी, दोस्ती, कवि का नाम या #120 खोजें...'
                            : templateSource === 'jokes'
                              ? 'स्कूल, दोस्ती, पति-पत्नी, डॉक्टर, पप्पू या #120 खोजें...'
                              : isMuslim
                                ? 'ईद मुबारक, रमज़ान, जुमा, निकाह, दुआ या #120 खोजें...'
                                : 'रामनवमी, नया साल, दीपावली, शायरी, सुप्रभात या #120 खोजें...'
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] pl-10 pr-4 text-sm text-[var(--app-ink)] placeholder:text-[var(--app-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                  />
                </div>

                {/* Category Strip */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryFilter('all');
                      setVisibleCount(TEMPLATE_PAGE_SIZE);
                    }}
                    className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold cursor-pointer ${
                      categoryFilter === 'all'
                        ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                        : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    सभी ({activeTemplatePool.length.toLocaleString('en-IN')})
                  </button>
                  {activeCategoryChips.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryFilter(cat.id);
                        setVisibleCount(TEMPLATE_PAGE_SIZE);
                      }}
                      className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold cursor-pointer ${
                        categoryFilter === cat.id
                          ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                          : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <p className="text-xs font-medium text-[var(--app-muted)] tabular-nums">
                  {filteredTemplates.length.toLocaleString('en-IN')} में से {visibleTemplates.length} टेम्पलेट दिख रहे हैं
                </p>

                {/* Template Cards Grid */}
                <div className="grid max-h-[540px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {visibleTemplates.map((tpl) => {
                    const isSelected = tpl.id === selectedTemplateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyTemplate(tpl)}
                        className={`flex flex-col rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[var(--app-accent)] bg-black/[0.03] ring-2 ring-[var(--app-accent)]/25 dark:bg-white/[0.05]'
                            : 'border-[var(--app-border)] hover:border-[var(--app-accent)]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[var(--app-muted)]">
                          <span className="truncate">{tpl.footerTag}</span>
                          <span className="tabular-nums">#{tpl.index}</span>
                        </div>
                        <p className="mt-1 text-xs font-bold text-[var(--app-ink)]">{tpl.titleHi}</p>
                        <p className="mt-1 line-clamp-3 whitespace-pre-line text-[11.5px] leading-relaxed text-[var(--app-muted)]">
                          {tpl.messageHi}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {visibleTemplates.length < filteredTemplates.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + TEMPLATE_PAGE_SIZE)}
                    className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                  >
                    और टेम्पलेट दिखाएँ ({filteredTemplates.length - visibleTemplates.length} बाकी)
                  </button>
                )}
              </div>
            )}

            {/* === TAB 2: PHOTO UPLOAD & EDIT === */}
            {studioTab === 'photo' && (
              <div className="space-y-5">
                {/* Upload Own Photo & Sender Avatar */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--app-border)] p-3.5">
                    <p className="text-xs font-bold text-[var(--app-ink)]">अपनी बैकग्राउंड फ़ोटो लगाएँ</p>
                    <p className="mt-0.5 text-[11px] text-[var(--app-muted)]">
                      {isMuslim
                        ? 'गैलरी से कोई भी फ़ोटो चुनें और उस पर मुबारकबाद लिखें'
                        : 'गैलरी से कोई भी फ़ोटो चुनें और उस पर शुभकामना लिखें'}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => bgFileRef.current?.click()}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--app-accent)] px-3 text-xs font-semibold text-[var(--app-accent-fg)] cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{customPhotoUrl ? 'फ़ोटो बदलें' : 'फ़ोटो चुनें'}</span>
                      </button>
                      {customPhotoUrl && (
                        <button
                          type="button"
                          onClick={() => setCustomPhotoUrl(null)}
                          aria-label="अपलोड की गई फ़ोटो हटाएँ"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--app-border)] text-red-600 hover:bg-red-50 cursor-pointer dark:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[var(--app-border)] p-3.5">
                    <p className="text-xs font-bold text-[var(--app-ink)]">प्रेषक (अपनी) छोटी फ़ोटो</p>
                    <p className="mt-0.5 text-[11px] text-[var(--app-muted)]">
                      नीचे नाम के साथ गोल फ़ोटो लगाएँ (WhatsApp पोस्टर स्टाइल)
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => avatarFileRef.current?.click()}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--app-border)] px-3 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        <UserCircle2 className="h-3.5 w-3.5" />
                        <span>{avatarUrl ? 'फ़ोटो बदलें' : 'अपनी फ़ोटो जोड़ें'}</span>
                      </button>
                      {avatarUrl && (
                        <button
                          type="button"
                          onClick={() => setAvatarUrl(null)}
                          aria-label="अपनी फ़ोटो हटाएँ"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--app-border)] text-red-600 hover:bg-red-50 cursor-pointer dark:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Built-in Festive, Shayari & Comedy Backdrops */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[var(--app-ink)]">
                      तैयार बैकग्राउंड लाइब्रेरी ({availableBackgrounds.length})
                    </p>
                    <div className="inline-flex gap-1">
                      {(
                        [
                          {id: 'all', label: `सभी (${availableBackgrounds.length})`},
                          {
                            id: 'image',
                            label: `आर्ट/फ़ोटो (${availableBackgrounds.filter((b) => b.type === 'image').length})`,
                          },
                          {
                            id: 'gradient',
                            label: `ग्रेडिएंट (${availableBackgrounds.filter((b) => b.type === 'gradient').length})`,
                          },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setBgFilter(f.id)}
                          className={`min-h-[28px] rounded-lg px-2 text-[10px] font-semibold cursor-pointer ${
                            bgFilter === f.id
                              ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                              : 'border border-[var(--app-border)] text-[var(--app-muted)]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid max-h-[340px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                    {filteredBackgrounds.map((bg) => {
                      const active = !customPhotoUrl && bgId === bg.id;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => {
                            setCustomPhotoUrl(null);
                            setBgId(bg.id);
                            setTextColor(bg.defaultTextColor);
                          }}
                          className={`group overflow-hidden rounded-xl border text-left cursor-pointer ${
                            active
                              ? 'border-[var(--app-accent)] ring-2 ring-[var(--app-accent)]/30'
                              : 'border-[var(--app-border)]'
                          }`}
                        >
                          {bg.type === 'image' && bg.imageUrl ? (
                            <img
                              src={bg.imageUrl}
                              alt={bg.labelHi}
                              loading="lazy"
                              className="h-14 w-full object-cover transition-transform group-hover:scale-105"
                            />
                          ) : (
                            <div
                              className="h-14 w-full"
                              style={{
                                background: `linear-gradient(135deg, ${bg.gradient?.[0]}, ${bg.gradient?.[1]}, ${bg.gradient?.[2]})`,
                              }}
                            />
                          )}
                          <span className="block truncate px-1.5 py-1 text-[10px] font-medium text-[var(--app-ink)]">
                            {bg.labelHi}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Photo Filter Presets */}
                <div>
                  <p className="mb-2 text-xs font-bold text-[var(--app-ink)]">फ़ोटो फ़िल्टर</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PHOTO_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPhotoFilter(f.id)}
                        className={`min-h-[36px] rounded-xl px-3 text-xs font-semibold cursor-pointer ${
                          photoFilter === f.id
                            ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                            : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                      >
                        {f.labelHi}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frame Style */}
                <div>
                  <p className="mb-2 text-xs font-bold text-[var(--app-ink)]">बॉर्डर व फ़्रेम</p>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {(
                      [
                        {id: 'none', label: 'कोई नहीं'},
                        {id: 'gold', label: 'सुनहरा बॉर्डर'},
                        {id: 'double', label: 'द्वैत फ़्रेम'},
                        {id: 'corners', label: isMuslim ? 'ख़ूबसूरत कोने' : 'शुभ कोने'},
                      ] as const
                    ).map((fr) => (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => setFrame(fr.id)}
                        className={`min-h-[36px] rounded-xl px-2 text-xs font-semibold cursor-pointer ${
                          frame === fr.id
                            ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                            : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                      >
                        {fr.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders: Zoom, Pan X, Pan Y, Overlay Dimmer */}
                <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--app-border)] p-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>ज़ूम (Zoom)</span>
                      <span className="tabular-nums">{zoom.toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2.4}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>डार्क ओवरले (साफ़ लिखावट)</span>
                      <span className="tabular-nums">{Math.round(overlayOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.85}
                      step={0.05}
                      value={overlayOpacity}
                      onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                      className="w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>बाएँ / दाएँ स्थिति (X)</span>
                      <span className="tabular-nums">{offsetX}</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={offsetX}
                      onChange={(e) => setOffsetX(Number(e.target.value))}
                      className="w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>ऊपर / नीचे स्थिति (Y)</span>
                      <span className="tabular-nums">{offsetY}</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={offsetY}
                      onChange={(e) => setOffsetY(Number(e.target.value))}
                      className="w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setOffsetX(0);
                      setOffsetY(0);
                      setPhotoFilter('none');
                      setOverlayOpacity(0.5);
                    }}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[var(--app-border)] px-3 text-xs font-semibold text-[var(--app-muted)] hover:bg-black/5 sm:col-span-2 cursor-pointer dark:hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>फ़ोटो एडजस्टमेंट रीसेट करें</span>
                  </button>
                </div>
              </div>
            )}

            {/* === TAB 3: CORNER NAME & PHOTO BADGE === */}
            {studioTab === 'corner' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--app-border)] p-3.5">
                  <div>
                    <p className="text-sm font-bold text-[var(--app-ink)]">
                      कोने में नाम व फ़ोटो दिखाएँ
                    </p>
                    <p className="text-xs text-[var(--app-muted)]">
                      किसी भी कोने में अपनी फ़ोटो, नाम, पद या शहर जोड़ें और एडिट करें
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCornerBadge((p) => !p)}
                    className={`min-h-[38px] shrink-0 rounded-xl px-4 text-xs font-bold cursor-pointer ${
                      showCornerBadge
                        ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                        : 'border border-[var(--app-border)] text-[var(--app-muted)]'
                    }`}
                  >
                    {showCornerBadge ? 'चालू (On)' : 'बंद (Off)'}
                  </button>
                </div>

                {/* Upload / Change / Remove Corner Photo */}
                <div className="rounded-2xl border border-[var(--app-border)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[var(--app-ink)]">कोने की अपनी फ़ोटो</p>
                      <p className="text-[11px] text-[var(--app-muted)]">
                        गैलरी से अपनी पोर्ट्रेट फ़ोटो चुनें और गोल या चौकोर फ़्रेम में सेट करें
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => avatarFileRef.current?.click()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--app-accent)] px-4 text-xs font-semibold text-[var(--app-accent-fg)] cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{avatarUrl ? 'फ़ोटो बदलें' : 'फ़ोटो जोड़ें'}</span>
                      </button>
                      {avatarUrl && (
                        <button
                          type="button"
                          onClick={() => setAvatarUrl(null)}
                          aria-label="कोने की फ़ोटो हटाएँ"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--app-border)] text-red-600 hover:bg-red-50 cursor-pointer dark:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Corner Position */}
                <div>
                  <p className="mb-2 text-xs font-bold text-[var(--app-ink)]">स्थान (कौन से कोने में रखें)</p>
                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                    {CORNER_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCornerPos(opt.id)}
                        className={`min-h-[38px] rounded-xl px-2 text-[11px] font-semibold cursor-pointer ${
                          cornerPos === opt.id
                            ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                            : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                      >
                        {opt.labelHi}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name / Subtitle / Meta */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-bold">आपका नाम</span>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSenderName(val);
                        if (val.trim()) setShowCornerBadge(true);
                      }}
                      placeholder="अपना नाम लिखें"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-bold">ऊपरी पंक्ति</span>
                    <input
                      type="text"
                      value={senderSubtitle}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSenderSubtitle(val);
                        if (val.trim()) setShowCornerBadge(true);
                      }}
                      placeholder={
                        isMuslim ? 'दुआओं व मुबारकबाद सहित' : 'हार्दिक शुभकामनाओं सहित'
                      }
                      className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-bold">शहर / पद / फ़ोन (वैकल्पिक)</span>
                    <input
                      type="text"
                      value={senderMeta}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSenderMeta(val);
                        if (val.trim()) setShowCornerBadge(true);
                      }}
                      placeholder="जैसे: खगड़िया, बिहार"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                    />
                  </label>
                </div>

                {/* Shape, Backdrop & Ring Color */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-bold text-[var(--app-ink)]">फ़ोटो का आकार (Shape)</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          {id: 'circle', label: 'गोल'},
                          {id: 'rounded', label: 'राउंड'},
                          {id: 'square', label: 'चौकोर'},
                        ] as const
                      ).map((sh) => (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() => setAvatarShape(sh.id)}
                          className={`min-h-[36px] rounded-xl text-xs font-semibold cursor-pointer ${
                            avatarShape === sh.id
                              ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                              : 'border border-[var(--app-border)] text-[var(--app-muted)]'
                          }`}
                        >
                          {sh.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-bold text-[var(--app-ink)]">नाम के पीछे साफ़ पट्टी</p>
                    <button
                      type="button"
                      onClick={() => setBadgeBgEnabled((v) => !v)}
                      className={`min-h-[36px] w-full rounded-xl text-xs font-semibold cursor-pointer ${
                        badgeBgEnabled
                          ? 'bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                          : 'border border-[var(--app-border)] text-[var(--app-muted)]'
                      }`}
                    >
                      {badgeBgEnabled ? 'साफ़ बैज बॉक्स चालू' : 'बिना बैज बॉक्स (पारदर्शी)'}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold text-[var(--app-ink)]">फ़ोटो बॉर्डर व हाइलाइट रंग</p>
                  <div className="flex flex-wrap gap-2">
                    {BADGE_RING_COLORS.map((c) => (
                      <button
                        key={c.color}
                        type="button"
                        onClick={() => setBadgeRingColor(c.color)}
                        className={`inline-flex min-h-[34px] items-center gap-2 rounded-xl border px-3 text-xs font-medium cursor-pointer ${
                          badgeRingColor.toLowerCase() === c.color.toLowerCase()
                            ? 'border-[var(--app-accent)] ring-2 ring-[var(--app-accent)]/30'
                            : 'border-[var(--app-border)]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/20"
                          style={{backgroundColor: c.color}}
                        />
                        <span>
                          {isMuslim && c.labelHi === 'केसरिया' ? 'अम्बर' : c.labelHi}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size & Face Crop Sliders */}
                <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--app-border)] p-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>फ़ोटो साइज़</span>
                      <span className="tabular-nums">{avatarSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={72}
                      max={160}
                      step={4}
                      value={avatarSize}
                      onChange={(e) => setAvatarSize(Number(e.target.value))}
                      className="w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>चेहरा ज़ूम</span>
                      <span className="tabular-nums">{avatarZoom.toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2.4}
                      step={0.05}
                      value={avatarZoom}
                      onChange={(e) => setAvatarZoom(Number(e.target.value))}
                      className="w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>फ़ोटो बाएँ/दाएँ (X)</span>
                      <span className="tabular-nums">{avatarPanX}</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={avatarPanX}
                      onChange={(e) => setAvatarPanX(Number(e.target.value))}
                      className="w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>फ़ोटो ऊपर/नीचे (Y)</span>
                      <span className="tabular-nums">{avatarPanY}</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={avatarPanY}
                      onChange={(e) => setAvatarPanY(Number(e.target.value))}
                      className="w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* === TAB 4: EDIT TEXT & SENDER === */}
            {studioTab === 'text' && (
              <div className="space-y-4">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">ऊपरी टैगलाइन</span>
                  <input
                    type="text"
                    value={footerTag}
                    onChange={(e) => setFooterTag(e.target.value)}
                    className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold">मुख्य शीर्षक (Title)</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold">
                    {isMuslim ? 'मुबारकबाद संदेश / दुआ / शायरी' : 'शुभकामना संदेश / शायरी'}
                  </span>
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-xs font-bold">आपका नाम (प्रेषक)</span>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSenderName(val);
                        if (val.trim()) setShowCornerBadge(true);
                      }}
                      placeholder="अपना नाम लिखें"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-bold">प्रेषक उपशीर्षक</span>
                    <input
                      type="text"
                      value={senderSubtitle}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSenderSubtitle(val);
                        if (val.trim()) setShowCornerBadge(true);
                      }}
                      placeholder={isMuslim ? 'मुबारकबाद सहित' : 'शुभकामनाओं सहित'}
                      className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--app-accent)]"
                    />
                  </label>
                </div>

                {/* Color Presets */}
                <div>
                  <span className="text-xs font-bold">अक्षर का रंग</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CARD_TEXT_COLORS.map((c) => (
                      <button
                        key={c.color}
                        type="button"
                        onClick={() => setTextColor(c.color)}
                        className={`inline-flex min-h-[36px] items-center gap-2 rounded-xl border px-3 text-xs font-medium cursor-pointer ${
                          textColor.toLowerCase() === c.color.toLowerCase()
                            ? 'border-[var(--app-accent)] ring-2 ring-[var(--app-accent)]/30'
                            : 'border-[var(--app-border)]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/20"
                          style={{backgroundColor: c.color}}
                        />
                        <span>
                          {isMuslim && c.labelHi === 'केसरिया' ? 'अम्बर' : c.labelHi}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Alignment & Size */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <span className="text-xs font-bold">अक्षर संरेखण (Align)</span>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(
                        [
                          {id: 'left', icon: AlignLeft, label: 'बाएँ'},
                          {id: 'center', icon: AlignCenter, label: 'केंद्र'},
                          {id: 'right', icon: AlignRight, label: 'दाएँ'},
                        ] as const
                      ).map((a) => {
                        const Icon = a.icon;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => setTextAlign(a.id)}
                            className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl border text-xs font-semibold cursor-pointer ${
                              textAlign === a.id
                                ? 'border-[var(--app-accent)] bg-[var(--app-accent)] text-[var(--app-accent-fg)]'
                                : 'border-[var(--app-border)] text-[var(--app-muted)]'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            <span>{a.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span>अक्षर साइज़</span>
                      <span className="tabular-nums">{Math.round(fontScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.35}
                      step={0.05}
                      value={fontScale}
                      onChange={(e) => setFontScale(Number(e.target.value))}
                      className="mt-2 w-full accent-[var(--app-accent)] cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
