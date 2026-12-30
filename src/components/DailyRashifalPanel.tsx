import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {createPortal} from 'react-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Share2,
  Shirt,
  Sparkles,
  Square,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import {RASHI_META} from '../data/kundliData';
import {applySpeechPreferences} from '../lib/appPreferences';
import type {KundliInput} from '../lib/kundli';
import {
  type DailyRashifal,
  formatRashifalShareText,
  getDailyRashifal,
  getMoonRashiIndexForDob,
  getMoonRashiIndexForProfile,
  resolveInitialRashi,
  savePreferredRashiIndex,
} from '../lib/dailyRashifal';

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const RatingBar: React.FC<{label: string; value: number; tone?: 'emerald' | 'gold'}> = ({
  label,
  value,
  tone = 'emerald',
}) => {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-[#3B4945] dark:text-[#C5CFCC]">{label}</span>
        <span className="font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
          {value}/5
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECE5D6] dark:bg-[#23312D]">
        <div
          className={`h-full rounded-full transition-transform duration-300 origin-left ${
            tone === 'gold'
              ? 'bg-[#D69E2E] dark:bg-[#E2B459]'
              : 'bg-[#1A4A43] dark:bg-[#5BA89B]'
          }`}
          style={{width: `${pct}%`}}
        />
      </div>
    </div>
  );
};

const SwatchCircle: React.FC<{hex: string; size?: 'sm' | 'md' | 'lg'}> = ({hex, size = 'md'}) => {
  const cls =
    size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-5 w-5' : 'h-8 w-8';
  return (
    <span
      className={`${cls} shrink-0 rounded-full border border-black/15 shadow-xs dark:border-white/25`}
      style={{backgroundColor: hex}}
      aria-hidden="true"
    />
  );
};

interface UseRashifalActionsReturn {
  copied: boolean;
  speaking: boolean;
  handleCopy: () => Promise<void>;
  handleShare: () => Promise<void>;
  handleToggleSpeak: () => void;
  stopSpeaking: () => void;
}

const useRashifalActions = (
  data: DailyRashifal,
  ownerName?: string
): UseRashifalActionsReturn => {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const shareText = useMemo(
    () => formatRashifalShareText(data, ownerName),
    [data, ownerName]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  useEffect(() => stopSpeaking, [stopSpeaking]);

  const handleToggleSpeak = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeaking();
      return;
    }
    window.speechSynthesis.cancel();
    const prefix = ownerName ? `${ownerName} के लिए ` : '';
    const spoken = `${prefix}${data.weekdayHi}, ${data.dateLabelHi} का ${data.rashiNameHi} राशिफल। ${data.moodTitle}। ${data.summary} आज शुभ रंग है ${data.dressAdvice.primaryColorName}। ${data.dressAdvice.garmentTip} शुभ अंक ${data.auspicious.luckyNumber}, शुभ दिशा ${data.auspicious.luckyDirection}, और शुभ समय ${data.auspicious.luckyTime}। आज का शुभ कार्य: ${data.auspicious.auspiciousAct} सावधानी: ${data.auspicious.avoidTip}`;
    const utterance = new SpeechSynthesisUtterance(spoken);
    applySpeechPreferences(utterance, 'hi-IN');
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [data, ownerName, speaking, stopSpeaking]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, [shareText]);

  const handleShare = useCallback(async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `आज का राशिफल · ${data.rashiNameHi}`,
          text: shareText,
        });
        return;
      } catch {
        // Cancelled; fall back to copy
      }
    }
    await handleCopy();
  }, [data.rashiNameHi, handleCopy, shareText]);

  return {copied, speaking, handleCopy, handleShare, handleToggleSpeak, stopSpeaking};
};

// ───────────────────────────────────────────────────────────────
// 1. COMPACT LIBRARY TAB LAUNCHER BUTTON / STRIP
// ───────────────────────────────────────────────────────────────
interface LibraryRashifalTriggerProps {
  selectedDate: Date;
  refreshKey?: number;
  onOpenModal: () => void;
}

