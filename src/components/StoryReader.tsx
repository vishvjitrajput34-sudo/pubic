import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  SlidersHorizontal,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type {
  ReaderFontSize,
  ReaderSettings,
  ReaderTheme,
  SavedPassage,
  Story,
} from '../types';
import {ADSENSE_SLOTS} from '../lib/adsense';
import {AdUnit} from './AdUnit';
import {IllustratedScene} from './IllustratedScene';

interface StoryReaderProps {
  story: Story;
  initialPage: number;
  isBookmarked: boolean;
  savedPassages: SavedPassage[];
  settings: ReaderSettings;
  onUpdateSettings: (settings: ReaderSettings) => void;
  onPageChange: (pageIndex: number, completed: boolean) => void;
  onToggleBookmark: () => void;
  onTogglePassage: (pageIndex: number, chapterTitle: string | undefined, excerpt: string) => void;
  onClose: () => void;
  nextStory?: Story;
  onOpenStory: (story: Story, startPage?: number) => void;
}

const FONT_SIZE_CLASSES: Record<ReaderFontSize, string> = {
  sm: 'text-[16px] sm:text-[17px]',
  md: 'text-[18px] sm:text-[20px]',
  lg: 'text-[21px] sm:text-[23px]',
  xl: 'text-[24px] sm:text-[26px]',
};

const THEME_STYLES: Record<
  ReaderTheme,
  {
    root: string;
    bar: string;
    surface: string;
    muted: string;
    border: string;
    accent: string;
    accentBtn: string;
    moralBox: string;
  }
> = {
  paper: {
    root: 'bg-[#F8F5EE] text-[#1A2422]',
    bar: 'bg-[#F8F5EE]/92 border-[#E4DEC9]',
    surface: 'bg-white',
    muted: 'text-[#5A6763]',
    border: 'border-[#E4DEC9]',
    accent: 'text-[#1A4A43]',
    accentBtn: 'bg-[#1A4A43] text-[#F6F4EF] hover:bg-[#133833]',
    moralBox: 'border-[#D9C7A3] bg-[#F3EBDC] text-[#2B2418]',
  },
  sepia: {
    root: 'bg-[#F0E5D1] text-[#2F2418]',
    bar: 'bg-[#F0E5D1]/92 border-[#DECBA9]',
    surface: 'bg-[#F7EFE0]',
    muted: 'text-[#6C5740]',
    border: 'border-[#DECBA9]',
    accent: 'text-[#6E4418]',
    accentBtn: 'bg-[#6E4418] text-[#FAF3E6] hover:bg-[#5A3611]',
    moralBox: 'border-[#CDB286] bg-[#E8D8BC] text-[#2A1E12]',
  },
  night: {
    root: 'bg-[#0F1514] text-[#EAE4D7]',
    bar: 'bg-[#0F1514]/92 border-[#23302D]',
    surface: 'bg-[#17201E]',
    muted: 'text-[#97A6A0]',
    border: 'border-[#23302D]',
    accent: 'text-[#E2B459]',
    accentBtn: 'bg-[#E2B459] text-[#101615] hover:bg-[#EBC474]',
    moralBox: 'border-[#3A3527] bg-[#1C1F1A] text-[#EFE7D4]',
  },
};

