import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  Copy,
  Image as ImageIcon,
  ScrollText,
  Search,
  Share2,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  EARLIER_SCRIPTURES_META,
  EARLIER_SCRIPTURES_PASSAGES,
  type EarlierScriptureKey,
  HADITH_CATEGORIES,
  HADITH_COLLECTION,
  type HadithCategory,
  HADITH_MANUSCRIPT_ART_PATH,
  ISLAMIC_ALLAH_LOGO_PATH,
  QURAN_HERO_BANNER_PATH,
} from '../data/islamicData';
import {CompleteQuranReader} from './CompleteQuranReader';
import {speakText, stopSpeech} from '../lib/speech';

export interface IslamicCardPayload {
  id: string;
  title: string;
  message: string;
  footerTag: string;
}

interface IbadatViewProps {
  onCreateIslamicCard?: (payload: IslamicCardPayload) => void;
}

type IbadatTab = 'quran' | 'hadith' | 'scriptures';

const BOOKMARKS_KEY = 'lanternleaf:islamicBookmarks';

function loadIslamicBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveIslamicBookmarks(ids: string[]): void {
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage error
  }
}

export const IbadatView: React.FC<IbadatViewProps> = ({onCreateIslamicCard}) => {
  const [activeTab, setActiveTab] = useState<IbadatTab>('quran');
  const [selectedHadithCat, setSelectedHadithCat] = useState<'सभी' | HadithCategory>('सभी');
  const [selectedScripture, setSelectedScripture] = useState<EarlierScriptureKey>('taurat');
  const [searchQuery, setSearchQuery] = useState('');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadIslamicBookmarks());
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      saveIslamicBookmarks(next);
      return next;
    });
  }, []);

  const handleToggleSpeak = useCallback(
    (id: string, text: string) => {
      if (speakingId === id) {
        stopSpeech();
        setSpeakingId(null);
        return;
      }
      stopSpeech();
      setSpeakingId(id);
      const ok = speakText(text, {
        fallbackLang: 'hi-IN',
        onEnd: () => setSpeakingId(null),
        onError: () => setSpeakingId(null),
      });
      if (!ok) setSpeakingId(null);
    },
    [speakingId]
  );

  const handleCopy = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }, []);

  const handleShare = useCallback(
    async (id: string, title: string, text: string) => {
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({title, text});
          return;
        } catch {
          // User cancelled
        }
      }
      await handleCopy(id, text);
    },
    [handleCopy]
  );

  const handleStopSpeak = useCallback(() => {
    stopSpeech();
    setSpeakingId(null);
  }, []);

  const filteredHadiths = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HADITH_COLLECTION.filter((h) => {
      if (selectedHadithCat !== 'सभी' && h.category !== selectedHadithCat) return false;
      if (showSavedOnly && !bookmarks.includes(`hadith-${h.id}`)) return false;
      if (!q) return true;
      return (
        h.titleHi.toLowerCase().includes(q) ||
        h.translationHi.toLowerCase().includes(q) ||
        h.source.toLowerCase().includes(q) ||
        h.category.toLowerCase().includes(q)
      );
    });
  }, [bookmarks, searchQuery, selectedHadithCat, showSavedOnly]);

  const filteredScriptures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EARLIER_SCRIPTURES_PASSAGES.filter((p) => {
      if (p.scripture !== selectedScripture) return false;
      if (showSavedOnly && !bookmarks.includes(`scr-${p.id}`)) return false;
      if (!q) return true;
      return (
        p.chapterTitleHi.toLowerCase().includes(q) ||
        p.headingHi.toLowerCase().includes(q) ||
        p.textHi.toLowerCase().includes(q)
      );
    });
  }, [bookmarks, searchQuery, selectedScripture, showSavedOnly]);

  const proseSizeClass =
    fontScale === 'sm'
      ? 'text-[13.5px] leading-relaxed'
      : fontScale === 'lg'
        ? 'text-[18px] leading-[1.9]'
        : 'text-[15.5px] leading-[1.8]';

  const arabicSizeClass =
    fontScale === 'sm'
      ? 'text-xl leading-[2.0]'
      : fontScale === 'lg'
        ? 'text-[28px] leading-[2.25]'
        : 'text-2xl leading-[2.15]';

  const scriptureMeta = EARLIER_SCRIPTURES_META[selectedScripture];

  return (
    <div className="space-y-6 pb-24 md:pb-12">
      {/* Sacred Islamic Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-[#133833] text-[#F6F4EF] shadow-md ring-1 ring-[#D4B574]/30">
        <img
          src={activeTab === 'hadith' ? HADITH_MANUSCRIPT_ART_PATH : QURAN_HERO_BANNER_PATH}
          alt="Islamic Sacred Books"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2925]/95 via-[#133833]/88 to-[#133833]/65" />

        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <img
              src={ISLAMIC_ALLAH_LOGO_PATH}
              alt="Allah Emblem"
              className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-[#E2B459]/75 shadow-md sm:h-20 sm:w-20"
            />
            <div className="space-y-1">
              <p
                className="text-base font-medium text-[#E8C97E] sm:text-lg"
                dir="rtl"
                lang="ar"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <h1 className="font-display text-2xl font-semibold leading-tight text-white sm:text-3xl">
                इबादत व आसमानी किताबें
              </h1>
              <p className="max-w-xl text-xs leading-relaxed text-[#D8E6E1] sm:text-sm">
                संपूर्ण क़ुरआन मजीद (114 सूरह · 30 पारे · 6,236 आयतें), हदीस शरीफ़ और तौरत • ज़बूर • इंजील — हिंदी अनुवाद व ऑडियो (सुनें) के साथ ऑफ़लाइन उपलब्ध।
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-[#D4B574]/40 bg-black/25 p-1">
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontScale(sz)}
                  className={`min-h-[34px] min-w-[38px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer ${
                    fontScale === sz
                      ? 'bg-[#E2B459] text-[#101615]'
                      : 'text-[#E8EFEA] hover:bg-white/10'
                  }`}
                >
                  {sz === 'sm' ? 'अ-' : sz === 'md' ? 'अ' : 'अ+'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Primary 3-Section Switcher: 1. Quran  2. Hadith  3. Taurat • Zabur • Injeel */}
      <div
        role="tablist"
        aria-label="Islamic Sacred Collections"
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1.5 shadow-xs"
      >
        {(
          [
            {id: 'quran', label: '1. क़ुरआन मजीद', short: 'क़ुरआन', icon: BookOpen},
            {id: 'hadith', label: '2. हदीस शरीफ़', short: 'हदीस', icon: ScrollText},
            {
              id: 'scriptures',
              label: '3. तौरत • ज़बूर • इंजील',
              short: 'तौरत • ज़बूर',
              icon: BookOpen,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                stopSpeech();
                setSpeakingId(null);
                setActiveTab(tab.id);
                setSearchQuery('');
                setShowSavedOnly(false);
              }}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-center text-[11px] font-semibold transition-colors cursor-pointer sm:flex-row sm:gap-2 sm:text-sm ${
                active
                  ? 'bg-[#1A4A43] text-[#F6F4EF] shadow-xs dark:bg-[#E2B459] dark:text-[#101615]'
                  : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden leading-tight">{tab.short}</span>
            </button>
          );
        })}
      </div>

      {/* Shared Search + Saved Filter Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'quran'
                ? 'सूरह नाम, नंबर, 2:255 या कोई भी आयत खोजें...'
                : activeTab === 'hadith'
                  ? 'हदीस या विषय खोजें...'
                  : 'तौरत, ज़बूर या इंजील में खोजें...'
            }
            className="min-h-[44px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] pl-10 pr-9 text-sm text-[var(--app-ink)] placeholder-[var(--app-muted)] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:focus:ring-[#E2B459]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="खोज साफ़ करें"
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowSavedOnly((prev) => !prev)}
          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition-colors cursor-pointer ${
            showSavedOnly
              ? 'border-[#1A4A43] bg-[#1A4A43] text-white dark:border-[#E2B459] dark:bg-[#E2B459] dark:text-[#101615]'
              : 'border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-ink)] hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          <Bookmark className="h-4 w-4" fill={showSavedOnly ? 'currentColor' : 'none'} />
          <span>सहेजे गए ({bookmarks.length})</span>
        </button>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: COMPLETE QURAN MAJEED (114 Surahs · 30 Paras · 6,236 Ayahs)*/}
      {/* ================================================================= */}
      {activeTab === 'quran' && (
        <CompleteQuranReader
          searchQuery={searchQuery}
          showSavedOnly={showSavedOnly}
          bookmarks={bookmarks}
          toggleBookmark={toggleBookmark}
          speakingId={speakingId}
          onToggleSpeak={handleToggleSpeak}
          onStopSpeak={handleStopSpeak}
          copiedId={copiedId}
          onCopy={handleCopy}
          onShare={handleShare}
          proseSizeClass={proseSizeClass}
          arabicSizeClass={arabicSizeClass}
          onCreateIslamicCard={onCreateIslamicCard}
        />
      )}

      {/* ================================================================= */}
      {/* TAB 2: HADITH SHARIF                                              */}
      {/* ================================================================= */}
      {activeTab === 'hadith' && (
        <div className="space-y-4">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Hadith categories"
          >
            {HADITH_CATEGORIES.map((cat) => {
              const active = selectedHadithCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedHadithCat(cat)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                    active
                      ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                      : 'bg-[var(--app-surface)] text-[var(--app-muted)] ring-1 ring-[var(--app-border)] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredHadiths.map((h) => {
              const hid = `hadith-${h.id}`;
              const isSaved = bookmarks.includes(hid);
              const spoken = `${h.titleHi}। ${h.translationHi}। सीख: ${h.lessonHi}। हवाला: ${h.source}`;
              const shareText = `${h.titleHi}\n\n${h.arabic ? `${h.arabic}\n` : ''}“${h.translationHi}”\n\nसीख: ${h.lessonHi}\nस्रोत: ${h.source}\n— Lanternleaf`;
              return (
                <article
                  key={h.id}
                  className="flex h-full flex-col justify-between gap-4 rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                          {h.category}
                        </p>
                        <h3 className="font-display mt-0.5 text-lg font-semibold leading-snug text-[var(--app-ink)]">
                          {h.titleHi}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(hid)}
                        aria-label="हदीस सहेजें"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                            : 'bg-black/5 text-[var(--app-muted)] hover:bg-black/10 dark:bg-white/10'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    {h.arabic && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className={`text-right font-medium text-[#1A4A43] dark:text-[#E2B459] ${arabicSizeClass}`}
                      >
                        {h.arabic}
                      </p>
                    )}

                    {h.transliterationHi && (
                      <p className="text-xs font-medium text-[#55635F] dark:text-[#9EB0AA]">
                        {h.transliterationHi}
                      </p>
                    )}

                    <p className={`storybook-prose-hi text-[var(--app-ink)] ${proseSizeClass}`}>
                      “{h.translationHi}”
                    </p>

                    <div className="rounded-2xl bg-[#FAF5E9] px-3.5 py-2.5 text-xs leading-relaxed text-[#4B3F2B] dark:bg-[#1E2A26] dark:text-[#D5DDD8]">
                      <span className="font-bold text-[#8C5A1E] dark:text-[#E2B459]">सीख: </span>
                      {h.lessonHi}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--app-border)] pt-3">
                    <span className="text-[11px] font-medium text-[var(--app-muted)]">
                      {h.source}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleSpeak(hid, spoken)}
                        aria-label="सुनें"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        {speakingId === hid ? (
                          <Square className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopy(hid, shareText)}
                        aria-label="कॉपी"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        {copiedId === hid ? (
                          <Check className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleShare(hid, h.titleHi, shareText)}
                        aria-label="शेयर"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      {onCreateIslamicCard && (
                        <button
                          type="button"
                          onClick={() =>
                            onCreateIslamicCard({
                              id: hid,
                              title: h.titleHi,
                              message: h.translationHi,
                              footerTag: h.source,
                            })
                          }
                          aria-label="कार्ड बनाएँ"
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1A4A43] text-[#F6F4EF] hover:opacity-90 cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                        >
                          <ImageIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {filteredHadiths.length === 0 && (
            <p className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-8 text-center text-sm text-[var(--app-muted)]">
              इस श्रेणी में कोई हदीस नहीं मिली।
            </p>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: TAURAT • ZABUR • INJEEL                                    */}
      {/* ================================================================= */}
      {activeTab === 'scriptures' && (
        <div className="space-y-5">
          {/* Sub-tabs for the 3 earlier revealed books */}
          <div className="grid grid-cols-3 gap-2">
            {(['taurat', 'zabur', 'injeel'] as const).map((key) => {
              const meta = EARLIER_SCRIPTURES_META[key];
              const active = selectedScripture === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setSpeakingId(null);
                    setSelectedScripture(key);
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#1A4A43] bg-[#1A4A43] text-[#F6F4EF] shadow-sm dark:border-[#E2B459] dark:bg-[#1E3B35]'
                      : 'border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-ink)] hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <p className="font-display text-sm font-semibold sm:text-base">{meta.titleHi}</p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      active ? 'text-[#DCE8E4]' : 'text-[var(--app-muted)]'
                    }`}
                  >
                    {meta.prophetHi}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Intro Card */}
          <section className="rounded-3xl border border-[#DFD6C3] bg-[#FAF5E9] p-5 sm:p-6 dark:border-[#2C3A36] dark:bg-[#182421]">
            <p className={`text-xs font-semibold ${scriptureMeta.badgeColor}`}>
              {scriptureMeta.titleEn} · {scriptureMeta.prophetHi}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              {scriptureMeta.titleHi} — चुनिंदा रूहानी पैग़ाम
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#45534F] dark:text-[#C4CECA]">
              {scriptureMeta.introHi}
            </p>
          </section>

          {/* Passages */}
          <div className="space-y-4">
            {filteredScriptures.map((p, idx) => {
              const sid = `scr-${p.id}`;
              const isSaved = bookmarks.includes(sid);
              const spoken = `${p.chapterTitleHi}। ${p.headingHi}। ${p.textHi}। सीख: ${p.reflectionHi}`;
              const shareText = `${scriptureMeta.titleHi} — ${p.chapterTitleHi}\n\n“${p.textHi}”\n\nचिंतन: ${p.reflectionHi}\n(${p.reference}) — Lanternleaf`;
              return (
                <article
                  key={p.id}
                  className="space-y-3 rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5 shadow-xs sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                        अध्याय {idx + 1} · {p.chapterTitleHi}
                      </p>
                      <h3 className="font-display mt-1 text-xl font-semibold text-[var(--app-ink)]">
                        {p.headingHi}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(sid)}
                      aria-label="सहेजें"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                          : 'bg-black/5 text-[var(--app-muted)] hover:bg-black/10 dark:bg-white/10'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p className={`storybook-prose-hi text-[var(--app-ink)] ${proseSizeClass}`}>
                    {p.textHi}
                  </p>

                  <p className="rounded-2xl bg-[#F4F0E6] px-4 py-2.5 text-xs leading-relaxed text-[#45534F] dark:bg-[#1E2A26] dark:text-[#CBD5D0]">
                    <span className="font-bold text-[#1A4A43] dark:text-[#E2B459]">चिंतन: </span>
                    {p.reflectionHi}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--app-border)] pt-3">
                    <span className="text-[11px] text-[var(--app-muted)]">{p.reference}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleSpeak(sid, spoken)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--app-border)] px-3 text-xs font-medium text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        {speakingId === sid ? (
                          <Square className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                        <span>{speakingId === sid ? 'रोकें' : 'सुनें'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopy(sid, shareText)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        {copiedId === sid ? (
                          <Check className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleShare(sid, p.headingHi, shareText)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--app-border)] text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      {onCreateIslamicCard && (
                        <button
                          type="button"
                          onClick={() =>
                            onCreateIslamicCard({
                              id: sid,
                              title: `${scriptureMeta.titleHi} · ${p.chapterTitleHi}`,
                              message: p.textHi,
                              footerTag: p.reference,
                            })
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1A4A43] text-[#F6F4EF] hover:opacity-90 cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                        >
                          <ImageIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
            {filteredScriptures.length === 0 && (
              <p className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-8 text-center text-sm text-[var(--app-muted)]">
                कोई मेल खाने वाला अंश नहीं मिला।
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