export const LibraryRashifalTrigger: React.FC<LibraryRashifalTriggerProps> = ({
  selectedDate,
  refreshKey = 0,
  onOpenModal,
}) => {
  const {rashiIndex, profile} = useMemo(() => resolveInitialRashi(), [refreshKey]);
  const info = useMemo(
    () => getDailyRashifal(selectedDate, rashiIndex),
    [selectedDate, rashiIndex]
  );

  return (
    <button
      type="button"
      onClick={onOpenModal}
      aria-label="आज का राशिफल देखें"
      className="group flex w-full flex-col gap-3.5 overflow-hidden rounded-3xl border border-[#DFD2B6] bg-[#FFFDF8] p-4 text-left shadow-xs transition-colors hover:border-[#C99B3E] hover:bg-[#FFF9ED] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4 cursor-pointer dark:border-[#2C3A35] dark:bg-[#17201E] dark:hover:border-[#E2B459]/60 dark:hover:bg-[#1B2623]"
    >
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1A4A43] text-2xl text-[#E8C97E] dark:bg-[#E2B459] dark:text-[#101615]">
          {info.rashiSymbol}
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-[15px] font-bold text-[#17211F] dark:text-[#F0ECE2]">
              आज का राशिफल · {info.rashiNameHi} राशि
            </span>
            {profile?.name && (
              <span className="text-xs font-medium text-[#8C5A1E] dark:text-[#E2B459]">
                ({profile.name})
              </span>
            )}
          </div>
          <p className="truncate text-xs text-[#4F5D59] tabular-nums sm:text-[13px] dark:text-[#B1C0BA]">
            {info.weekdayHi}, {info.dateLabelHi} · शुभ अंक {info.auspicious.luckyNumber} · शुभ दिशा{' '}
            {info.auspicious.luckyDirection}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#EAE2D2] pt-3 sm:justify-end sm:border-t-0 sm:pt-0 dark:border-[#24322E]">
        <div className="flex items-center gap-2.5">
          <SwatchCircle hex={info.dressAdvice.primaryHex} size="sm" />
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-medium text-[#6B7773] dark:text-[#96A6A1]">
              आज पहनें
            </p>
            <p className="text-xs font-semibold text-[#17211F] whitespace-nowrap dark:text-[#F0ECE2]">
              {info.dressAdvice.primaryColorName.split(' / ')[0]}
            </p>
          </div>
        </div>

        <span className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-[#F6F4EF] transition-colors group-hover:bg-[#133833] whitespace-nowrap shrink-0 dark:bg-[#E2B459] dark:text-[#101615] dark:group-hover:bg-[#EBC474]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>राशिफल देखें</span>
        </span>
      </div>
    </button>
  );
};

// ───────────────────────────────────────────────────────────────
// 2. FULL 12-RASHI INTERACTIVE DAILY RASHIFAL MODAL
// ───────────────────────────────────────────────────────────────
interface RashifalModalProps {
  open: boolean;
  initialDate?: Date;
  initialRashiIndex?: number;
  onClose: () => void;
  onOpenKundli?: () => void;
}

export const RashifalModal: React.FC<RashifalModalProps> = ({
  open,
  initialDate,
  initialRashiIndex,
  onClose,
  onOpenKundli,
}) => {
  const [date, setDate] = useState<Date>(() => {
    const base = initialDate ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), base.getDate());
  });
  const initialResolved = useMemo(() => (open ? resolveInitialRashi() : {rashiIndex: 0, profile: null}), [open]);
  const [selectedRashi, setSelectedRashi] = useState<number>(
    initialRashiIndex ?? initialResolved.rashiIndex
  );

  useEffect(() => {
    if (!open) return;
    const base = initialDate ?? new Date();
    setDate(new Date(base.getFullYear(), base.getMonth(), base.getDate()));
    if (typeof initialRashiIndex === 'number') {
      setSelectedRashi(initialRashiIndex);
    } else {
      setSelectedRashi(initialResolved.rashiIndex);
    }
  }, [initialDate, initialRashiIndex, initialResolved.rashiIndex, open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, open]);

  const today = useMemo(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  }, []);

  const data = useMemo(
    () => getDailyRashifal(date, selectedRashi),
    [date, selectedRashi]
  );
  const isUserSavedRashi =
    initialResolved.profile !== null && selectedRashi === initialResolved.rashiIndex;
  const ownerName = isUserSavedRashi ? initialResolved.profile?.name : undefined;

  const {copied, speaking, handleCopy, handleShare, handleToggleSpeak, stopSpeaking} =
    useRashifalActions(data, ownerName);

  if (!open || typeof document === 'undefined') return null;

  const shiftDay = (delta: number) => {
    stopSpeaking();
    setDate((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + delta));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="आज का राशिफल"
      onClick={() => {
        stopSpeaking();
        onClose();
      }}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-[#FBF8F1] shadow-2xl sm:rounded-3xl dark:bg-[#121917]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 bg-[#163833] px-5 py-4 text-[#FAF5E8] sm:px-7">
          <div className="min-w-0">
            <h2 className="font-display truncate text-lg font-semibold sm:text-xl">
              आज का दैनिक राशिफल
            </h2>
            <p className="truncate text-xs tabular-nums text-[#CFE0DA]">
              {data.weekdayHi}, {data.dateLabelHi} · आज के स्वामी: {data.dayLord} ({data.dayDeity})
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label="बंद करें"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#FAF5E8] transition-colors hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
          {/* 12 Rashi Interactive Selector */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs font-semibold text-[#3B4945] dark:text-[#C5CFCC]">
                अपनी राशि चुनें (12 राशियाँ)
              </p>
              {initialResolved.profile && (
                <button
                  type="button"
                  onClick={() => setSelectedRashi(initialResolved.rashiIndex)}
                  className="text-xs font-semibold text-[#8C5A1E] hover:underline cursor-pointer dark:text-[#E2B459]"
                >
                  {initialResolved.profile.name} की राशि (
                  {RASHI_META[initialResolved.rashiIndex]?.nameHi})
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
              {RASHI_META.map((r) => {
                const active = selectedRashi === r.index;
                const isSaved =
                  initialResolved.profile !== null && r.index === initialResolved.rashiIndex;
                return (
                  <button
                    key={r.index}
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setSelectedRashi(r.index);
                      if (!initialResolved.profile) {
                        savePreferredRashiIndex(r.index);
                      }
                    }}
                    className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-xl px-2 py-1.5 text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1A4A43] text-[#FAF5E8] dark:bg-[#E2B459] dark:text-[#101615]'
                        : 'border border-[#E3DAC6] bg-white text-[#2A3734] hover:bg-[#F5EFE0] dark:border-[#24322E] dark:bg-[#182220] dark:text-[#D5DDD9] dark:hover:bg-[#1F2C29]'
                    }`}
                  >
                    <span className="text-base leading-none">{r.symbol}</span>
                    <span className="mt-1 text-[11px] font-semibold whitespace-nowrap">
                      {r.nameHi}
                    </span>
                    {isSaved && !active && (
                      <span
                        className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#D97706]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hero Summary Banner + Day Switcher */}
          <div className="rounded-2xl border border-[#DFD2B6] bg-white p-5 dark:border-[#24322E] dark:bg-[#17201E]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FAF3E1] text-3xl text-[#1A4A43] dark:bg-[#232D29] dark:text-[#E2B459]">
                  {data.rashiSymbol}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h3 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                      {data.rashiNameHi} राशि
                    </h3>
                    <span className="text-xs font-medium text-[#6B7773] dark:text-[#96A6A1]">
                      {data.rashiNameEn}
                    </span>
                  </div>
                  <p className="text-xs text-[#5E6C68] dark:text-[#9EB0AA]">
                    स्वामी: {data.rashiLord} · तत्व: {data.rashiElement}
                    {ownerName ? ` · ${ownerName} की जन्म राशि` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftDay(-1)}
                  aria-label="पिछला दिन"
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DED5C2] px-2.5 text-xs font-medium text-[#2A3734] hover:bg-[#F5EFE0] cursor-pointer dark:border-[#2B3935] dark:text-[#D5DDD9] dark:hover:bg-white/10"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>कल</span>
                </button>
                {!isSameDay(date, today) && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setDate(today);
                    }}
                    className="min-h-[38px] rounded-xl bg-[#E2B459] px-3 text-xs font-semibold text-[#101615] cursor-pointer"
                  >
                    आज
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => shiftDay(1)}
                  aria-label="अगला दिन"
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DED5C2] px-2.5 text-xs font-medium text-[#2A3734] hover:bg-[#F5EFE0] cursor-pointer dark:border-[#2B3935] dark:text-[#D5DDD9] dark:hover:bg-white/10"
                >
                  <span>अगला</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 border-t border-[#ECE4D4] pt-4 dark:border-[#24322E]">
              <p className="text-sm font-bold text-[#8C5A1E] dark:text-[#E2B459]">
                {data.moodTitle}
              </p>
              <p className="storybook-prose-hi mt-1 text-[14.5px] leading-relaxed text-[#2F3D39] dark:text-[#D3DDD9]">
                {data.summary}
              </p>
            </div>
          </div>

          {/* 2 Primary Highlights: What to Wear & What Is Auspicious */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Dress Color Card */}
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DFD2B6] bg-white p-5 dark:border-[#24322E] dark:bg-[#17201E]">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#17211F] dark:text-[#F0ECE2]">
                  <Shirt className="h-4 w-4 text-[#C95B14] dark:text-[#E2B459]" />
                  <span>आज कौन सा कपड़ा पहनें</span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex -space-x-3">
                    <SwatchCircle hex={data.dressAdvice.primaryHex} size="lg" />
                    <SwatchCircle hex={data.dressAdvice.accentHex} size="md" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-base font-bold text-[#17211F] dark:text-[#F0ECE2]">
                      {data.dressAdvice.primaryColorName}
                    </p>
                    <p className="text-xs text-[#5E6C68] dark:text-[#9EB0AA]">
                      संयोजन रंग: {data.dressAdvice.accentColorName}
                    </p>
                  </div>
                </div>

                <p className="storybook-prose-hi text-xs leading-relaxed text-[#3B4945] sm:text-[13px] dark:text-[#C5CFCC]">
                  {data.dressAdvice.garmentTip}
                </p>
              </div>

              <div className="border-t border-[#ECE4D4] pt-3 text-xs text-[#7C3F2C] dark:border-[#24322E] dark:text-[#E6A38E]">
                <span className="font-semibold">आज बचें:</span> {data.dressAdvice.avoidColorName}
              </div>
            </section>

            {/* Auspicious Today Card */}
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DFD2B6] bg-white p-5 dark:border-[#24322E] dark:bg-[#17201E]">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#17211F] dark:text-[#F0ECE2]">
                  <Sun className="h-4 w-4 text-[#C95B14] dark:text-[#E2B459]" />
                  <span>आज क्या शुभ रहेगा</span>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  <div>
                    <dt className="text-[#6B7773] dark:text-[#96A6A1]">शुभ अंक</dt>
                    <dd className="mt-0.5 text-sm font-bold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                      {data.auspicious.luckyNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7773] dark:text-[#96A6A1]">शुभ दिशा</dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#17211F] dark:text-[#F0ECE2]">
                      {data.auspicious.luckyDirection}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[#6B7773] dark:text-[#96A6A1]">शुभ समय</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums text-[#1A4A43] dark:text-[#E2B459]">
                      {data.auspicious.luckyTime}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[#6B7773] dark:text-[#96A6A1]">शुभ आहार</dt>
                    <dd className="mt-0.5 font-medium text-[#2A3734] dark:text-[#D5DDD9]">
                      {data.auspicious.auspiciousFood}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-1 border-t border-[#ECE4D4] pt-3 text-xs leading-relaxed dark:border-[#24322E]">
                <p className="text-[#1F5A45] dark:text-[#7CD0B4]">
                  <span className="font-semibold">शुभ कार्य:</span> {data.auspicious.auspiciousAct}
                </p>
                <p className="text-[#8B3B2B] dark:text-[#E6A38E]">
                  <span className="font-semibold">सावधानी:</span> {data.auspicious.avoidTip}
                </p>
              </div>
            </section>
          </div>

          {/* 4-Area Meter Bars + Daily Guidance */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#DFD2B6] bg-white p-5 sm:grid-cols-2 dark:border-[#24322E] dark:bg-[#17201E]">
            <div className="space-y-3.5 sm:col-span-2">
              <p className="text-xs font-bold text-[#17211F] dark:text-[#F0ECE2]">
                आज के 4 प्रमुख पहलू
              </p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                <RatingBar label="करियर" value={data.ratings.career} />
                <RatingBar label="धन लाभ" value={data.ratings.wealth} tone="gold" />
                <RatingBar label="परिवार व प्रेम" value={data.ratings.love} />
                <RatingBar label="स्वास्थ्य" value={data.ratings.health} tone="gold" />
              </div>
            </div>
            <div className="border-t border-[#ECE4D4] pt-3 dark:border-[#24322E]">
              <p className="text-xs font-bold text-[#1A4A43] dark:text-[#E2B459]">करियर व काम</p>
              <p className="storybook-prose-hi mt-1 text-xs leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                {data.career}
              </p>
            </div>
            <div className="border-t border-[#ECE4D4] pt-3 dark:border-[#24322E]">
              <p className="text-xs font-bold text-[#1A4A43] dark:text-[#E2B459]">धन व आर्थिक स्थिति</p>
              <p className="storybook-prose-hi mt-1 text-xs leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                {data.wealth}
              </p>
            </div>
            <div className="border-t border-[#ECE4D4] pt-3 dark:border-[#24322E]">
              <p className="text-xs font-bold text-[#1A4A43] dark:text-[#E2B459]">परिवार व प्रेम</p>
              <p className="storybook-prose-hi mt-1 text-xs leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                {data.love}
              </p>
            </div>
            <div className="border-t border-[#ECE4D4] pt-3 dark:border-[#24322E]">
              <p className="text-xs font-bold text-[#1A4A43] dark:text-[#E2B459]">स्वास्थ्य सुझाव</p>
              <p className="storybook-prose-hi mt-1 text-xs leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
                {data.health}
              </p>
            </div>
          </div>

          {/* Daily Mantra Strip */}
          <div className="rounded-2xl bg-[#163833] px-5 py-4 text-center text-[#FAF5E8] dark:bg-[#1A2F2B]">
            <p className="text-[11px] font-medium text-[#E8C97E]">
              आज का शुभ मंत्र ({data.dayDeity})
            </p>
            <p className="mt-1 font-display text-base font-semibold sm:text-lg">
              ॥ {data.auspicious.mantra} ॥
            </p>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E3DAC6] bg-white px-4 py-3 sm:px-7 dark:border-[#24322E] dark:bg-[#161F1D]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSpeak}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8CEBA] px-3.5 text-xs font-semibold text-[#17211F] hover:bg-[#F5EFE0] cursor-pointer dark:border-[#2C3A35] dark:text-[#F0ECE2] dark:hover:bg-white/10"
            >
              {speaking ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current text-[#C95B14]" />
                  <span>रोकें</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                  <span>सुनें</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8CEBA] px-3.5 text-xs font-semibold text-[#17211F] hover:bg-[#F5EFE0] cursor-pointer dark:border-[#2C3A35] dark:text-[#F0ECE2] dark:hover:bg-white/10"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1A4A43] dark:text-[#E2B459]" />
                  <span>कॉपी हो गया</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>कॉपी</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onOpenKundli && (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  onClose();
                  onOpenKundli();
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1A4A43]/30 px-3.5 text-xs font-semibold text-[#1A4A43] hover:bg-[#1A4A43]/5 cursor-pointer whitespace-nowrap dark:border-[#E2B459]/40 dark:text-[#E2B459] dark:hover:bg-[#E2B459]/10"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>जन्म कुंडली</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-[#F6F4EF] hover:bg-[#133833] cursor-pointer whitespace-nowrap dark:bg-[#E2B459] dark:text-[#101615]"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>शेयर करें</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

// ───────────────────────────────────────────────────────────────
// 3. PERSONALIZED DAILY RASHIFAL WIDGET FOR JANAM KUNDLI TAB
// ───────────────────────────────────────────────────────────────
interface DailyRashifalWidgetProps {
  savedProfiles: KundliInput[];
  activeReportName?: string;
  activeMoonRashiIndex?: number;
  onQuickSaveDob?: (dob: string) => void;
}

export const DailyRashifalWidget: React.FC<DailyRashifalWidgetProps> = ({
  savedProfiles,
  activeReportName,
  activeMoonRashiIndex,
  onQuickSaveDob,
}) => {
  const getProfileKey = (p: KundliInput): string => p.id ?? `${p.name}-${p.dob}`;
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(
    savedProfiles[0] ? getProfileKey(savedProfiles[0]) : null
  );
  const [quickDob, setQuickDob] = useState('1998-05-15');
  const [showAllModal, setShowAllModal] = useState(false);
  const [dateOffset, setDateOffset] = useState(0);

  useEffect(() => {
    if (savedProfiles.length === 0) {
      setSelectedProfileId(null);
      return;
    }
    const stillExists = savedProfiles.some((p) => getProfileKey(p) === selectedProfileId);
    if (!stillExists) {
      setSelectedProfileId(getProfileKey(savedProfiles[0]));
    }
  }, [savedProfiles, selectedProfileId]);

  const activeProfile = useMemo(
    () => savedProfiles.find((p) => getProfileKey(p) === selectedProfileId) ?? savedProfiles[0] ?? null,
    [savedProfiles, selectedProfileId]
  );

  const computedRashiIndex = useMemo(() => {
    if (typeof activeMoonRashiIndex === 'number') return activeMoonRashiIndex;
    if (activeProfile?.dob) return getMoonRashiIndexForProfile(activeProfile);
    return null;
  }, [activeMoonRashiIndex, activeProfile]);

  const effectiveRashiIndex = useMemo(() => {
    if (computedRashiIndex !== null) return computedRashiIndex;
    return getMoonRashiIndexForDob(quickDob);
  }, [computedRashiIndex, quickDob]);

  const targetDate = useMemo(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate() + dateOffset);
  }, [dateOffset]);

  const data = useMemo(
    () => getDailyRashifal(targetDate, effectiveRashiIndex),
    [effectiveRashiIndex, targetDate]
  );

  const displayName = activeReportName ?? activeProfile?.name;
  const {copied, speaking, handleCopy, handleShare, handleToggleSpeak, stopSpeaking} =
    useRashifalActions(data, displayName);

  // If user has no saved DOB profile yet AND no report open, invite them with a crisp DOB bar
  const hasSavedDob = computedRashiIndex !== null;

  return (
    <section
      aria-label="आपकी जन्म तिथि अनुसार दैनिक राशिफल"
      className="overflow-hidden rounded-3xl border border-[#DFD2B6] bg-[#FFFDF8] shadow-sm dark:border-[#24322E] dark:bg-[#17201E]"
    >
      {/* Rich Emerald & Gold Personal Header */}
      <div className="bg-[#163833] px-5 py-4 text-[#FAF5E8] sm:px-7 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E2B459] text-2xl font-bold text-[#101615]">
              {data.rashiSymbol}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wide text-[#E8C97E]">
                {hasSavedDob
                  ? `${displayName ? `${displayName} · ` : ''}आपकी जन्म राशि अनुसार दैनिक राशिफल`
                  : 'जन्म तिथि अनुसार दैनिक राशिफल'}
              </p>
              <h2 className="font-display truncate text-xl font-semibold sm:text-2xl">
                {data.rashiNameHi} राशि — {data.weekdayHi}, {data.dateLabelHi}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setDateOffset((d) => d - 1);
              }}
              aria-label="पिछला दिन"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#D4B574]/35 px-2.5 text-xs font-medium text-[#F5EFE0] hover:bg-white/10 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>कल</span>
            </button>
            {dateOffset !== 0 && (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setDateOffset(0);
                }}
                className="min-h-[38px] rounded-xl bg-[#E2B459] px-3 text-xs font-semibold text-[#101615] cursor-pointer"
              >
                आज
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setDateOffset((d) => d + 1);
              }}
              aria-label="अगला दिन"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#D4B574]/35 px-2.5 text-xs font-medium text-[#F5EFE0] hover:bg-white/10 cursor-pointer"
            >
              <span>अगला</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Multi-profile selector if user saved more than one DOB */}
        {savedProfiles.length > 1 && !activeReportName && (
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {savedProfiles.map((p) => {
              const pKey = getProfileKey(p);
              const active = activeProfile ? getProfileKey(activeProfile) === pKey : false;
              return (
                <button
                  key={pKey}
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setSelectedProfileId(pKey);
                  }}
                  className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E2B459] text-[#101615]'
                      : 'border border-[#D4B574]/30 text-[#E6E2D5] hover:bg-white/10'
                  }`}
                >
                  {p.name} ({p.dob})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="space-y-5 p-5 sm:p-7">
        {/* Quick DOB prompt when no profile has been saved yet */}
        {!hasSavedDob && (
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-[#E5D7B8] bg-[#FAF4E6] p-4 dark:border-[#323A30] dark:bg-[#1E2622]">
            <div className="min-w-[200px] flex-1 space-y-1">
              <p className="text-xs font-bold text-[#17211F] dark:text-[#F0ECE2]">
                अपनी सही जन्म तिथि जोड़ें और रोज़ व्यक्तिगत राशिफल पाएँ
              </p>
              <p className="text-[11px] text-[#5E6C68] dark:text-[#A5B4AE]">
                नीचे तारीख चुनें — हम आपकी चंद्र राशि स्वतः निकालकर सहेज लेंगे।
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={quickDob}
                onChange={(e) => setQuickDob(e.target.value)}
                aria-label="अपनी जन्म तिथि चुनें"
                className="min-h-[40px] rounded-xl border border-[#D8CEBA] bg-white px-3 text-xs tabular-nums text-[#17211F] dark:border-[#2C3A35] dark:bg-[#111817] dark:text-[#F0ECE2]"
              />
              {onQuickSaveDob && (
                <button
                  type="button"
                  onClick={() => onQuickSaveDob(quickDob)}
                  className="min-h-[40px] rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-[#F6F4EF] cursor-pointer whitespace-nowrap dark:bg-[#E2B459] dark:text-[#101615]"
                >
                  मेरी राशि सेव करें
                </button>
              )}
            </div>
          </div>
        )}

        {/* Daily Mood & Summary */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-bold text-[#8C5A1E] dark:text-[#E2B459]">
              {data.moodTitle}
            </p>
            <p className="text-xs text-[#5E6C68] dark:text-[#9EB0AA]">
              स्वामी: {data.rashiLord} · वार देव: {data.dayDeity}
              {activeProfile?.dob && hasSavedDob ? ` · जन्म: ${activeProfile.dob}` : ''}
            </p>
          </div>
          <p className="storybook-prose-hi text-[14.5px] leading-relaxed text-[#2F3D39] dark:text-[#D3DDD9]">
            {data.summary}
          </p>
        </div>

        {/* Side-by-side: Dress Color & Auspicious Highlights */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#ECE4D4] bg-[#FAF7F0] p-4 dark:border-[#24322E] dark:bg-[#121917]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#17211F] dark:text-[#F0ECE2]">
              <Shirt className="h-4 w-4 text-[#C95B14] dark:text-[#E2B459]" />
              <span>आज कौन सा कपड़ा पहनें</span>
            </div>
            <div className="mt-3 flex items-center gap-3.5">
              <div className="flex -space-x-2.5">
                <SwatchCircle hex={data.dressAdvice.primaryHex} size="lg" />
                <SwatchCircle hex={data.dressAdvice.accentHex} size="md" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#17211F] dark:text-[#F0ECE2]">
                  {data.dressAdvice.primaryColorName}
                </p>
                <p className="text-[11px] text-[#5E6C68] dark:text-[#9EB0AA]">
                  साथ में: {data.dressAdvice.accentColorName}
                </p>
                <p className="text-[11px] text-[#8B3B2B] dark:text-[#E6A38E]">
                  बचें: {data.dressAdvice.avoidColorName}
                </p>
              </div>
            </div>
            <p className="storybook-prose-hi mt-3 text-xs leading-relaxed text-[#3B4945] dark:text-[#C5CFCC]">
              {data.dressAdvice.garmentTip}
            </p>
          </div>

          <div className="rounded-2xl border border-[#ECE4D4] bg-[#FAF7F0] p-4 dark:border-[#24322E] dark:bg-[#121917]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#17211F] dark:text-[#F0ECE2]">
              <Sun className="h-4 w-4 text-[#C95B14] dark:text-[#E2B459]" />
              <span>आज क्या शुभ रहेगा</span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div>
                <dt className="text-[#6B7773] dark:text-[#96A6A1]">शुभ अंक</dt>
                <dd className="font-bold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                  {data.auspicious.luckyNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7773] dark:text-[#96A6A1]">शुभ दिशा</dt>
                <dd className="font-bold text-[#17211F] dark:text-[#F0ECE2]">
                  {data.auspicious.luckyDirection}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#6B7773] dark:text-[#96A6A1]">शुभ समय</dt>
                <dd className="font-semibold tabular-nums text-[#1A4A43] dark:text-[#E2B459]">
                  {data.auspicious.luckyTime}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#6B7773] dark:text-[#96A6A1]">शुभ कार्य</dt>
                <dd className="leading-snug text-[#2A3734] dark:text-[#D5DDD9]">
                  {data.auspicious.auspiciousAct}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Mini Ratings Row */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          <RatingBar label="करियर" value={data.ratings.career} />
          <RatingBar label="धन लाभ" value={data.ratings.wealth} tone="gold" />
          <RatingBar label="परिवार व प्रेम" value={data.ratings.love} />
          <RatingBar label="स्वास्थ्य" value={data.ratings.health} tone="gold" />
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE4D4] pt-4 dark:border-[#24322E]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSpeak}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] hover:bg-[#F5EFE0] cursor-pointer dark:border-[#2C3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
            >
              {speaking ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current text-[#C95B14]" />
                  <span>रोकें</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                  <span>सुनें</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] hover:bg-[#F5EFE0] cursor-pointer dark:border-[#2C3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1A4A43] dark:text-[#E2B459]" />
                  <span>कॉपी हो गया</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>कॉपी</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-3.5 text-xs font-semibold text-[#F6F4EF] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>शेयर</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setShowAllModal(true);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D9A74A]/60 bg-[#FFF8E8] px-3.5 text-xs font-semibold text-[#8C5A1E] hover:bg-[#FDF0CF] cursor-pointer whitespace-nowrap dark:border-[#E2B459]/40 dark:bg-[#232018] dark:text-[#E8C97E]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>सभी 12 राशियाँ देखें</span>
          </button>
        </div>
      </div>

      <RashifalModal
        open={showAllModal}
        initialDate={targetDate}
        initialRashiIndex={effectiveRashiIndex}
        onClose={() => setShowAllModal(false)}
      />
    </section>
  );
};