export const StoryReader: React.FC<StoryReaderProps> = ({
  story,
  initialPage,
  isBookmarked,
  savedPassages,
  settings,
  onUpdateSettings,
  onPageChange,
  onToggleBookmark,
  onTogglePassage,
  onClose,
  nextStory,
  onOpenStory,
}) => {
  const totalPages = story.pages.length;
  const maxPageIndex = totalPages; // index === totalPages renders "The End" colophon page
  const [pageIndex, setPageIndex] = useState(() =>
    Math.max(0, Math.min(initialPage, maxPageIndex))
  );
  const [viewMode, setViewMode] = useState<'page' | 'scroll'>(() =>
    story.collection === 'blogger' ||
    story.collection === 'love' ||
    story.collection === 'akbar-birbal' ||
    story.collection === 'tenali-rama' ||
    story.collection === 'poems'
      ? 'scroll'
      : 'page'
  );
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [showSettings, setShowSettings] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopSpeech = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  }, [speechSupported]);

  // Reset when switching to another story (e.g. Next Story button)
  useEffect(() => {
    setPageIndex(Math.max(0, Math.min(initialPage, story.pages.length)));
    setViewMode(
      story.collection === 'blogger' ||
        story.collection === 'love' ||
        story.collection === 'akbar-birbal' ||
        story.collection === 'tenali-rama' ||
        story.collection === 'poems'
        ? 'scroll'
        : 'page'
    );
    mainScrollRef.current?.scrollTo({top: 0});
    stopSpeech();
  }, [story.id, story.collection, initialPage, story.pages.length, stopSpeech]);

  useEffect(() => {
    return () => stopSpeech();
  }, [stopSpeech]);

  const goToPage = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(nextIndex, maxPageIndex));
      if (clamped === pageIndex) return;
      stopSpeech();
      setDirection(clamped > pageIndex ? 'next' : 'prev');
      setPageIndex(clamped);
      const completed = clamped >= totalPages - 1;
      onPageChange(Math.min(clamped, totalPages - 1), completed);
      window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    },
    [maxPageIndex, pageIndex, totalPages, onPageChange, stopSpeech]
  );

  // Sync initial page progress
  useEffect(() => {
    if (pageIndex < totalPages) {
      onPageChange(pageIndex, pageIndex === totalPages - 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.id]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (showSettings) {
        if (e.key === 'Escape') setShowSettings(false);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goToPage(pageIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPage(pageIndex - 1);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goToPage, pageIndex, onClose, showSettings]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (viewMode === 'scroll') return;
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goToPage(pageIndex + 1);
      else goToPage(pageIndex - 1);
    }
  };

  const toggleReadAloud = () => {
    if (!speechSupported) return;
    const current = story.pages[pageIndex];
    const spokenText =
      viewMode === 'scroll'
        ? `${story.title}. ` +
          story.pages
            .map((p) => `${p.chapterTitle ? p.chapterTitle + '. ' : ''}${p.text}`)
            .join('\n\n')
        : current
          ? `${current.chapterTitle ? current.chapterTitle + '. ' : ''}${current.text}`
          : '';
    if (!spokenText) return;

    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();
    const isHindi = story.language === 'hi';
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = isHindi ? 'hi-IN' : 'en-US';
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find((v) =>
      isHindi ? v.lang.toLowerCase().startsWith('hi') : v.lang.toLowerCase().startsWith('en')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.rate = settings.speechRate;
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const theme = THEME_STYLES[settings.theme];
  const isEndPage = pageIndex >= totalPages;
  const currentPage = !isEndPage ? story.pages[pageIndex] : undefined;
  const isPassageSaved = currentPage
    ? savedPassages.some((p) => p.storyId === story.id && p.pageIndex === pageIndex)
    : false;
  const pageProgressPct = isEndPage
    ? 100
    : Math.round(((pageIndex + 1) / Math.max(1, totalPages)) * 100);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col ${theme.root} transition-colors duration-200`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Minimal Top Bar */}
      <header
        className={`pt-safe flex h-14 shrink-0 items-center justify-between gap-2 border-b px-2 backdrop-blur-md sm:px-6 ${theme.bar}`}
      >
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onClose();
          }}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          aria-label="Back to library"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="hidden sm:inline">Library</span>
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate font-display text-sm font-semibold sm:text-base">
            {story.title}
          </p>
          <p className={`text-[11px] tabular-nums ${theme.muted}`}>
            {viewMode === 'scroll'
              ? story.language === 'hi'
                ? `पूरी कहानी · ${story.readMinutes} मिनट`
                : `Full story · ${story.readMinutes} min`
              : isEndPage
                ? 'Story complete'
                : `Page ${pageIndex + 1} of ${totalPages}`}
          </p>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1">
          {totalPages > 1 && (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setViewMode((m) => (m === 'scroll' ? 'page' : 'scroll'));
                mainScrollRef.current?.scrollTo({top: 0});
              }}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              aria-label={viewMode === 'scroll' ? 'Switch to page view' : 'Read full story on one page'}
              title={viewMode === 'scroll' ? 'Page view' : 'Full story'}
            >
              {viewMode === 'scroll' ? (
                <BookOpen className="h-5 w-5" />
              ) : (
                <ScrollText className="h-5 w-5" />
              )}
            </button>
          )}
          {speechSupported && (viewMode === 'scroll' || !isEndPage) && (
            <button
              type="button"
              onClick={toggleReadAloud}
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer ${
                isSpeaking ? theme.accent : ''
              }`}
              aria-label={
                isSpeaking && !isPaused
                  ? 'Pause read aloud'
                  : isPaused
                    ? 'Resume read aloud'
                    : 'Read story aloud'
              }
            >
              {isSpeaking && !isPaused ? (
                <Pause className="h-5 w-5" />
              ) : isPaused ? (
                <Play className="h-5 w-5" />
              ) : (
                <Volume2 className="h-5 w-5" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleBookmark}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer ${
              isBookmarked ? theme.accent : ''
            }`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark story'}
            aria-pressed={isBookmarked}
          >
            <Bookmark className="h-5 w-5" fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Reading display settings"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Page Canvas */}
      <main
        ref={mainScrollRef}
        className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-10"
      >
        {viewMode === 'scroll' ? (
          <article className="mx-auto max-w-2xl space-y-8 pb-10">
            <div className="space-y-5 text-center">
              <div className="book-card-shadow mx-auto w-full max-w-xs overflow-hidden rounded-2xl">
                <IllustratedScene
                  src={story.coverUrl ?? story.pages[0]?.illustrationUrl}
                  scenePreset={story.scenePreset ?? story.pages[0]?.scenePreset}
                  alt={story.title}
                  className="aspect-[3/4] w-full"
                />
              </div>
              <div className="space-y-2">
                <p className={`text-xs font-medium ${theme.muted}`}>
                  {story.collection === 'panchatantra'
                    ? 'पंचतंत्र कथा'
                    : story.collection === 'akbar-birbal'
                      ? 'अकबर-बीरबल कथा'
                      : story.collection === 'tenali-rama'
                        ? 'तेनालीराम कथा'
                        : story.collection === 'poems'
                          ? 'प्रेरणादायक कविता'
                          : story.collection === 'love'
                            ? 'प्रेम कथा'
                            : story.collection === 'blogger'
                              ? story.language === 'hi'
                                ? 'कहानी वाले बाबा'
                                : 'Blog Story'
                              : story.category}{' '}
                  · {story.readMinutes} {story.language === 'hi' ? 'मिनट पढ़ें' : 'min read'}
                </p>
                <h1 className="font-display text-2xl font-semibold leading-snug sm:text-4xl">
                  {story.title}
                </h1>
                <p className={`text-sm ${theme.muted}`}>
                  {story.language === 'hi' ? `लेखक: ${story.author}` : `By ${story.author}`}
                </p>
              </div>
            </div>

            <div className={`border-t pt-6 space-y-6 ${theme.border}`}>
              {story.pages.map((p, idx) => (
                <section key={p.id} className="space-y-3">
                  {p.chapterTitle && story.pages.length > 1 && idx > 0 && (
                    <h2 className={`pt-4 font-display text-lg font-semibold ${theme.accent}`}>
                      {p.chapterTitle}
                    </h2>
                  )}
                  <p
                    className={`whitespace-pre-line ${
                      story.language === 'hi' ? 'storybook-prose-hi' : 'storybook-prose'
                    } ${FONT_SIZE_CLASSES[settings.fontSize]}`}
                  >
                    {p.text}
                  </p>
                </section>
              ))}
            </div>

            {story.moral && (
              <aside className={`rounded-2xl border px-5 py-4 text-center sm:px-6 ${theme.moralBox}`}>
                <p className={`text-xs font-semibold tracking-wide ${theme.accent}`}>
                  {story.collection === 'poems'
                    ? 'मूल संदेश'
                    : story.language === 'hi'
                      ? 'मुख्य सीख'
                      : 'Moral of the story'}
                </p>
                <p className="storybook-prose-hi mt-1.5 text-base font-medium leading-relaxed sm:text-lg">
                  {story.moral}
                </p>
              </aside>
            )}

            <div className={`flex flex-wrap items-center justify-center gap-3 border-t pt-6 ${theme.border}`}>
              <button
                type="button"
                onClick={() => mainScrollRef.current?.scrollTo({top: 0, behavior: 'smooth'})}
                className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer ${theme.border}`}
              >
                <RotateCcw className="h-4 w-4" />
                <span>{story.language === 'hi' ? 'ऊपर जाएँ' : 'Back to Top'}</span>
              </button>
              {nextStory ? (
                <button
                  type="button"
                  onClick={() => onOpenStory(nextStory, 0)}
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer ${theme.accentBtn}`}
                >
                  <span className="max-w-[220px] truncate">
                    {story.language === 'hi' ? `अगली: ${nextStory.title}` : `Next: ${nextStory.title}`}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold cursor-pointer ${theme.accentBtn}`}
                >
                  <span>Back to Shelf</span>
                </button>
              )}
            </div>

            <AdUnit slot={ADSENSE_SLOTS.reader} className="mt-4" />
          </article>
        ) : isEndPage ? (
          <div
            key="end-page"
            className={`${
              direction === 'next' ? 'page-enter-next' : 'page-enter-prev'
            } mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center py-8 text-center`}
          >
            <div className="book-card-shadow w-44 overflow-hidden rounded-r-2xl rounded-l-md sm:w-52">
              <IllustratedScene
                src={story.coverUrl ?? story.pages[0]?.illustrationUrl}
                scenePreset={story.scenePreset ?? story.pages[0]?.scenePreset}
                alt={`Cover for ${story.title}`}
                className="aspect-[3/4] w-full"
              />
            </div>

            <p className={`mt-8 text-xs font-medium ${theme.muted}`}>
              {story.language === 'hi'
                ? `कहानी समाप्त · ${story.pages.length} पृष्ठ`
                : `The End · ${story.pages.length} pages finished`}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {story.title}
            </h2>
            <p className={`mt-2 text-sm ${theme.muted}`}>
              {story.language === 'hi' ? `लेखक: ${story.author}` : `Written by ${story.author}`}
            </p>

            {story.moral && (
              <div
                className={`mt-6 w-full max-w-lg rounded-2xl border px-5 py-4 text-center sm:px-6 ${theme.moralBox}`}
              >
                <p className={`text-xs font-semibold tracking-wide ${theme.accent}`}>
                  {story.collection === 'poems'
                    ? 'मूल संदेश'
                    : story.language === 'hi'
                      ? 'मुख्य सीख'
                      : 'Moral of the story'}
                </p>
                <p className="storybook-prose-hi mt-1.5 text-base font-medium leading-relaxed sm:text-lg">
                  {story.moral}
                </p>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => goToPage(0)}
                className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer ${theme.border}`}
              >
                <RotateCcw className="h-4 w-4" />
                <span>Read Again</span>
              </button>
              {nextStory ? (
                <button
                  type="button"
                  onClick={() => onOpenStory(nextStory, 0)}
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${theme.accentBtn}`}
                >
                  <span>Next: {nextStory.title}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${theme.accentBtn}`}
                >
                  <span>Back to Shelf</span>
                </button>
              )}
            </div>

            <AdUnit slot={ADSENSE_SLOTS.reader} className="mt-8" />
          </div>
        ) : (
          currentPage && (
            <div
              key={currentPage.id}
              className={`${
                direction === 'next' ? 'page-enter-next' : 'page-enter-prev'
              } mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-10 lg:gap-14`}
            >
              {/* Left Illustration Plate */}
              <figure className="md:col-span-6">
                <div className="book-card-shadow overflow-hidden rounded-2xl">
                  <IllustratedScene
                    src={
                      currentPage.illustrationUrl ??
                      story.coverUrl ??
                      story.pages[0]?.illustrationUrl
                    }
                    scenePreset={currentPage.scenePreset ?? story.scenePreset}
                    alt={currentPage.chapterTitle ?? `${story.title}, page ${pageIndex + 1}`}
                    focalPoint={currentPage.focalPoint ?? '50% 50%'}
                    className="aspect-[4/4] w-full sm:aspect-[3/4]"
                  />
                </div>
                {currentPage.illustrationCaption && (
                  <figcaption
                    className={`mt-3 text-center font-display text-xs italic sm:text-sm ${theme.muted}`}
                  >
                    {currentPage.illustrationCaption}
                  </figcaption>
                )}
              </figure>

              {/* Right Prose Column */}
              <div className="flex flex-col justify-center space-y-5 md:col-span-6">
                <div className={`flex items-center justify-between gap-4 border-b pb-3 ${theme.border}`}>
                  <span className={`text-xs font-medium tabular-nums ${theme.muted}`}>
                    {story.collection === 'panchatantra'
                      ? `अध्याय ${pageIndex + 1} · पंचतंत्र`
                      : story.collection === 'akbar-birbal'
                        ? `अध्याय ${pageIndex + 1} · अकबर-बीरबल`
                        : story.collection === 'tenali-rama'
                          ? `अध्याय ${pageIndex + 1} · तेनालीराम`
                          : story.collection === 'poems'
                            ? `कविता · प्रेरणादायक काव्य`
                            : story.collection === 'love'
                              ? `अध्याय ${pageIndex + 1} · प्रेम कथा`
                              : story.collection === 'blogger'
                                ? story.language === 'hi'
                                  ? `अध्याय ${pageIndex + 1} · कहानी वाले बाबा`
                                  : `Chapter ${pageIndex + 1} · Blog`
                                : `Chapter ${pageIndex + 1} · ${story.category}`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onTogglePassage(
                        pageIndex,
                        currentPage.chapterTitle,
                        currentPage.text.slice(0, 140)
                      )
                    }
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer ${
                      isPassageSaved ? theme.accent : theme.muted
                    }`}
                  >
                    <Bookmark
                      className="h-3.5 w-3.5"
                      fill={isPassageSaved ? 'currentColor' : 'none'}
                    />
                    <span>{isPassageSaved ? 'Saved page' : 'Save page'}</span>
                  </button>
                </div>

                {currentPage.chapterTitle && (
                  <h2 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">
                    {currentPage.chapterTitle}
                  </h2>
                )}

                <p
                  className={`whitespace-pre-line ${
                    story.language === 'hi'
                      ? 'storybook-prose-hi'
                      : `storybook-prose ${pageIndex === 0 ? 'storybook-dropcap' : ''}`
                  } ${FONT_SIZE_CLASSES[settings.fontSize]}`}
                >
                  {currentPage.text}
                </p>

                {pageIndex === totalPages - 1 && story.moral && (
                  <aside
                    aria-label={story.language === 'hi' ? 'कहानी की सीख' : 'Story moral'}
                    className={`mt-2 rounded-2xl border px-5 py-4 ${theme.moralBox}`}
                  >
                    <p className={`text-xs font-semibold tracking-wide ${theme.accent}`}>
                      {story.language === 'hi' ? 'मुख्य सीख' : 'Moral'}
                    </p>
                    <p className="storybook-prose-hi mt-1 text-base font-medium leading-relaxed sm:text-[17px]">
                      {story.moral}
                    </p>
                  </aside>
                )}

                {isSpeaking && (
                  <div className={`flex items-center gap-3 pt-2 text-xs ${theme.muted}`}>
                    <span>{isPaused ? 'Narration paused' : 'Reading aloud offline'}</span>
                    <button
                      type="button"
                      onClick={stopSpeech}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 font-medium hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Square className="h-3 w-3 fill-current" />
                      <span>Stop</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </main>

      {/* Bottom Scrubber & Turn Controls (Page view only) */}
      {viewMode === 'page' && (
        <footer
          className={`pb-safe shrink-0 border-t px-4 py-3 backdrop-blur-md sm:px-6 ${theme.bar}`}
        >
          <div className="mx-auto flex max-w-5xl items-center gap-3 sm:gap-5">
            <button
              type="button"
              disabled={pageIndex === 0}
              onClick={() => goToPage(pageIndex - 1)}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border px-3 text-sm font-medium transition-colors disabled:opacity-35 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer disabled:cursor-not-allowed ${theme.border}`}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <div className="flex flex-1 flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] tabular-nums">
                <span className={theme.muted}>
                  {isEndPage ? 'Completed' : `Page ${pageIndex + 1} / ${totalPages}`}
                </span>
                <span className={theme.muted}>{pageProgressPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={totalPages}
                step={1}
                value={pageIndex}
                onChange={(e) => goToPage(Number(e.target.value))}
                aria-label="Jump to story page"
                className="h-2 w-full cursor-pointer accent-[#1A4A43] dark:accent-[#E2B459]"
              />
            </div>

            <button
              type="button"
              disabled={pageIndex >= maxPageIndex}
              onClick={() => goToPage(pageIndex + 1)}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl px-3 text-sm font-semibold transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed ${theme.accentBtn}`}
              aria-label={pageIndex === totalPages - 1 ? 'Finish story' : 'Next page'}
            >
              <span className="hidden sm:inline">
                {pageIndex === totalPages - 1 ? 'Finish' : 'Next'}
              </span>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </footer>
      )}

      {/* Reading Preferences Bottom Sheet */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowSettings(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Reading preferences"
        >
          <div
            className={`sheet-enter w-full max-w-md rounded-t-3xl p-6 shadow-2xl sm:rounded-3xl ${theme.surface}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-current opacity-20 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">Reading Comfort</h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="flex min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close settings"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-6">
              {/* Paper Theme */}
              <div className="space-y-2.5">
                <p className={`text-xs font-medium ${theme.muted}`}>Page tone</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {id: 'paper', label: 'Paper', swatch: 'bg-[#F8F5EE] text-[#1A2422]'},
                      {id: 'sepia', label: 'Sepia', swatch: 'bg-[#F0E5D1] text-[#2F2418]'},
                      {id: 'night', label: 'Night', swatch: 'bg-[#0F1514] text-[#EAE4D7]'},
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({...settings, theme: opt.id})}
                      className={`min-h-[48px] rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                        opt.swatch
                      } ${
                        settings.theme === opt.id
                          ? 'border-[#1A4A43] ring-2 ring-[#1A4A43] dark:border-[#E2B459] dark:ring-[#E2B459]'
                          : 'border-black/15 dark:border-white/15'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size */}
              <div className="space-y-2.5">
                <p className={`text-xs font-medium ${theme.muted}`}>Text size</p>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      {id: 'sm', label: 'Small'},
                      {id: 'md', label: 'Medium'},
                      {id: 'lg', label: 'Large'},
                      {id: 'xl', label: 'Extra'},
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({...settings, fontSize: opt.id})}
                      className={`min-h-[44px] rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        settings.fontSize === opt.id
                          ? `${theme.accentBtn} border-transparent`
                          : `${theme.border} hover:bg-black/5 dark:hover:bg-white/10`
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Read Aloud Speed */}
              {speechSupported && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-medium ${theme.muted}`}>Narration speed</span>
                    <span className="tabular-nums font-medium">
                      {settings.speechRate.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.65}
                    max={1.35}
                    step={0.05}
                    value={settings.speechRate}
                    onChange={(e) =>
                      onUpdateSettings({...settings, speechRate: Number(e.target.value)})
                    }
                    className="h-2 w-full cursor-pointer accent-[#1A4A43] dark:accent-[#E2B459]"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
