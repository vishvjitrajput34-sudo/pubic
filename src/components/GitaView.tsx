import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {speakText, stopSpeech} from '../lib/speech';
import {shareTextNative} from '../lib/nativeBridge';
import {
  Check,
  Copy,
  Heart,
  ImagePlus,
  Search,
  Share2,
  Shuffle,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {GITA_CHAPTERS, GITA_SHLOKAS, type GitaShloka} from '../data/gitaData';
import {ADSENSE_SLOTS} from '../lib/adsense';
import {loadShortFavorites, saveShortFavorites} from '../lib/storage';
import {AdUnit} from './AdUnit';

const GITA_HERO_ART = '/src/assets/images/gita_sunrise_hero_1798324890245.jpg';
const GITA_COVER_ART = '/src/assets/images/gita_manuscript_lotus_1798324891886.jpg';
const PAGE_SIZE = 12;

export interface CreateCardFromGitaPayload {
  id: string;
  chapter: number;
  verse: number;
  chapterTitle: string;
  sanskrit: string;
  bhavarth: string;
}

interface GitaViewProps {
  onCreateCard?: (payload: CreateCardFromGitaPayload) => void;
}

export const GitaView: React.FC<GitaViewProps> = ({onCreateCard}) => {
  const [selectedChapter, setSelectedChapter] = useState<'all' | 'saved' | number>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [favIds, setFavIds] = useState<string[]>(() => loadShortFavorites('favGita'));
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);
  const [spotlightId, setSpotlightId] = useState<string>('bg-2-47');

  const chapterMap = useMemo(() => {
    const map = new Map<number, {titleHi: string; subtitle: string}>();
    for (const ch of GITA_CHAPTERS) {
      map.set(ch.chapter, {titleHi: ch.titleHi, subtitle: ch.subtitle});
    }
    return map;
  }, []);

  const chapterCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const shloka of GITA_SHLOKAS) {
      counts.set(shloka.chapter, (counts.get(shloka.chapter) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredShlokas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GITA_SHLOKAS.filter((item) => {
      if (selectedChapter === 'saved' && !favIds.includes(item.id)) return false;
      if (typeof selectedChapter === 'number' && item.chapter !== selectedChapter) return false;
      if (!q) return true;
      const ref = `${item.chapter}.${item.verse}`;
      const chInfo = chapterMap.get(item.chapter);
      return (
        ref.includes(q) ||
        item.sanskrit.toLowerCase().includes(q) ||
        item.bhavarth.toLowerCase().includes(q) ||
        item.sutra.toLowerCase().includes(q) ||
        (chInfo?.titleHi.toLowerCase().includes(q) ?? false) ||
        (chInfo?.subtitle.toLowerCase().includes(q) ?? false)
      );
    });
  }, [selectedChapter, favIds, searchQuery, chapterMap]);

  const visibleShlokas = useMemo(
    () => filteredShlokas.slice(0, visibleCount),
    [filteredShlokas, visibleCount]
  );

  const spotlightShloka = useMemo(() => {
    return GITA_SHLOKAS.find((s) => s.id === spotlightId) ?? GITA_SHLOKAS[0];
  }, [spotlightId]);

  const activeChapterInfo =
    typeof selectedChapter === 'number' ? chapterMap.get(selectedChapter) : undefined;

  const toggleFavorite = useCallback((id: string) => {
    setFavIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      saveShortFavorites('favGita', next);
      return next;
    });
  }, []);

  const formatShareText = (item: GitaShloka) => {
    const chTitle = chapterMap.get(item.chapter)?.titleHi ?? '';
    return `श्रीमद्भगवद्गीता · अध्याय ${item.chapter}, श्लोक ${item.verse} (${chTitle})\n\n${item.sanskrit}\n\nभावार्थ:\n${item.bhavarth}\n\nजीवन सूत्र: ${item.sutra}`;
  };

  const handleCopy = async (item: GitaShloka) => {
    try {
      await navigator.clipboard.writeText(formatShareText(item));
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShare = async (item: GitaShloka) => {
    const outcome = await shareTextNative(
      `भगवद्गीता ${item.chapter}.${item.verse}`,
      formatShareText(item)
    );
    if (outcome === 'copied') {
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
    }
  };

  const handleReadAloud = (item: GitaShloka) => {
    if (speakingId === item.id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }
    stopSpeech();
    const spoken = `${item.sanskrit.replace(/\n/g, ' ')}। हिंदी भावार्थ। ${item.bhavarth}`;
    setSpeakingId(item.id);
    const ok = speakText(spoken, {
      fallbackLang: 'hi-IN',
      onEnd: () => setSpeakingId((cur) => (cur === item.id ? null : cur)),
      onError: () => setSpeakingId((cur) => (cur === item.id ? null : cur)),
    });
    if (!ok) setSpeakingId(null);
  };

  const handleShuffle = () => {
    const next = GITA_SHLOKAS[Math.floor(Math.random() * GITA_SHLOKAS.length)];
    if (next) setSpotlightId(next.id);
  };

  return (
    <div className="space-y-10 pb-24 md:pb-12">
      {/* Serene Hero Banner */}
      <section
        aria-label="Shrimad Bhagavad Gita overview"
        className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#18211F] dark:ring-white/8"
      >
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <img
              src={GITA_HERO_ART}
              alt="Golden sunrise over Kurukshetra with brass chariot wheel, lotus pond, and peacock feather"
              className="aspect-[16/9] h-full w-full object-cover object-center lg:aspect-auto"
            />
          </div>
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <p className="text-xs font-medium tracking-wide text-[#1A4A43] dark:text-[#E2B459]">
              श्रीमद्भगवद्गीता · सभी 18 अध्याय · 200 प्रमुख श्लोक
            </p>
            <h1 className="font-display text-[clamp(1.75rem,3.2vw,2.45rem)] font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
              श्लोक एवं सरल हिंदी भावार्थ
            </h1>
            <p className="storybook-prose-hi max-w-[54ch] text-[15px] leading-relaxed text-[#4B5955] dark:text-[#B8C4BF]">
              अध्याय 1 से अध्याय 18 तक के 200 प्रमुख संस्कृत श्लोक, उनका स्पष्ट हिंदी भावार्थ और दैनिक जीवन में काम आने वाला सरल जीवन सूत्र।
            </p>
            <div className="grid grid-cols-3 gap-4 border-t border-[#E6E0D4] pt-4 text-left dark:border-[#24322E]">
              <div>
                <p className="text-lg font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                  18
                </p>
                <p className="text-xs text-[#5E6C68] dark:text-[#8E9E99]">अध्याय</p>
              </div>
              <div>
                <p className="text-lg font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                  200
                </p>
                <p className="text-xs text-[#5E6C68] dark:text-[#8E9E99]">प्रमुख श्लोक</p>
              </div>
              <div>
                <p className="text-lg font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                  {favIds.length}
                </p>
                <p className="text-xs text-[#5E6C68] dark:text-[#8E9E99]">सहेजे गए</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Spotlight Shloka Card */}
      {spotlightShloka && (
        <section
          aria-label="Featured Gita Shloka"
          className="overflow-hidden rounded-3xl bg-[#143631] text-[#F6F4EF] shadow-sm ring-1 ring-white/10"
        >
          <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
            <div className="hidden md:block md:col-span-4 lg:col-span-3">
              <img
                src={GITA_COVER_ART}
                alt="Sacred palm-leaf manuscript wrapped in saffron cloth beside oil lamp and peacock feather"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="flex flex-col justify-between gap-5 p-6 sm:p-8 md:col-span-8 lg:col-span-9">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-medium text-[#E2B459]">
                    आज का श्लोक · अध्याय {spotlightShloka.chapter}, श्लोक {spotlightShloka.verse} (
                    {chapterMap.get(spotlightShloka.chapter)?.titleHi})
                  </p>
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white/10 px-3.5 text-xs font-medium text-[#F6F4EF] transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    <span>नया श्लोक</span>
                  </button>
                </div>

                <p className="storybook-prose-hi whitespace-pre-line font-serif text-xl font-medium leading-[1.9] text-[#FAF5E9] sm:text-2xl">
                  {spotlightShloka.sanskrit}
                </p>

                <p className="storybook-prose-hi max-w-[65ch] text-sm leading-relaxed text-[#D8E2DE] sm:text-[15px]">
                  <span className="font-semibold text-[#E2B459]">भावार्थ: </span>
                  {spotlightShloka.bhavarth}
                </p>
                <p className="storybook-prose-hi text-xs leading-relaxed text-[#C0CEC9] sm:text-sm">
                  <span className="font-semibold text-[#E2B459]">जीवन सूत्र: </span>
                  {spotlightShloka.sutra}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-white/12 pt-4">
                <button
                  type="button"
                  onClick={() => toggleFavorite(spotlightShloka.id)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/10 px-3.5 text-xs font-medium text-[#F6F4EF] hover:bg-white/20 cursor-pointer"
                >
                  <Heart
                    className="h-4 w-4"
                    fill={favIds.includes(spotlightShloka.id) ? '#E2B459' : 'none'}
                    color={favIds.includes(spotlightShloka.id) ? '#E2B459' : 'currentColor'}
                  />
                  <span>{favIds.includes(spotlightShloka.id) ? 'सहेजा गया' : 'सहेजें'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleReadAloud(spotlightShloka)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/10 px-3.5 text-xs font-medium text-[#F6F4EF] hover:bg-white/20 cursor-pointer"
                >
                  {speakingId === spotlightShloka.id ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>रोकें</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" />
                      <span>सुनें</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy(spotlightShloka)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/10 px-3.5 text-xs font-medium text-[#F6F4EF] hover:bg-white/20 cursor-pointer"
                >
                  {copiedId === spotlightShloka.id ? (
                    <>
                      <Check className="h-4 w-4 text-[#E2B459]" />
                      <span className="text-[#E2B459]">कॉपी हुआ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>कॉपी</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleShare(spotlightShloka)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#E2B459] px-4 text-xs font-semibold text-[#101615] hover:bg-[#EBC474] cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  <span>शेयर</span>
                </button>
                {onCreateCard && (
                  <button
                    type="button"
                    onClick={() =>
                      onCreateCard({
                        id: `gita-spot-${spotlightShloka.id}-${Date.now()}`,
                        chapter: spotlightShloka.chapter,
                        verse: spotlightShloka.verse,
                        chapterTitle: chapterMap.get(spotlightShloka.chapter)?.titleHi ?? '',
                        sanskrit: spotlightShloka.sanskrit,
                        bhavarth: spotlightShloka.bhavarth,
                      })
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2B459]/70 bg-white/10 px-4 text-xs font-semibold text-[#FFE8A3] hover:bg-white/20 cursor-pointer"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>कार्ड बनाएँ</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search + Chapter Filter */}
      <section className="space-y-5" aria-label="Browse Bhagavad Gita chapters">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              {activeChapterInfo
                ? `अध्याय ${selectedChapter} · ${activeChapterInfo.titleHi}`
                : selectedChapter === 'saved'
                  ? 'सहेजे गए श्लोक'
                  : 'सभी श्लोक'}
            </h2>
            <p className="mt-1 text-xs text-[#5E6C68] tabular-nums dark:text-[#8E9E99]">
              {activeChapterInfo ? `${activeChapterInfo.subtitle} · ` : ''}
              {filteredShlokas.length} श्लोक
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7A75] dark:text-[#8E9E99]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="श्लोक संख्या (जैसे 2.47), भावार्थ खोजें"
              aria-label="Search Gita shlokas"
              className="min-h-[44px] w-full rounded-xl bg-white py-2 pl-10 pr-10 text-sm text-[#17211F] placeholder-[#6B7A75] ring-1 ring-[#DFD9CE] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:bg-[#18211F] dark:text-[#EAE6DC] dark:placeholder-[#83948E] dark:ring-[#2A3733] dark:focus:ring-[#E2B459]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-1.5 top-1/2 flex min-h-[36px] min-w-[36px] -translate-y-1/2 items-center justify-center rounded-lg text-[#55635F] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable 18-Chapter Strip */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Filter by Gita chapter"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedChapter === 'all'}
            onClick={() => {
              setSelectedChapter('all');
              setVisibleCount(PAGE_SIZE);
            }}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 text-sm font-medium transition-colors cursor-pointer ${
              selectedChapter === 'all'
                ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                : 'bg-[#ECE8DF]/80 text-[#3F4D49] hover:bg-[#E3DDD1] dark:bg-[#18211F] dark:text-[#B8C4BF] dark:hover:bg-[#22302C]'
            }`}
          >
            सभी ({GITA_SHLOKAS.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={selectedChapter === 'saved'}
            onClick={() => {
              setSelectedChapter('saved');
              setVisibleCount(PAGE_SIZE);
            }}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 text-sm font-medium transition-colors cursor-pointer ${
              selectedChapter === 'saved'
                ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                : 'bg-[#ECE8DF]/80 text-[#3F4D49] hover:bg-[#E3DDD1] dark:bg-[#18211F] dark:text-[#B8C4BF] dark:hover:bg-[#22302C]'
            }`}
          >
            सहेजे गए ({favIds.length})
          </button>

          {GITA_CHAPTERS.map((ch) => {
            const isActive = selectedChapter === ch.chapter;
            const count = chapterCounts.get(ch.chapter) ?? 0;
            return (
              <button
                key={ch.chapter}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setSelectedChapter(ch.chapter);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                    : 'bg-[#ECE8DF]/80 text-[#3F4D49] hover:bg-[#E3DDD1] dark:bg-[#18211F] dark:text-[#B8C4BF] dark:hover:bg-[#22302C]'
                }`}
              >
                अध्याय {ch.chapter} ({count})
              </button>
            );
          })}
        </div>

        {/* Shloka Cards */}
        {filteredShlokas.length === 0 ? (
          <div className="rounded-3xl bg-white/70 px-6 py-14 text-center ring-1 ring-black/5 dark:bg-[#18211F]/70 dark:ring-white/8">
            <p className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
              {selectedChapter === 'saved'
                ? 'अभी कोई श्लोक सहेजा नहीं गया है'
                : 'कोई श्लोक नहीं मिला'}
            </p>
            <p className="mt-1.5 text-sm text-[#55635F] dark:text-[#9EB0AA]">
              {selectedChapter === 'saved'
                ? 'अपने पसंदीदा श्लोक पर दिल (♡) दबाएँ ताकि वह यहाँ सहेजा जा सके।'
                : 'कोई दूसरा शब्द या श्लोक संख्या (जैसे 2.47) लिखकर खोजें।'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {visibleShlokas.map((item) => {
                const isFav = favIds.includes(item.id);
                const isCopied = copiedId === item.id;
                const chTitle = chapterMap.get(item.chapter)?.titleHi ?? '';

                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md sm:p-6 dark:bg-[#18211F] dark:ring-white/8"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2 border-b border-[#ECE8DF] pb-2.5 dark:border-[#24322E]">
                        <p className="text-xs font-medium tabular-nums text-[#1A4A43] dark:text-[#E2B459]">
                          अध्याय {item.chapter} · श्लोक {item.verse} · {chTitle}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.id)}
                          aria-label={isFav ? 'Remove from saved shlokas' : 'Save shloka'}
                          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Heart
                            className="h-4 w-4"
                            fill={isFav ? '#C0392B' : 'none'}
                            color={isFav ? '#C0392B' : '#6B7A75'}
                          />
                        </button>
                      </div>

                      <p className="storybook-prose-hi whitespace-pre-line font-serif text-[17px] font-medium leading-[1.9] text-[#17211F] sm:text-[18px] dark:text-[#F4EFE3]">
                        {item.sanskrit}
                      </p>

                      <div className="border-t border-[#F0ECE2] pt-3 dark:border-[#24322E]">
                        <p className="text-xs font-semibold text-[#5E6C68] dark:text-[#9EB0AA]">
                          हिंदी भावार्थ
                        </p>
                        <p className="storybook-prose-hi mt-1 text-sm leading-relaxed text-[#2F3C38] dark:text-[#D1DBD7]">
                          {item.bhavarth}
                        </p>
                      </div>

                      <p className="storybook-prose-hi rounded-xl bg-[#F6F4EF] px-3.5 py-2.5 text-xs leading-relaxed text-[#3E4C48] dark:bg-[#121918] dark:text-[#B8C4BF]">
                        <span className="font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                          जीवन सूत्र:{' '}
                        </span>
                        {item.sutra}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#ECE8DF] pt-2.5 dark:border-[#24322E]">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleReadAloud(item)}
                          className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg cursor-pointer ${
                            speakingId === item.id
                              ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                              : 'text-[#5E6C68] hover:bg-black/5 dark:text-[#8E9E99] dark:hover:bg-white/10'
                          }`}
                          aria-label={speakingId === item.id ? 'Stop audio' : 'Listen to shloka'}
                        >
                          {speakingId === item.id ? (
                            <Square className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopy(item)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#5E6C68] hover:bg-black/5 dark:text-[#8E9E99] dark:hover:bg-white/10 cursor-pointer"
                          aria-label="Copy shloka"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#1A4A43] dark:text-[#E2B459]" />
                              <span className="text-[#1A4A43] dark:text-[#E2B459]">कॉपी हुआ</span>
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
                          onClick={() => void handleShare(item)}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#5E6C68] hover:bg-black/5 dark:text-[#8E9E99] dark:hover:bg-white/10 cursor-pointer"
                          aria-label="Share shloka"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                      {onCreateCard && (
                        <button
                          type="button"
                          onClick={() =>
                            onCreateCard({
                              id: `gita-item-${item.id}-${Date.now()}`,
                              chapter: item.chapter,
                              verse: item.verse,
                              chapterTitle: chTitle,
                              sanskrit: item.sanskrit,
                              bhavarth: item.bhavarth,
                            })
                          }
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1A4A43]/10 px-2.5 text-xs font-semibold text-[#1A4A43] hover:bg-[#1A4A43]/20 dark:bg-[#E2B459]/15 dark:text-[#E2B459] cursor-pointer"
                          aria-label="Create card from shloka"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          <span>कार्ड बनाएँ</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredShlokas.length > visibleShlokas.length && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-xs text-[#5E6C68] tabular-nums dark:text-[#8E9E99]">
                  {visibleShlokas.length} / {filteredShlokas.length} श्लोक दिख रहे हैं
                </p>
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D7D1C5] bg-white px-6 py-2.5 text-sm font-medium text-[#17211F] hover:bg-[#ECE8DF] dark:border-[#2C3A36] dark:bg-[#18211F] dark:text-[#EAE6DC] cursor-pointer"
                >
                  और श्लोक देखें ({filteredShlokas.length - visibleShlokas.length} शेष)
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <AdUnit slot={ADSENSE_SLOTS.library} />
    </div>
  );
};
