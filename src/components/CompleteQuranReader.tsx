import React, {useCallback, useDeferredValue, useEffect, useMemo, useRef, useState} from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Check,
  Copy,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import {
  loadCompleteQuran,
  QURAN_ALL_JUZ,
  QURAN_ALL_SURAHS,
  type QuranFullSurah,
  QURAN_SAJDA_KEYS,
  QURAN_TOTAL_AYAHS,
  QURAN_TOTAL_SURAHS,
} from '../data/quranMeta';
import type {IslamicCardPayload} from './IbadatView';

const LAST_READ_KEY = 'lanternleaf:quranLastRead';
const PAGE_CHUNK_SIZE = 40;

interface LastReadState {
  surah: number;
  ayah: number;
}

interface CompleteQuranReaderProps {
  searchQuery: string;
  showSavedOnly: boolean;
  bookmarks: string[];
  toggleBookmark: (id: string) => void;
  speakingId: string | null;
  onToggleSpeak: (id: string, text: string) => void;
  onStopSpeak: () => void;
  copiedId: string | null;
  onCopy: (id: string, text: string) => Promise<void>;
  onShare: (id: string, title: string, text: string) => Promise<void>;
  proseSizeClass: string;
  arabicSizeClass: string;
  onCreateIslamicCard?: (payload: IslamicCardPayload) => void;
}

const QUICK_JUMPS: Array<{label: string; surah: number; ayah: number}> = [
  {label: 'अल-फ़ातिहा', surah: 1, ayah: 1},
  {label: 'आयतुल कुर्सी', surah: 2, ayah: 255},
  {label: 'यासीन', surah: 36, ayah: 1},
  {label: 'अर-रहमान', surah: 55, ayah: 1},
  {label: 'अल-मुल्क', surah: 67, ayah: 1},
  {label: 'अल-इख़्लास', surah: 112, ayah: 1},
  {label: 'अल-फ़लक़', surah: 113, ayah: 1},
  {label: 'अन-नास', surah: 114, ayah: 1},
];

