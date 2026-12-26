import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  List,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import {
  DURGA_AARTIS,
  SAPTASHATI_GROUPS,
  SAPTASHATI_SECTIONS,
  type SaptashatiAarti,
  type SaptashatiSection,
} from '../data/saptashatiData';
import {ADSENSE_SLOTS} from '../lib/adsense';
import {AdUnit} from './AdUnit';

type SaptashatiMode = 'book' | 'aarti';
type ScriptMode = 'both' | 'sanskrit' | 'hindi';
type ReaderScale = 'sm' | 'md' | 'lg';

const HERO_ART = '/src/assets/images/durga_saptashati_hero_1798326265247.jpg';
const STORAGE_KEY = 'lanternleaf:saptashatiLastSection';

const SCALE_CLASSES: Record<ReaderScale, {verse: string; prose: string}> = {
  sm: {verse: 'text-[16px] leading-[1.9]', prose: 'text-[14.5px] leading-[1.85]'},
  md: {verse: 'text-[18px] leading-[2]', prose: 'text-[16px] leading-[1.9]'},
  lg: {verse: 'text-[20.5px] leading-[2.05]', prose: 'text-[17.5px] leading-[1.95]'},
};

const loadLastSectionId = (): string => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && SAPTASHATI_SECTIONS.some((s) => s.id === saved)) return saved;
  } catch {
    // Ignore storage failures
  }
  return SAPTASHATI_SECTIONS[0].id;
};

