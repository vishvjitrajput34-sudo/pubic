import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {applySpeechPreferences} from '../lib/appPreferences';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  List,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import {GRANTH_BOOKS, type GranthBook, type GranthChapter, type GranthId} from '../data/granthData';
import {ADSENSE_SLOTS} from '../lib/adsense';
import {AdUnit} from './AdUnit';

type ScriptMode = 'both' | 'sanskrit' | 'hindi';
type ReaderScale = 'sm' | 'md' | 'lg';

const STORAGE_KEY = 'lanternleaf:granthLastState';

const SCALE_CLASSES: Record<ReaderScale, {verse: string; prose: string}> = {
  sm: {verse: 'text-[16px] leading-[1.9]', prose: 'text-[14.5px] leading-[1.85]'},
  md: {verse: 'text-[18px] leading-[2]', prose: 'text-[16px] leading-[1.9]'},
  lg: {verse: 'text-[20.5px] leading-[2.05]', prose: 'text-[17.5px] leading-[1.95]'},
};

const loadLastState = (): {bookId: GranthId; chapterId: string} => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {bookId?: GranthId; chapterId?: string};
      const book = GRANTH_BOOKS.find((b) => b.id === parsed.bookId);
      if (book && book.chapters.some((c) => c.id === parsed.chapterId)) {
        return {bookId: book.id, chapterId: parsed.chapterId!};
      }
    }
  } catch {
    // Ignore storage failures
  }
  return {bookId: GRANTH_BOOKS[0].id, chapterId: GRANTH_BOOKS[0].chapters[0].id};
};