function loadLastRead(): LastReadState | null {
  try {
    const raw = window.localStorage.getItem(LAST_READ_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastReadState>;
    if (
      typeof parsed.surah === 'number' &&
      parsed.surah >= 1 &&
      parsed.surah <= QURAN_TOTAL_SURAHS &&
      typeof parsed.ayah === 'number' &&
      parsed.ayah >= 1
    ) {
      return {surah: parsed.surah, ayah: parsed.ayah};
    }
    return null;
  } catch {
    return null;
  }
}

function saveLastRead(state: LastReadState): void {
  try {
    window.localStorage.setItem(LAST_READ_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage error
  }
}

export const CompleteQuranReader: React.FC<CompleteQuranReaderProps> = ({
  searchQuery,
  showSavedOnly,
  bookmarks,
  toggleBookmark,
  speakingId,
  onToggleSpeak,
  onStopSpeak,
  copiedId,
  onCopy,
  onShare,
  proseSizeClass,
  arabicSizeClass,
  onCreateIslamicCard,
}) => {
  const [quranMap, setQuranMap] = useState<Map<number, QuranFullSurah> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [navMode, setNavMode] = useState<'surah' | 'juz'>('surah');
  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(1);
  const [targetAyah, setTargetAyah] = useState<number | null>(null);
  const [rangeStart, setRangeStart] = useState<number>(0); // 0-indexed ayah offset
  const [rangeEnd, setRangeEnd] = useState<number>(PAGE_CHUNK_SIZE);
  const [jumpInput, setJumpInput] = useState('');
  const [showTranslit, setShowTranslit] = useState(true);
  const [showHindi, setShowHindi] = useState(true);
  const [lastRead, setLastRead] = useState<LastReadState | null>(() => loadLastRead());

  const deferredSearch = useDeferredValue(searchQuery);
  const ayahRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const fetchQuran = useCallback(() => {
    setIsLoading(true);
    setLoadError(null);
    loadCompleteQuran()
      .then((map) => {
        setQuranMap(map);
        setIsLoading(false);
      })
      .catch(() => {
        setLoadError('संपूर्ण क़ुरआन डेटा लोड नहीं हो सका। कृपया पुनः प्रयास करें।');
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchQuran();
  }, [fetchQuran]);

  const activeMeta = useMemo(
    () => QURAN_ALL_SURAHS.find((s) => s.number === selectedSurahNum) ?? QURAN_ALL_SURAHS[0],
    [selectedSurahNum]
  );

  const activeFullSurah = useMemo(
    () => quranMap?.get(activeMeta.number) ?? null,
    [quranMap, activeMeta.number]
  );

  const jumpToSurahAyah = useCallback(
    (surahNum: number, ayahNum = 1) => {
      const meta = QURAN_ALL_SURAHS.find((s) => s.number === surahNum);
      if (!meta) return;
      const safeAyah = Math.max(1, Math.min(meta.totalAyahs, ayahNum));
      onStopSpeak();
      setSelectedSurahNum(meta.number);
      const zeroIdx = safeAyah - 1;
      const chunkStart = Math.max(0, Math.floor(zeroIdx / PAGE_CHUNK_SIZE) * PAGE_CHUNK_SIZE);
      setRangeStart(chunkStart);
      setRangeEnd(Math.min(meta.totalAyahs, chunkStart + PAGE_CHUNK_SIZE));
      setTargetAyah(safeAyah);
      const nextLastRead = {surah: meta.number, ayah: safeAyah};
      setLastRead(nextLastRead);
      saveLastRead(nextLastRead);
    },
    [onStopSpeak]
  );

  // Scroll highlighted ayah smoothly into view after switching/paginating
  useEffect(() => {
    if (targetAyah === null || !activeFullSurah) return;
    const key = `${activeMeta.number}:${targetAyah}`;
    const timer = window.setTimeout(() => {
      const el = ayahRefs.current.get(key);
      if (el) {
        el.scrollIntoView({behavior: 'smooth', block: 'center'});
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [targetAyah, activeMeta.number, activeFullSurah, rangeStart]);

  // Parse direct reference query like "2:255" or "36"
  const parsedRef = useMemo(() => {
    const raw = deferredSearch.trim();
    const match = raw.match(/^(\d{1,3})\s*[:।/.\-]\s*(\d{1,3})$/);
    if (!match) return null;
    const sNum = Number(match[1]);
    const aNum = Number(match[2]);
    const meta = QURAN_ALL_SURAHS.find((s) => s.number === sNum);
    if (!meta || aNum < 1 || aNum > meta.totalAyahs) return null;
    return {surah: sNum, ayah: aNum, meta};
  }, [deferredSearch]);

  // Filtered Surahs for sidebar
  const filteredSurahs = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return QURAN_ALL_SURAHS.filter((s) => {
      if (showSavedOnly) {
        const hasSurahSaved = bookmarks.includes(`surah-${s.number}`);
        const hasAyahSaved = bookmarks.some((b) => b.startsWith(`ayah-${s.number}:`));
        if (!hasSurahSaved && !hasAyahSaved) return false;
      }
      if (!q) return true;
      if (String(s.number) === q) return true;
      if (parsedRef && s.number === parsedRef.surah) return true;
      return (
        s.titleHi.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.meaningEn.toLowerCase().includes(q) ||
        s.titleAr.includes(q) ||
        s.revelationType.includes(q)
      );
    });
  }, [bookmarks, deferredSearch, parsedRef, showSavedOnly]);

  // Full-text Ayah search across ALL 6,236 ayahs when query length >= 2
  const ayahSearchHits = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    if (!quranMap || q.length < 2 || parsedRef || /^\d+$/.test(q)) return [];
    const hits: Array<{surah: number; ayah: number; ar: string; hi: string; tr: string}> = [];
    for (const meta of QURAN_ALL_SURAHS) {
      const full = quranMap.get(meta.number);
      if (!full) continue;
      for (let i = 0; i < full.a.length; i++) {
        const [ar, hi, tr] = full.a[i];
        if (hi.toLowerCase().includes(q) || tr.toLowerCase().includes(q) || ar.includes(q)) {
          hits.push({surah: meta.number, ayah: i + 1, ar, hi, tr});
          if (hits.length >= 20) return hits;
        }
      }
    }
    return hits;
  }, [deferredSearch, parsedRef, quranMap]);

  // Saved individual ayahs list for quick jumping
  const savedAyahRefs = useMemo(() => {
    if (!showSavedOnly) return [];
    const list: Array<{surah: number; ayah: number; key: string}> = [];
    for (const bm of bookmarks) {
      const m = bm.match(/^ayah-(\d+):(\d+)$/);
      if (m) {
        list.push({surah: Number(m[1]), ayah: Number(m[2]), key: bm});
      }
    }
    return list;
  }, [bookmarks, showSavedOnly]);

  const visibleAyahSlice = useMemo(() => {
    if (!activeFullSurah) return [];
    return activeFullSurah.a.slice(rangeStart, rangeEnd).map((tuple, idx) => ({
      ayahNum: rangeStart + idx + 1,
      ar: tuple[0],
      hi: tuple[1],
      tr: tuple[2],
    }));
  }, [activeFullSurah, rangeStart, rangeEnd]);

  const handleJumpFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(jumpInput.trim());
    if (!Number.isFinite(num) || num < 1 || num > activeMeta.totalAyahs) return;
    jumpToSurahAyah(activeMeta.number, Math.floor(num));
    setJumpInput('');
  };

  const handleSpeakRange = () => {
    const surahSpeakId = `surah-${activeMeta.number}`;
    if (speakingId === surahSpeakId) {
      onStopSpeak();
      return;
    }
    // Keep TTS payload under Android utterance limit (~3,500 chars)
    let spoken = `${activeMeta.titleHi}। `;
    for (const item of visibleAyahSlice) {
      const part = `आयत ${item.ayahNum}: ${item.hi} `;
      if (spoken.length + part.length > 3400) break;
      spoken += part;
    }
    onToggleSpeak(surahSpeakId, spoken);
  };

  const surahSavedKey = `surah-${activeMeta.number}`;
  const isSurahSaved = bookmarks.includes(surahSavedKey);
  const lastReadMeta = lastRead
    ? QURAN_ALL_SURAHS.find((s) => s.number === lastRead.surah)
    : null;

  return (
    <div className="space-y-4">
      {/* Compact Stats & Quick Jump Bar */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3.5 shadow-xs sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
            संपूर्ण क़ुरआन मजीद · {QURAN_TOTAL_SURAHS} सूरह · 30 पारे ·{' '}
            {QURAN_TOTAL_AYAHS.toLocaleString('en-IN')} आयतें (ऑफ़लाइन)
          </p>
          {lastRead && lastReadMeta && (
            <button
              type="button"
              onClick={() => jumpToSurahAyah(lastRead.surah, lastRead.ayah)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#FAF5E9] px-3 text-xs font-semibold text-[#7C5220] hover:bg-[#F2E6CB] cursor-pointer dark:bg-[#242016] dark:text-[#E2B459]"
            >
              <span>
                जारी रखें: {lastReadMeta.titleHi} · {lastRead.ayah}
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {QUICK_JUMPS.map((qj) => (
            <button
              key={`${qj.surah}-${qj.ayah}`}
              type="button"
              onClick={() => jumpToSurahAyah(qj.surah, qj.ayah)}
              className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                activeMeta.number === qj.surah && (qj.ayah === 1 || targetAyah === qj.ayah)
                  ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                  : 'border border-[var(--app-border)] bg-[var(--app-bg)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {qj.label}
            </button>
          ))}
        </div>
      </div>

      {/* Direct Reference Match Banner (e.g. "2:255") */}
      {parsedRef && (
        <button
          type="button"
          onClick={() => jumpToSurahAyah(parsedRef.surah, parsedRef.ayah)}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#D4B574]/60 bg-[#FAF5E9] px-4 py-3 text-left text-xs font-semibold text-[#6F4613] hover:bg-[#F2E6CB] cursor-pointer dark:border-[#4F4023] dark:bg-[#242016] dark:text-[#E2B459]"
        >
          <span>
            सीधे जाएँ: सूरह {parsedRef.meta.number} ({parsedRef.meta.titleHi}) · आयत{' '}
            {parsedRef.ayah}
          </span>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </button>
      )}

      {/* Full-Text Ayah Search Hits */}
      {ayahSearchHits.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
          <p className="text-xs font-bold text-[var(--app-ink)]">
            आयतों में मिले परिणाम ({ayahSearchHits.length}
            {ayahSearchHits.length === 20 ? '+' : ''})
          </p>
          <div className="grid max-h-[260px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {ayahSearchHits.map((hit) => {
              const sMeta = QURAN_ALL_SURAHS[hit.surah - 1];
              return (
                <button
                  key={`${hit.surah}:${hit.ayah}`}
                  type="button"
                  onClick={() => jumpToSurahAyah(hit.surah, hit.ayah)}
                  className="rounded-xl border border-[var(--app-border)] p-2.5 text-left transition-colors hover:border-[#1A4A43] hover:bg-black/[0.02] cursor-pointer dark:hover:border-[#E2B459]"
                >
                  <p className="text-[11px] font-bold text-[#1A4A43] dark:text-[#E2B459]">
                    {sMeta.titleHi} ({hit.surah}:{hit.ayah})
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--app-muted)]">{hit.hi}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Saved Individual Ayahs Strip */}
      {showSavedOnly && savedAyahRefs.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3">
          <span className="mr-1 text-xs font-semibold text-[var(--app-muted)]">सहेजी आयतें:</span>
          {savedAyahRefs.map((ref) => {
            const sMeta = QURAN_ALL_SURAHS[ref.surah - 1];
            if (!sMeta) return null;
            return (
              <button
                key={ref.key}
                type="button"
                onClick={() => jumpToSurahAyah(ref.surah, ref.ayah)}
                className="min-h-[32px] rounded-lg border border-[#D4B574]/50 bg-[#FAF5E9] px-2.5 text-xs font-semibold text-[#7C5220] hover:bg-[#F2E6CB] cursor-pointer dark:border-[#4F4023] dark:bg-[#242016] dark:text-[#E2B459]"
              >
                {sMeta.titleHi} {ref.surah}:{ref.ayah}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Split: 114 Surah / 30 Para Sidebar + Complete Reader */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="space-y-2.5 lg:col-span-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1">
            <button
              type="button"
              onClick={() => setNavMode('surah')}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                navMode === 'surah'
                  ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                  : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              सूरह ({filteredSurahs.length})
            </button>
            <button
              type="button"
              onClick={() => setNavMode('juz')}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                navMode === 'juz'
                  ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                  : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              पारा / जुज़ (30)
            </button>
          </div>

          {navMode === 'surah' ? (
            <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1 lg:max-h-[760px]">
              {filteredSurahs.map((surah) => {
                const isSelected = surah.number === activeMeta.number;
                const isSaved = bookmarks.includes(`surah-${surah.number}`);
                return (
                  <button
                    key={surah.number}
                    type="button"
                    onClick={() => jumpToSurahAyah(surah.number, 1)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#1A4A43] bg-[#1A4A43] text-[#F6F4EF] shadow-xs dark:border-[#E2B459] dark:bg-[#1E3B35] dark:text-[#F6F4EF]'
                        : 'border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-ink)] hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold tabular-nums ${
                          isSelected
                            ? 'bg-[#E2B459] text-[#101615]'
                            : 'bg-[#ECE8DF] text-[#1A4A43] dark:bg-[#23322E] dark:text-[#E2B459]'
                        }`}
                      >
                        {surah.number}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{surah.titleHi}</p>
                        <p
                          className={`truncate text-[11px] ${
                            isSelected ? 'text-[#D6E6E0]' : 'text-[var(--app-muted)]'
                          }`}
                        >
                          {surah.revelationType} · {surah.totalAyahs} आयत · पारा{' '}
                          {surah.juzList[0]}
                          {surah.juzList.length > 1
                            ? `–${surah.juzList[surah.juzList.length - 1]}`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-0.5">
                      <span
                        dir="rtl"
                        lang="ar"
                        className={`text-sm font-medium ${
                          isSelected ? 'text-[#E8C97E]' : 'text-[#1A4A43] dark:text-[#E2B459]'
                        }`}
                      >
                        {surah.titleAr.replace('سُورَةُ ', '')}
                      </span>
                      {isSaved && (
                        <Bookmark className="h-3.5 w-3.5 text-[#E2B459]" fill="currentColor" />
                      )}
                    </div>
                  </button>
                );
              })}
              {filteredSurahs.length === 0 && (
                <p className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-6 text-center text-xs text-[var(--app-muted)]">
                  कोई मेल खाने वाली सूरह नहीं मिली।
                </p>
              )}
            </div>
          ) : (
            <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1 lg:max-h-[760px]">
              {QURAN_ALL_JUZ.map((juz) => {
                const startMeta = QURAN_ALL_SURAHS[juz.startSurah - 1];
                const isSelected =
                  activeMeta.number === juz.startSurah &&
                  (targetAyah === juz.startAyah ||
                    (juz.startAyah === 1 && targetAyah === null));
                return (
                  <button
                    key={juz.juz}
                    type="button"
                    onClick={() => jumpToSurahAyah(juz.startSurah, juz.startAyah)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#1A4A43] bg-[#1A4A43] text-[#F6F4EF] shadow-xs dark:border-[#E2B459] dark:bg-[#1E3B35]'
                        : 'border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-ink)] hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold tabular-nums ${
                          isSelected
                            ? 'bg-[#E2B459] text-[#101615]'
                            : 'bg-[#ECE8DF] text-[#1A4A43] dark:bg-[#23322E] dark:text-[#E2B459]'
                        }`}
                      >
                        {juz.juz}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          पारा {juz.juz} · {juz.nameHi}
                        </p>
                        <p
                          className={`truncate text-[11px] ${
                            isSelected ? 'text-[#D6E6E0]' : 'text-[var(--app-muted)]'
                          }`}
                        >
                          {startMeta.titleHi} ({juz.startSurah}:{juz.startAyah})
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 opacity-60" />
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Active Surah Reader */}
        <article className="space-y-4 rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5 shadow-xs sm:p-7 lg:col-span-8">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--app-border)] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                सूरह {activeMeta.number} / {QURAN_TOTAL_SURAHS} · {activeMeta.revelationType} · कुल{' '}
                {activeMeta.totalAyahs} आयतें · पारा {activeMeta.juzList.join(', ')}
              </p>
              <h2 className="font-display text-2xl font-semibold text-[var(--app-ink)]">
                सूरह {activeMeta.titleHi}
              </h2>
              <p className="text-xs text-[var(--app-muted)]">
                {activeMeta.titleEn} · {activeMeta.meaningEn}
              </p>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="text-2xl font-semibold text-[#1A4A43] dark:text-[#E2B459]"
            >
              {activeMeta.titleAr}
            </p>
          </header>

          {/* Reader Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!activeFullSurah}
                onClick={handleSpeakRange}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-[#F6F4EF] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
              >
                {speakingId === surahSavedKey ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>रोकें</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    <span>
                      {activeMeta.totalAyahs > PAGE_CHUNK_SIZE
                        ? `आयत ${rangeStart + 1}–${rangeEnd} सुनें`
                        : 'पूरी सूरह सुनें'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleBookmark(surahSavedKey)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--app-border)] px-3 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
              >
                <Bookmark className="h-4 w-4" fill={isSurahSaved ? 'currentColor' : 'none'} />
                <span>{isSurahSaved ? 'सहेजी गई' : 'सूरह सहेजें'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTranslit((v) => !v)}
                className={`min-h-[40px] rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                  showTranslit
                    ? 'border-[#1A4A43]/40 bg-[#EBF3F0] text-[#1A4A43] dark:border-[#E2B459]/40 dark:bg-[#22332F] dark:text-[#8FD1C4]'
                    : 'border-[var(--app-border)] text-[var(--app-muted)]'
                }`}
              >
                उच्चारण
              </button>

              <button
                type="button"
                onClick={() => setShowHindi((v) => !v)}
                className={`min-h-[40px] rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                  showHindi
                    ? 'border-[#1A4A43]/40 bg-[#EBF3F0] text-[#1A4A43] dark:border-[#E2B459]/40 dark:bg-[#22332F] dark:text-[#8FD1C4]'
                    : 'border-[var(--app-border)] text-[var(--app-muted)]'
                }`}
              >
                हिंदी अर्थ
              </button>
            </div>

            {/* Direct Ayah Jump Input */}
            <form onSubmit={handleJumpFormSubmit} className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={activeMeta.totalAyahs}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                placeholder={`आयत (1–${activeMeta.totalAyahs})`}
                className="min-h-[38px] w-28 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-2.5 text-xs text-[var(--app-ink)] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:focus:ring-[#E2B459]"
              />
              <button
                type="submit"
                className="min-h-[38px] rounded-xl border border-[var(--app-border)] px-3 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
              >
                जाएँ
              </button>
            </form>
          </div>

          {/* Loading / Error States */}
          {isLoading && (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[#1A4A43] dark:text-[#E2B459]" />
              <p className="text-sm font-medium text-[var(--app-muted)]">
                संपूर्ण क़ुरआन मजीद (114 सूरह · 6,236 आयतें) लोड हो रहा है...
              </p>
            </div>
          )}

          {loadError && !isLoading && (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50/70 p-6 text-center dark:border-red-900/50 dark:bg-red-950/30">
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">{loadError}</p>
              <button
                type="button"
                onClick={fetchQuran}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-white cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>पुनः प्रयास करें</span>
              </button>
            </div>
          )}

          {/* Complete Ayah Stream */}
          {!isLoading && !loadError && activeFullSurah && (
            <>
              {/* Traditional Bismillah Header (Surah 2–114 except Surah 9 At-Tawbah) */}
              {activeMeta.number !== 1 && activeMeta.number !== 9 && rangeStart === 0 && (
                <div className="rounded-2xl border border-[#D4B574]/40 bg-[#FAF5E9]/70 px-4 py-4 text-center dark:border-[#4F4023]/70 dark:bg-[#221F16]">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="text-2xl font-medium text-[#1A4A43] dark:text-[#E8C97E] sm:text-3xl"
                  >
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[#7C5220] dark:text-[#C8B27C]">
                    अल्लाह के नाम से जो रहमान व रहीम है
                  </p>
                </div>
              )}

              {/* Range indicator for long surahs */}
              {activeMeta.totalAyahs > PAGE_CHUNK_SIZE && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--app-muted)]">
                  <span className="tabular-nums font-medium">
                    आयत {rangeStart + 1} से {rangeEnd} तक (कुल {activeMeta.totalAyahs})
                  </span>
                  <div className="flex items-center gap-2">
                    {rangeStart > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRangeStart((p) => Math.max(0, p - PAGE_CHUNK_SIZE));
                          setTargetAyah(null);
                        }}
                        className="rounded-lg border border-[var(--app-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer"
                      >
                        पिछली {PAGE_CHUNK_SIZE} आयतें
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRangeStart(0);
                        setRangeEnd(activeMeta.totalAyahs);
                        setTargetAyah(null);
                      }}
                      className="rounded-lg border border-[var(--app-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer"
                    >
                      सभी {activeMeta.totalAyahs} एक साथ देखें
                    </button>
                  </div>
                </div>
              )}

              <div className="divide-y divide-[var(--app-border)]">
                {visibleAyahSlice.map((v) => {
                  const ayahKey = `${activeMeta.number}:${v.ayahNum}`;
                  const vid = `ayah-${ayahKey}`;
                  const isSaved = bookmarks.includes(vid);
                  const isHighlighted = targetAyah === v.ayahNum;
                  const isSajda = QURAN_SAJDA_KEYS.has(ayahKey);
                  const verseText = `सूरह ${activeMeta.titleHi} (${ayahKey})\n\n${v.ar}\n${v.tr}\n\nअर्थ: ${v.hi}\n— Lanternleaf`;

                  return (
                    <div
                      key={vid}
                      ref={(el) => {
                        if (el) ayahRefs.current.set(ayahKey, el);
                        else ayahRefs.current.delete(ayahKey);
                      }}
                      className={`space-y-3 rounded-2xl px-2 py-5 transition-colors first:pt-2 ${
                        isHighlighted ? 'bg-[#FAF5E9]/85 ring-1 ring-[#D4B574] dark:bg-[#252116]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex shrink-0 flex-col items-start gap-1.5">
                          <span className="flex h-7 min-w-[32px] items-center justify-center rounded-lg bg-[#FAF5E9] px-2 text-xs font-bold tabular-nums text-[#8C5A1E] dark:bg-[#22302C] dark:text-[#E2B459]">
                            {v.ayahNum}
                          </span>
                          {isSajda && (
                            <span className="rounded-md bg-[#EBF3F0] px-1.5 py-0.5 text-[10px] font-bold text-[#1A4A43] dark:bg-[#1E3B35] dark:text-[#8FD1C4]">
                              सजदा
                            </span>
                          )}
                        </div>
                        <p
                          dir="rtl"
                          lang="ar"
                          className={`flex-1 text-right font-medium text-[#17211F] dark:text-[#F4EFE4] ${arabicSizeClass}`}
                        >
                          {v.ar}
                        </p>
                      </div>

                      {showTranslit && (
                        <p className="text-[13px] font-medium leading-relaxed text-[#1A4A43] dark:text-[#88C6BA]">
                          {v.tr}
                        </p>
                      )}

                      {showHindi && (
                        <p className={`storybook-prose-hi text-[var(--app-ink)] ${proseSizeClass}`}>
                          {v.hi}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSpeak(vid, `आयत ${v.ayahNum}: ${v.hi}`)
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--app-border)] px-2.5 text-xs font-medium text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                        >
                          {speakingId === vid ? (
                            <Square className="h-3 w-3 fill-current" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                          <span>{speakingId === vid ? 'रोकें' : 'सुनें'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            toggleBookmark(vid);
                            const nextLastRead = {surah: activeMeta.number, ayah: v.ayahNum};
                            setLastRead(nextLastRead);
                            saveLastRead(nextLastRead);
                          }}
                          className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-xs font-medium cursor-pointer ${
                            isSaved
                              ? 'border-[#D4B574] bg-[#FAF5E9] text-[#7C5220] dark:bg-[#242016] dark:text-[#E2B459]'
                              : 'border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isSaved ? 'currentColor' : 'none'}
                          />
                          <span>{isSaved ? 'सहेजी' : 'सहेजें'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void onCopy(vid, verseText)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--app-border)] px-2.5 text-xs font-medium text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                        >
                          {copiedId === vid ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>कॉपी</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void onShare(vid, `सूरह ${activeMeta.titleHi} (${ayahKey})`, verseText)
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--app-border)] px-2.5 text-xs font-medium text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          <span>शेयर</span>
                        </button>

                        {onCreateIslamicCard && (
                          <button
                            type="button"
                            onClick={() =>
                              onCreateIslamicCard({
                                id: vid,
                                title: `सूरह ${activeMeta.titleHi} · आयत ${v.ayahNum}`,
                                message: `${v.ar}\n\n${v.hi}`,
                                footerTag: `क़ुरआन मजीद · ${ayahKey}`,
                              })
                            }
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D4B574]/50 bg-[#FAF5E9] px-2.5 text-xs font-medium text-[#7C5220] hover:bg-[#F3E9D2] cursor-pointer dark:border-[#4F4023] dark:bg-[#242016] dark:text-[#E2B459]"
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span>कार्ड बनाएँ</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Load More Ayahs Button */}
              {rangeEnd < activeMeta.totalAyahs && (
                <button
                  type="button"
                  onClick={() => {
                    const nextEnd = Math.min(activeMeta.totalAyahs, rangeEnd + PAGE_CHUNK_SIZE);
                    setRangeEnd(nextEnd);
                    const nextLast = {surah: activeMeta.number, ayah: rangeEnd + 1};
                    setLastRead(nextLast);
                    saveLastRead(nextLast);
                  }}
                  className="min-h-[44px] w-full rounded-xl bg-[#1A4A43] text-xs font-semibold text-[#F6F4EF] transition-opacity hover:opacity-90 cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                >
                  अगली {Math.min(PAGE_CHUNK_SIZE, activeMeta.totalAyahs - rangeEnd)} आयतें दिखाएँ (
                  {activeMeta.totalAyahs - rangeEnd} बाकी)
                </button>
              )}

              {/* Prev / Next Surah Footer Navigation */}
              <div className="grid grid-cols-2 gap-3 border-t border-[var(--app-border)] pt-4">
                <button
                  type="button"
                  disabled={activeMeta.number <= 1}
                  onClick={() => jumpToSurahAyah(activeMeta.number - 1, 1)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--app-border)] px-3 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 disabled:opacity-40 cursor-pointer dark:hover:bg-white/10"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {activeMeta.number > 1
                      ? QURAN_ALL_SURAHS[activeMeta.number - 2].titleHi
                      : 'पहली सूरह'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={activeMeta.number >= QURAN_TOTAL_SURAHS}
                  onClick={() => jumpToSurahAyah(activeMeta.number + 1, 1)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--app-border)] px-3 text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 disabled:opacity-40 cursor-pointer dark:hover:bg-white/10"
                >
                  <span className="truncate">
                    {activeMeta.number < QURAN_TOTAL_SURAHS
                      ? QURAN_ALL_SURAHS[activeMeta.number].titleHi
                      : 'आख़िरी सूरह'}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
};