export const DurgaSaptashatiView: React.FC = () => {
  const [mode, setMode] = useState<SaptashatiMode>('book');
  const [activeSectionId, setActiveSectionId] = useState<string>(loadLastSectionId);
  const [activeAartiId, setActiveAartiId] = useState<string>(DURGA_AARTIS[0].id);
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
      window.localStorage.setItem(STORAGE_KEY, activeSectionId);
    } catch {
      // Ignore storage failures
    }
  }, [activeSectionId]);

  const activeIndex = useMemo(
    () => Math.max(0, SAPTASHATI_SECTIONS.findIndex((s) => s.id === activeSectionId)),
    [activeSectionId]
  );

  const activeSection: SaptashatiSection = SAPTASHATI_SECTIONS[activeIndex] ?? SAPTASHATI_SECTIONS[0];
  const prevSection = activeIndex > 0 ? SAPTASHATI_SECTIONS[activeIndex - 1] : undefined;
  const nextSection =
    activeIndex < SAPTASHATI_SECTIONS.length - 1 ? SAPTASHATI_SECTIONS[activeIndex + 1] : undefined;

  const activeAarti: SaptashatiAarti = useMemo(
    () => DURGA_AARTIS.find((a) => a.id === activeAartiId) ?? DURGA_AARTIS[0],
    [activeAartiId]
  );

  const groupedSections = useMemo(() => {
    return SAPTASHATI_GROUPS.map((group) => ({
      ...group,
      items: SAPTASHATI_SECTIONS.filter((s) => s.group === group.id),
    }));
  }, []);

  const selectSection = useCallback(
    (id: string) => {
      stopSpeech();
      setActiveSectionId(id);
      setMobileTocOpen(false);
      readerTopRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
    },
    [stopSpeech]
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
      utterance.lang = 'hi-IN';
      const voice = window.speechSynthesis
        .getVoices()
        .find((v) => v.lang.toLowerCase().startsWith('hi'));
      if (voice) utterance.voice = voice;
      utterance.rate = 0.86;
      utterance.onend = () => setSpeakingId((curr) => (curr === id ? null : curr));
      utterance.onerror = () => setSpeakingId((curr) => (curr === id ? null : curr));
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId, stopSpeech]
  );

  const handleCopyText = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }, []);

  const handleShareText = useCallback(
    async (id: string, title: string, text: string) => {
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({title, text});
          return;
        } catch {
          // Cancelled; fall back to copy
        }
      }
      await handleCopyText(id, text);
    },
    [handleCopyText]
  );

  const formatSectionText = useCallback(
    (section: SaptashatiSection) => {
      const parts: string[] = [section.title, section.subtitle];
      if (section.dhyanSanskrit && (scriptMode === 'both' || scriptMode === 'sanskrit')) {
        parts.push(`\nध्यानम्:\n${section.dhyanSanskrit}`);
      }
      if (section.dhyanHindi && (scriptMode === 'both' || scriptMode === 'hindi')) {
        parts.push(`ध्यान भावार्थ:\n${section.dhyanHindi}`);
      }
      if (section.kathaHi && section.kathaHi.length > 0 && (scriptMode === 'both' || scriptMode === 'hindi')) {
        parts.push(`\nकथा:\n${section.kathaHi.join('\n\n')}`);
      }
      if (section.verses.length > 0) {
        const formattedVerses = section.verses.map((v) => {
          const lines: string[] = [];
          if (v.label) lines.push(v.label);
          if (scriptMode === 'both' || scriptMode === 'sanskrit') lines.push(v.sanskrit);
          if (scriptMode === 'both' || scriptMode === 'hindi') lines.push(`भावार्थ: ${v.hindi}`);
          return lines.join('\n');
        });
        parts.push(`\nप्रमुख श्लोक:\n\n${formattedVerses.join('\n\n')}`);
      }
      if (section.colophon) parts.push(`\n${section.colophon}`);
      return parts.join('\n');
    },
    [scriptMode]
  );

  const formatAartiText = useCallback(
    (aarti: SaptashatiAarti) =>
      `${aarti.title}\n${aarti.subtitle}\n\n${aarti.lyrics}${
        aarti.closingNote ? `\n\n${aarti.closingNote}` : ''
      }`,
    []
  );

  const scale = SCALE_CLASSES[fontScale];

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      {/* Serene Altar Hero Banner */}
      <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#18211F] dark:ring-white/8">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <img
              src={HERO_ART}
              alt="Serene twilight temple altar with glowing brass lotus diya, red hibiscus flowers, kalash, and sacred manuscript"
              className="aspect-[16/9] h-full w-full object-cover object-center lg:aspect-auto"
            />
          </div>
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <p className="text-xs font-medium tracking-wide text-[#8C3B2B] dark:text-[#E2B459]">
              मार्कण्डेय पुराण · सावर्णिक मन्वन्तर · संपूर्ण कथा एवं प्रमुख श्लोक संस्करण
            </p>
            <h1 className="font-display text-[clamp(1.75rem,3.2vw,2.45rem)] font-semibold leading-tight text-[#17211F] dark:text-[#F0ECE2]">
              श्री दुर्गा सप्तशती एवं आरती
            </h1>
            <p className="storybook-prose-hi max-w-[54ch] text-[15px] leading-relaxed text-[#4B5955] dark:text-[#B8C4BF]">
              पूर्व अंग (नवार्ण विधि, कवच, अर्गला, कीलक, सिद्ध कुञ्जिका), सभी 13 अध्यायों की संपूर्ण हिंदी कथा व प्रमुख प्रामाणिक संस्कृत श्लोक-भावार्थ, क्षमा प्रार्थना और 2 संपूर्ण दुर्गा आरती।
            </p>

            <div className="grid grid-cols-3 gap-4 border-t border-[#E6E0D4] pt-4 text-left dark:border-[#24322E]">
              <div>
                <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                  13
                </p>
                <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">संपूर्ण अध्याय</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                  6
                </p>
                <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">स्तोत्र व प्रार्थना</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold tabular-nums text-[#17211F] dark:text-[#F0ECE2]">
                  2
                </p>
                <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">दुर्गा आरती</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Mode Switch: Book vs Aarti */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-[#DFD8C8] bg-[#FAF8F4] p-1 dark:border-[#24322E] dark:bg-[#131B19]">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setMode('book');
            }}
            className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'book'
                ? 'bg-[#1A4A43] text-[#F6F4EF] shadow-xs dark:bg-[#E2B459] dark:text-[#101615]'
                : 'text-[#45534F] hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>सप्तशती ग्रंथ (19)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setMode('aarti');
            }}
            className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'aarti'
                ? 'bg-[#8C3B2B] text-[#F6F4EF] shadow-xs dark:bg-[#E2B459] dark:text-[#101615]'
                : 'text-[#45534F] hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
            }`}
          >
            <Flame className="h-4 w-4" />
            <span>दुर्गा आरती (2)</span>
          </button>
        </div>

        {/* Font Size Toggle */}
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
              className={`min-h-[38px] min-w-[38px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer ${
                fontScale === opt.id
                  ? 'bg-white text-[#1A4A43] shadow-xs dark:bg-[#1F2C28] dark:text-[#E2B459]'
                  : 'text-[#55635F] hover:text-[#17211F] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: Complete Durga Saptashati Book Reader */}
      {mode === 'book' && (
        <div ref={readerTopRef} className="grid scroll-mt-24 grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Mobile TOC Button */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileTocOpen((prev) => !prev)}
              className="flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-[#DFD8C8] bg-white px-4 py-3 text-sm font-semibold text-[#17211F] cursor-pointer dark:border-[#24322E] dark:bg-[#18211F] dark:text-[#F0ECE2]"
            >
              <span className="flex items-center gap-2">
                <List className="h-4 w-4 text-[#8C3B2B] dark:text-[#E2B459]" />
                <span>विषय-सूची · {activeSection.shortLabel}</span>
              </span>
              <span className="text-xs font-normal tabular-nums text-[#55635F] dark:text-[#9EB0AA]">
                {activeIndex + 1}/{SAPTASHATI_SECTIONS.length}
              </span>
            </button>

            {mobileTocOpen && (
              <nav
                aria-label="Durga Saptashati table of contents"
                className="mt-3 max-h-[55vh] space-y-4 overflow-y-auto rounded-2xl border border-[#E2DCD0] bg-white p-4 shadow-sm dark:border-[#24322E] dark:bg-[#18211F]"
              >
                {groupedSections.map((group) => (
                  <div key={group.id} className="space-y-1.5">
                    <p className="text-[11px] font-semibold tracking-wide text-[#8C3B2B] dark:text-[#E2B459]">
                      {group.label}
                    </p>
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const isActive = item.id === activeSection.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => selectSection(item.id)}
                            className={`flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#1A4A43] font-semibold text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                                : 'text-[#31403C] hover:bg-[#F6F4EF] dark:text-[#CFD8D4] dark:hover:bg-white/5'
                            }`}
                          >
                            <span className="truncate">{item.shortLabel}</span>
                            <span
                              className={`ml-2 shrink-0 text-[11px] tabular-nums ${
                                isActive
                                  ? 'text-[#F6F4EF]/80 dark:text-[#101615]/75'
                                  : 'text-[#6E7C78]'
                              }`}
                            >
                              {item.order}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>
            )}
          </div>

          {/* Desktop Sticky Table of Contents Sidebar */}
          <aside className="hidden lg:col-span-4 lg:block xl:col-span-3">
            <nav
              aria-label="Durga Saptashati table of contents"
              className="sticky top-24 max-h-[calc(100vh-7.5rem)] space-y-5 overflow-y-auto rounded-3xl border border-[#E2DCD0] bg-[#FFFDF8] p-5 dark:border-[#24322E] dark:bg-[#161F1D]"
            >
              <div className="border-b border-[#EAE4D7] pb-3 dark:border-[#24322E]">
                <p className="font-display text-lg font-semibold text-[#17211F] dark:text-[#F0ECE2]">
                  विषय-सूची
                </p>
                <p className="text-xs text-[#55635F] dark:text-[#9EB0AA]">
                  पूर्व अंग · 13 अध्याय · क्षमा प्रार्थना
                </p>
              </div>

              {groupedSections.map((group) => (
                <div key={group.id} className="space-y-1.5">
                  <p className="px-2 text-[11px] font-semibold tracking-wide text-[#8C3B2B] dark:text-[#E2B459]">
                    {group.label}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const isActive = item.id === activeSection.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectSection(item.id)}
                          className={`flex min-h-[38px] w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-[13.5px] transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#1A4A43] font-semibold text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                              : 'text-[#364440] hover:bg-[#F3EFE6] dark:text-[#C8D2CE] dark:hover:bg-white/5'
                          }`}
                        >
                          <span className="truncate">{item.shortLabel}</span>
                          <span
                            className={`ml-2 shrink-0 text-[11px] tabular-nums ${
                              isActive
                                ? 'text-[#F6F4EF]/80 dark:text-[#101615]/75'
                                : 'text-[#7A8783]'
                            }`}
                          >
                            {item.order}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>

          {/* Main Book Reading Page */}
          <article className="overflow-hidden rounded-3xl bg-[#FFFDF8] shadow-sm ring-1 ring-[#E2DCD0] lg:col-span-8 xl:col-span-9 dark:bg-[#161F1D] dark:ring-[#24322E]">
            {/* Page Header & Actions */}
            <header className="space-y-4 border-b border-[#E6E0D4] px-5 py-5 sm:px-8 sm:py-6 dark:border-[#24322E]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#8C3B2B] dark:text-[#E2B459]">
                    {activeSection.groupLabel} · खंड{' '}
                    <span className="tabular-nums">
                      {activeIndex + 1}/{SAPTASHATI_SECTIONS.length}
                    </span>
                  </p>
                  <h2 className="font-display text-2xl font-semibold leading-snug text-[#17211F] sm:text-3xl dark:text-[#F0ECE2]">
                    {activeSection.title}
                  </h2>
                  <p className="storybook-prose-hi text-sm text-[#55635F] dark:text-[#9EB0AA]">
                    {activeSection.subtitle}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleSpeak(activeSection.id, formatSectionText(activeSection))
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                  >
                    {speakingId === activeSection.id ? (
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
                      void handleCopyText(activeSection.id, formatSectionText(activeSection))
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                  >
                    {copiedId === activeSection.id ? (
                      <>
                        <Check className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                        <span>कॉपी हुआ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[#55635F] dark:text-[#9EB0AA]" />
                        <span>कॉपी</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleShareText(
                        activeSection.id,
                        activeSection.title,
                        formatSectionText(activeSection)
                      )
                    }
                    aria-label="Share section"
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1A4A43] px-3.5 text-xs font-semibold text-[#F6F4EF] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>शेयर</span>
                  </button>
                </div>
              </div>

              {/* Language Mode Toggle */}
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
                        ? 'border-[#8C3B2B] bg-[#8C3B2B]/10 text-[#8C3B2B] dark:border-[#E2B459] dark:bg-[#E2B459]/15 dark:text-[#E2B459]'
                        : 'border-[#E2DCD0] bg-transparent text-[#55635F] hover:text-[#17211F] dark:border-[#24322E] dark:text-[#9EB0AA] dark:hover:text-[#F0ECE2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </header>

            {/* Book Body */}
            <div className="mx-auto max-w-[66ch] space-y-8 px-5 py-8 sm:px-9 sm:py-10">
              {/* Dhyan Mantra */}
              {activeSection.dhyanSanskrit && (
                <section
                  aria-label="Dhyan mantra"
                  className="rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-5 text-center sm:p-6 dark:border-[#333B2E] dark:bg-[#1C241E]"
                >
                  <p className="text-xs font-semibold tracking-wider text-[#8C3B2B] dark:text-[#E2B459]">
                    ॥ ध्यानम् ॥
                  </p>
                  {(scriptMode === 'both' || scriptMode === 'sanskrit') && (
                    <p
                      className={`storybook-prose-hi mt-3 whitespace-pre-line font-semibold text-[#231E14] dark:text-[#F4EEDB] ${scale.verse}`}
                    >
                      {activeSection.dhyanSanskrit}
                    </p>
                  )}
                  {activeSection.dhyanHindi && (scriptMode === 'both' || scriptMode === 'hindi') && (
                    <p
                      className={`storybook-prose-hi mx-auto mt-3 max-w-[58ch] text-[#4E4638] dark:text-[#C8C3B3] ${scale.prose}`}
                    >
                      {activeSection.dhyanHindi}
                    </p>
                  )}
                </section>
              )}

              {/* Intro Note */}
              {activeSection.introHi && (scriptMode === 'both' || scriptMode === 'hindi') && (
                <p
                  className={`storybook-prose-hi text-[#3E4C48] dark:text-[#C2CCC8] ${scale.prose}`}
                >
                  {activeSection.introHi}
                </p>
              )}

              {/* Complete Chapter Narrative Katha (Hindi) */}
              {activeSection.kathaHi &&
                activeSection.kathaHi.length > 0 &&
                (scriptMode === 'both' || scriptMode === 'hindi') && (
                  <section aria-label="Chapter story" className="space-y-4">
                    <h3 className="text-xs font-semibold tracking-wider text-[#1A4A43] dark:text-[#E2B459]">
                      ॥ संपूर्ण अध्याय कथा (सरल हिंदी) ॥
                    </h3>
                    <div className="space-y-4">
                      {activeSection.kathaHi.map((para, idx) => (
                        <p
                          key={`${activeSection.id}-katha-${idx}`}
                          className={`storybook-prose-hi text-[#1F2B28] dark:text-[#E6E2D8] ${scale.prose}`}
                        >
                          {para}
                        </p>
                      ))}
                    </div>
                  </section>
                )}

              {/* Authentic Key Sanskrit Shlokas & Hindi Translations */}
              {activeSection.verses.length > 0 && (
                <section
                  aria-label="Sacred shlokas"
                  className="space-y-5 border-t border-[#EAE4D7] pt-7 dark:border-[#24322E]"
                >
                  <h3 className="text-xs font-semibold tracking-wider text-[#8C3B2B] dark:text-[#E2B459]">
                    ॥ प्रमुख प्रामाणिक श्लोक एवं हिंदी भावार्थ ॥
                  </h3>

                  <div className="space-y-5">
                    {activeSection.verses.map((verse, idx) => (
                      <div
                        key={`${activeSection.id}-verse-${idx}`}
                        className="space-y-2.5 rounded-2xl border border-[#EAE4D7] bg-[#FAF8F2] p-5 dark:border-[#24322E] dark:bg-[#111817]"
                      >
                        {verse.label && (
                          <p className="text-[11px] font-semibold tracking-wide text-[#8C3B2B] dark:text-[#E2B459]">
                            {verse.label}
                          </p>
                        )}
                        {(scriptMode === 'both' || scriptMode === 'sanskrit') && (
                          <p
                            className={`storybook-prose-hi whitespace-pre-line font-semibold text-[#17211F] dark:text-[#F0ECE2] ${scale.verse}`}
                          >
                            {verse.sanskrit}
                          </p>
                        )}
                        {(scriptMode === 'both' || scriptMode === 'hindi') && (
                          <p
                            className={`storybook-prose-hi text-[#45534F] dark:text-[#B8C4BF] ${scale.prose}`}
                          >
                            <span className="font-semibold text-[#1A4A43] dark:text-[#E2B459]">
                              भावार्थ:{' '}
                            </span>
                            {verse.hindi}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Ending Colophon */}
              {activeSection.colophon && (
                <p className="storybook-prose-hi border-t border-[#EAE4D7] pt-6 text-center text-sm font-semibold text-[#8C3B2B] dark:border-[#24322E] dark:text-[#E2B459]">
                  {activeSection.colophon}
                </p>
              )}

              {/* Previous / Next Navigation */}
              <div className="flex flex-col gap-3 border-t border-[#EAE4D7] pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#24322E]">
                {prevSection ? (
                  <button
                    type="button"
                    onClick={() => selectSection(prevSection.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DFD8C8] bg-white px-4 text-xs font-semibold text-[#17211F] hover:bg-[#F6F4EF] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>{prevSection.shortLabel}</span>
                  </button>
                ) : (
                  <div />
                )}

                {nextSection ? (
                  <button
                    type="button"
                    onClick={() => selectSection(nextSection.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1A4A43] px-5 text-xs font-semibold text-[#F6F4EF] hover:bg-[#133833] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615] dark:hover:bg-[#EBC474]"
                  >
                    <span>अगला: {nextSection.shortLabel}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setMode('aarti');
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#8C3B2B] px-5 text-xs font-semibold text-[#F6F4EF] hover:bg-[#732F22] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                  >
                    <Flame className="h-4 w-4" />
                    <span>अब श्री दुर्गा आरती पढ़ें</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* MODE 2: Complete Durga Aartis */}
      {mode === 'aarti' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {DURGA_AARTIS.map((aarti) => {
              const selected = aarti.id === activeAarti.id;
              return (
                <button
                  key={aarti.id}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setActiveAartiId(aarti.id);
                  }}
                  className={`flex min-h-[58px] flex-col items-start justify-center rounded-2xl border px-5 py-3.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#8C3B2B] bg-[#8C3B2B] text-[#F6F4EF] dark:border-[#E2B459] dark:bg-[#E2B459] dark:text-[#101615]'
                      : 'border-[#E2DCD0] bg-white text-[#17211F] hover:border-[#8C3B2B]/50 dark:border-[#24322E] dark:bg-[#18211F] dark:text-[#EAE6DC]'
                  }`}
                >
                  <span className="text-[15px] font-semibold">{aarti.title}</span>
                  <span
                    className={`mt-0.5 text-xs ${
                      selected
                        ? 'text-[#F6F4EF]/85 dark:text-[#101615]/80'
                        : 'text-[#55635F] dark:text-[#9EB0AA]'
                    }`}
                  >
                    {aarti.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          <article className="overflow-hidden rounded-3xl bg-[#FFFDF8] shadow-sm ring-1 ring-[#E2DCD0] dark:bg-[#161F1D] dark:ring-[#24322E]">
            <header className="flex flex-col gap-3 border-b border-[#E6E0D4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-[#24322E]">
              <div>
                <p className="text-xs font-semibold text-[#8C3B2B] dark:text-[#E2B459]">
                  संपूर्ण आरती पाठ
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold text-[#17211F] sm:text-3xl dark:text-[#F0ECE2]">
                  {activeAarti.title}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleToggleSpeak(activeAarti.id, formatAartiText(activeAarti))
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                >
                  {speakingId === activeAarti.id ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current text-[#8C3B2B] dark:text-[#E2B459]" />
                      <span>रोकें</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-[#8C3B2B] dark:text-[#E2B459]" />
                      <span>सुनें</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopyText(activeAarti.id, formatAartiText(activeAarti))
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD8C8] bg-white px-3.5 text-xs font-semibold text-[#17211F] cursor-pointer dark:border-[#2A3A35] dark:bg-[#1E2A26] dark:text-[#F0ECE2]"
                >
                  {copiedId === activeAarti.id ? (
                    <>
                      <Check className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                      <span>कॉपी हुआ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#55635F] dark:text-[#9EB0AA]" />
                      <span>कॉपी</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleShareText(
                      activeAarti.id,
                      activeAarti.title,
                      formatAartiText(activeAarti)
                    )
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#8C3B2B] px-3.5 text-xs font-semibold text-[#F6F4EF] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>शेयर</span>
                </button>
              </div>
            </header>

            <div className="mx-auto max-w-[62ch] space-y-8 px-5 py-8 text-center sm:px-10 sm:py-10">
              <p
                className={`storybook-prose-hi whitespace-pre-line font-medium text-[#1F2927] dark:text-[#F0ECE2] ${scale.verse}`}
              >
                {activeAarti.lyrics}
              </p>

              {activeAarti.closingNote && (
                <div className="rounded-2xl border border-[#E6DAC2] bg-[#FAF5E9] p-4 sm:p-5 dark:border-[#333B2E] dark:bg-[#1C241E]">
                  <p className="storybook-prose-hi text-sm font-medium text-[#5A4423] dark:text-[#E6D6AE]">
                    {activeAarti.closingNote}
                  </p>
                </div>
              )}
            </div>
          </article>
        </div>
      )}

      {/* Honest Editorial Edition Note */}
      <p className="text-center text-xs leading-relaxed text-[#6E7C78] dark:text-[#8E9E99]">
        नोट: इस ऑफ़लाइन संस्करण में दुर्गा सप्तशती के पूर्व अंग, सभी 13 अध्यायों की संपूर्ण हिंदी कथा, प्रमुख प्रामाणिक संस्कृत श्लोक-भावार्थ, क्षमा प्रार्थना तथा दोनों पारंपरिक आरती संकलित हैं (संपूर्ण 700 श्लोकों का अक्षरशः पाठ इसमें संक्षिप्त रखा गया है ताकि हर श्लोक शुद्ध और प्रामाणिक रहे)।
      </p>

      <AdUnit slot={ADSENSE_SLOTS.library} />
    </div>
  );
};