export const GranthLibraryView: React.FC = () => {
  const initial = useMemo(() => loadLastState(), []);
  const [selectedBookId, setSelectedBookId] = useState<GranthId>(initial.bookId);
  const [selectedChapterId, setSelectedChapterId] = useState<string>(initial.chapterId);
  const [scriptMode, setScriptMode] = useState<ScriptMode>('both');
  const [fontScale, setFontScale] = useState<ReaderScale>('md');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const readerTopRef = useRef<HTMLDivElement | null>(null);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({bookId: selectedBookId, chapterId: selectedChapterId})
      );
    } catch {
      // Ignore storage failures
    }
  }, [selectedBookId, selectedChapterId]);

  const activeBook: GranthBook = useMemo(
    () => GRANTH_BOOKS.find((b) => b.id === selectedBookId) ?? GRANTH_BOOKS[0],
    [selectedBookId]
  );

  const chapterIndex = useMemo(() => {
    const idx = activeBook.chapters.findIndex((c) => c.id === selectedChapterId);
    return idx >= 0 ? idx : 0;
  }, [activeBook, selectedChapterId]);

  const activeChapter: GranthChapter = activeBook.chapters[chapterIndex] ?? activeBook.chapters[0];
  const prevChapter = chapterIndex > 0 ? activeBook.chapters[chapterIndex - 1] : undefined;
  const nextChapter =
    chapterIndex < activeBook.chapters.length - 1
      ? activeBook.chapters[chapterIndex + 1]
      : undefined;

  const handleSelectBook = useCallback(
    (book: GranthBook) => {
      stopSpeech();
      setSelectedBookId(book.id);
      setSelectedChapterId(book.chapters[0].id);
      setMobileTocOpen(false);
    },
    [stopSpeech]
  );

  const handleSelectChapter = useCallback(
    (id: string) => {
      stopSpeech();
      setSelectedChapterId(id);
      setMobileTocOpen(false);
      readerTopRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
    },
    [stopSpeech]
  );

  const formatChapterText = useCallback(
    (book: GranthBook, ch: GranthChapter) => {
      const parts: string[] = [book.title, ch.title, ch.subtitle];
      if (ch.kathaHi.length > 0 && (scriptMode === 'both' || scriptMode === 'hindi')) {
        parts.push(`\n${ch.kathaHi.join('\n\n')}`);
      }
      if (ch.sections && ch.sections.length > 0 && (scriptMode === 'both' || scriptMode === 'hindi')) {
        for (const sec of ch.sections) {
          parts.push(`\n◆ ${sec.heading}\n${sec.paragraphs.join('\n\n')}`);
        }
      }
      if (ch.highlights && ch.highlights.length > 0 && (scriptMode === 'both' || scriptMode === 'hindi')) {
        parts.push(`\nमुख्य बिंदु:\n${ch.highlights.map((h) => `• ${h}`).join('\n')}`);
      }
      if (ch.verses.length > 0) {
        const formattedVerses = ch.verses.map((v) => {
          const lines: string[] = [];
          if (v.label) lines.push(v.label);
          if (scriptMode === 'both' || scriptMode === 'sanskrit') lines.push(v.sanskrit);
          if (scriptMode === 'both' || scriptMode === 'hindi') lines.push(`भावार्थ: ${v.hindi}`);
          return lines.join('\n');
        });
        parts.push(`\nप्रमुख श्लोक / मंत्र:\n\n${formattedVerses.join('\n\n')}`);
      }
      if (ch.saar && (scriptMode === 'both' || scriptMode === 'hindi')) {
        parts.push(`\nमुख्य संदेश: ${ch.saar}`);
      }
      if (ch.colophon) parts.push(`\n${ch.colophon}`);
      return parts.join('\n');
    },
    [scriptMode]
  );

  const handleToggleSpeak = useCallback(
    (id: string, text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (speakingId === id) {
        stopSpeech();
        return;
      }
      window.speechSynthesis.cancel();
      const cleaned = text.replace(/\n+/g, ' ').trim();
      const utterance = new SpeechSynthesisUtterance(cleaned);
      applySpeechPreferences(utterance, 'hi-IN');
      utterance.onend = () => setSpeakingId((curr) => (curr === id ? null : curr));
      utterance.onerror = () => setSpeakingId((curr) => (curr === id ? null : curr));
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId, stopSpeech]
  );

  const handleCopy = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const handleShare = useCallback(
    async (id: string, title: string, text: string) => {
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({title, text});
          return;
        } catch {
          // Cancelled; fall back to copy
        }
      }
      await handleCopy(id, text);
    },
    [handleCopy]
  );

  const scale = SCALE_CLASSES[fontScale];

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      {/* Header & 4 Scripture Selector Cards */}
      <section className="overflow-hidden rounded-3xl border border-[#DFD6C3] bg-[#FFFDF8] shadow-sm dark:border-[#24322E] dark:bg-[#17201E]">
        <div className="border-b border-[#EAE2D2] bg-[#FAF5E9] p-6 sm:p-8 dark:border-[#26322D] dark:bg-[#1C2521]">
          <p className="text-xs font-semibold tracking-wide text-[#8C5A1E] dark:text-[#E2B459]">
            सनातन धर्म ग्रंथालय · रामायण · भागवत महापुराण · देवी भागवत · चारों वेद
          </p>
          <h1 className="font-display mt-1 text-[clamp(1.75rem,3.2vw,2.45rem)] font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
            {activeBook.title}
          </h1>
          <p className="storybook-prose-hi mt-2 max-w-[66ch] text-sm leading-relaxed text-[#4B5955] sm:text-[15px] dark:text-[#B8C4BF]">
            {activeBook.description}
          </p>
        </div>

        {/* 4 Granth Selector Tabs */}
        <div
          role="tablist"
          aria-label="Choose a sacred scripture"
          className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:p-5"
        >
          {GRANTH_BOOKS.map((book) => {
            const selected = book.id === activeBook.id;
            return (
              <button
                key={book.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleSelectBook(book)}
                className={`flex min-h-[56px] flex-col items-start justify-center rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#1A4A43] bg-[#1A4A43] text-[#F6F4EF] dark:border-[#E2B459] dark:bg-[#E2B459] dark:text-[#101615]'
                    : 'border-[#E2DCD0] bg-white text-[#17211F] hover:border-[#1A4A43]/50 dark:border-[#24322E] dark:bg-[#111817] dark:text-[#EAE6DC]'
                }`}
              >
                <span className="text-[14px] font-semibold">{book.tabLabel}</span>
                <span
                  className={`mt-0.5 text-[11px] ${
                    selected
                      ? 'text-[#F6F4EF]/85 dark:text-[#101615]/80'
                      : 'text-[#6E7C78] dark:text-[#9EB0AA]'
                  }`}
                >
                  {book.totalLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Book Reader Grid (TOC + Reading Page) */}
      <div ref={readerTopRef} className="grid scroll-mt-24 grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Mobile Chapter Switcher */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTocOpen((prev) => !prev)}
            className="flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-[#DFD8C8] bg-white px-4 py-3 text-sm font-semibold text-[#17211F] cursor-pointer dark:border-[#24322E] dark:bg-[#18211F] dark:text-[#F0ECE2]"
          >
            <span className="flex items-center gap-2">
              <List className="h-4 w-4 text-[#8C5A1E] dark:text-[#E2B459]" />
              <span>अध्याय सूची · {activeChapter.shortLabel}</span>
            </span>
            <span className="text-xs font-normal tabular-nums text-[#55635F] dark:text-[#9EB0AA]">
              {chapterIndex + 1}/{activeBook.chapters.length}
            </span>
          </button>

          {mobileTocOpen && (
            <nav
              aria-label="Chapters"
              className="mt-3 max-h-[50vh] space-y-1 overflow-y-auto rounded-2xl border border-[#E2DCD0] bg-white p-3 shadow-sm dark:border-[#24322E] dark:bg-[#18211F]"
            >
              {activeBook.chapters.map((ch) => {
                const isActive = ch.id === activeChapter.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChapter(ch.id)}
                    className={`flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1A4A43] font-semibold text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                        : 'text-[#31403C] hover:bg-[#F6F4EF] dark:text-[#CFD8D4] dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{ch.shortLabel}</span>
                    <span className="ml-2 shrink-0 text-[11px] tabular-nums opacity-75">
                      {ch.order}
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Desktop Sticky TOC */}
        <aside className="hidden lg:col-span-4 lg:block xl:col-span-3">
          <nav
            aria-label="Chapters"
            className="sticky top-24 max-h-[calc(100vh-7.5rem)] space-y-2 overflow-y-auto rounded-3xl border border-[#E2DCD0] bg-[#FFFDF8] p-5 dark:border-[#24322E] dark:bg-[#161F1D]"
          >
            <div className="border-b border-[#EAE4D7] pb-3 dark:border-[#24322E]">
              <p className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                विषय-सूची
              </p>
              <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">
                {activeBook.totalLabel} · ऑफ़लाइन उपलब्ध
              </p>
            </div>
            <div className="space-y-0.5 pt-1">
              {activeBook.chapters.map((ch) => {
                const isActive = ch.id === activeChapter.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChapter(ch.id)}
                    className={`flex min-h-[38px] w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-[13.5px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1A4A43] font-semibold text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                        : 'text-[#364440] hover:bg-[#F3EFE6] dark:text-[#C8D2CE] dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{ch.shortLabel}</span>
                    <span className="ml-2 shrink-0 text-[11px] tabular-nums opacity-75">
                      {ch.order}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </aside>

        {/* Open Book Reading Sheet */}
        <article className="overflow-hidden rounded-3xl bg-[#FFFDF8] shadow-sm ring-1 ring-[#E2DCD0] lg:col-span-8 xl:col-span-9 dark:bg-[#161F1D] dark:ring-[#24322E]">
          <header className="space-y-4 border-b border-[#E6E0D4] px-5 py-5 sm:px-8 sm:py-6 dark:border-[#24322E]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                  {activeChapter.metaLine ?? `${activeBook.tabLabel} · खंड ${chapterIndex + 1}/${activeBook.chapters.length}`}
                </p>
                <h2 className="font-display text-2xl font-semibold leading-snug text-[#17211F] sm:text-3xl dark:text-[#F0ECE2]">
                  {activeChapter.title}
                </h2>
                <p className="storybook-prose-hi text-sm text-[#55635F] dark:text-[#9EB0AA]">
                  {activeChapter.subtitle}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <div
                  className="flex items-center rounded-xl border border-[#DFD8C8] bg-[#F6F4EF] p-0.5 dark:border-[#2A3A35] dark:bg-[#101615]"
                  role="group"
                  aria-label="Text size"
                >
                  {(
                    [
                      {id: 'sm', label: 'अ-'},
                      {id: 'md', label: 'अ'},
                      {id: 'lg', label: 'अ+'},
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFontScale(opt.id)}
                      className={`min-h-[34px] min-w-[34px] rounded-lg px-2 text-xs font-semibold cursor-pointer ${
                        fontScale === opt.id
                          ? 'bg-white text-[#1A4A43] shadow-xs dark:bg-[#1F2C28] dark:text-[#E2B459]'
                          : 'text-[#55635F] dark:text-[#9EB0AA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleToggleSpeak(activeChapter.id, formatChapterText(activeBook, activeChapter))
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3 text-xs font-semibold text-[#17211F] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                >
                  {speakingId === activeChapter.id ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current text-[#8C3B2B] dark:text-[#E2B459]" />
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
                  onClick={() =>
                    void handleCopy(activeChapter.id, formatChapterText(activeBook, activeChapter))
                  }
                  aria-label="Copy chapter"
                  className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#DFD8C8] bg-white text-[#17211F] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                >
                  {copiedId === activeChapter.id ? (
                    <Check className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleShare(
                      activeChapter.id,
                      activeChapter.title,
                      formatChapterText(activeBook, activeChapter)
                    )
                  }
                  aria-label="Share chapter"
                  className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl bg-[#1A4A43] text-[#F6F4EF] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {(
                [
                  {id: 'both', label: 'संस्कृत + हिंदी'},
                  {id: 'sanskrit', label: 'केवल संस्कृत'},
                  {id: 'hindi', label: 'केवल हिंदी'},
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScriptMode(opt.id)}
                  className={`min-h-[36px] whitespace-nowrap rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                    scriptMode === opt.id
                      ? 'border-[#1A4A43] bg-[#1A4A43]/10 text-[#1A4A43] dark:border-[#E2B459] dark:bg-[#E2B459]/15 dark:text-[#E2B459]'
                      : 'border-[#E2DCD0] bg-transparent text-[#55635F] hover:text-[#17211F] dark:border-[#24322E] dark:text-[#9EB0AA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </header>

          <div className="mx-auto max-w-[66ch] space-y-8 px-5 py-8 sm:px-9 sm:py-10">
            {/* Hindi Narrative */}
            {(activeChapter.kathaHi.length > 0 || (activeChapter.sections && activeChapter.sections.length > 0)) &&
              (scriptMode === 'both' || scriptMode === 'hindi') && (
                <section className="space-y-6">
                  <h3 className="text-xs font-semibold tracking-wider text-[#1A4A43] dark:text-[#E2B459]">
                    ॥ संपूर्ण विस्तार एवं कथा-वर्णन ॥
                  </h3>
                  {activeChapter.kathaHi.map((para, idx) => (
                    <p
                      key={`${activeChapter.id}-p-${idx}`}
                      className={`storybook-prose-hi text-[#1F2B28] dark:text-[#E6E2D8] ${scale.prose}`}
                    >
                      {para}
                    </p>
                  ))}

                  {activeChapter.sections &&
                    activeChapter.sections.map((sec, sIdx) => (
                      <div
                        key={`${activeChapter.id}-sec-${sIdx}`}
                        className="space-y-3 border-l-2 border-[#E2B459]/70 pl-4 sm:pl-5"
                      >
                        <h4 className="font-display text-lg font-semibold text-[#1A4A43] sm:text-xl dark:text-[#E2B459]">
                          {sec.heading}
                        </h4>
                        {sec.paragraphs.map((para, pIdx) => (
                          <p
                            key={`${activeChapter.id}-sec-${sIdx}-p-${pIdx}`}
                            className={`storybook-prose-hi text-[#1F2B28] dark:text-[#E6E2D8] ${scale.prose}`}
                          >
                            {para}
                          </p>
                        ))}
                      </div>
                    ))}

                  {activeChapter.highlights && activeChapter.highlights.length > 0 && (
                    <div className="space-y-2.5 rounded-2xl border border-[#EAE2D2] bg-[#FAF7F0] p-5 dark:border-[#2C3A35] dark:bg-[#131C1A]">
                      <p className="text-xs font-semibold tracking-wide text-[#8C5A1E] dark:text-[#E2B459]">
                        प्रमुख बिंदु एवं शिक्षाएँ
                      </p>
                      <ul className="space-y-2">
                        {activeChapter.highlights.map((item, hIdx) => (
                          <li
                            key={`${activeChapter.id}-h-${hIdx}`}
                            className={`storybook-prose-hi flex items-start gap-2.5 text-[#263430] dark:text-[#D5DDD9] ${scale.prose}`}
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C97B23] dark:bg-[#E2B459]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}

            {/* Authentic Sanskrit Shlokas / Mantras */}
            {activeChapter.verses.length > 0 && (
              <section className="space-y-5 border-t border-[#EAE4D7] pt-7 dark:border-[#24322E]">
                <h3 className="text-xs font-semibold tracking-wider text-[#8C5A1E] dark:text-[#E2B459]">
                  ॥ प्रमुख प्रामाणिक मंत्र / श्लोक एवं हिंदी भावार्थ ॥
                </h3>
                <div className="space-y-5">
                  {activeChapter.verses.map((v, idx) => (
                    <div
                      key={`${activeChapter.id}-v-${idx}`}
                      className="space-y-2.5 rounded-2xl border border-[#EAE4D7] bg-[#FAF5E9] p-5 dark:border-[#333B2E] dark:bg-[#1C241E]"
                    >
                      {v.label && (
                        <p className="text-[11px] font-semibold tracking-wide text-[#8C5A1E] dark:text-[#E2B459]">
                          {v.label}
                        </p>
                      )}
                      {(scriptMode === 'both' || scriptMode === 'sanskrit') && (
                        <p
                          className={`storybook-prose-hi whitespace-pre-line font-semibold text-[#231E14] dark:text-[#F4EEDB] ${scale.verse}`}
                        >
                          {v.sanskrit}
                        </p>
                      )}
                      {(scriptMode === 'both' || scriptMode === 'hindi') && (
                        <p
                          className={`storybook-prose-hi text-[#4E4638] dark:text-[#C8C3B3] ${scale.prose}`}
                        >
                          <span className="font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                            भावार्थ:{' '}
                          </span>
                          {v.hindi}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Life Message */}
            {activeChapter.saar && (scriptMode === 'both' || scriptMode === 'hindi') && (
              <section className="rounded-2xl border border-[#DCE5DF] bg-[#F3F8F5] p-5 dark:border-[#243B34] dark:bg-[#14231F]">
                <p className="text-xs font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                  मुख्य जीवन संदेश
                </p>
                <p className={`storybook-prose-hi mt-1.5 font-medium text-[#22342E] dark:text-[#D5E1DD] ${scale.prose}`}>
                  {activeChapter.saar}
                </p>
              </section>
            )}

            {/* Colophon */}
            {activeChapter.colophon && (
              <p className="storybook-prose-hi border-t border-[#EAE4D7] pt-6 text-center text-sm font-semibold text-[#8C5A1E] dark:border-[#24322E] dark:text-[#E2B459]">
                {activeChapter.colophon}
              </p>
            )}

            {/* Previous / Next Navigation */}
            <div className="flex flex-col gap-3 border-t border-[#EAE4D7] pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#24322E]">
              {prevChapter ? (
                <button
                  type="button"
                  onClick={() => handleSelectChapter(prevChapter.id)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DFD8C8] bg-white px-4 text-xs font-semibold text-[#17211F] hover:bg-[#F6F4EF] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>{prevChapter.shortLabel}</span>
                </button>
              ) : (
                <div />
              )}

              {nextChapter && (
                <button
                  type="button"
                  onClick={() => handleSelectChapter(nextChapter.id)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1A4A43] px-5 text-xs font-semibold text-[#F6F4EF] hover:bg-[#133833] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                >
                  <span>अगला: {nextChapter.shortLabel}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </article>
      </div>

      {/* Honest Editorial Note */}
      <p className="text-center text-xs leading-relaxed text-[#6E7C78] dark:text-[#8E9E99]">
        नोट: रामायण के सभी 7 कांड, श्रीमद्भागवत महापुराण के सभी 12 स्कंध, श्री देवी भागवत के सभी 12 स्कंध और चारों वेदों को अब प्रसंग-वार विस्तृत वर्णन, प्रमुख बिंदु एवं प्रामाणिक संस्कृत श्लोक-मंत्रों के हिंदी भावार्थ सहित ऑफ़लाइन संकलित किया गया है।
      </p>

      <AdUnit slot={ADSENSE_SLOTS.library} />
    </div>
  );
};
