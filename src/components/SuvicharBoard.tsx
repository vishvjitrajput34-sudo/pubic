import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {speakText, stopSpeech} from '../lib/speech';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Search,
  Share2,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  getDailyIslamicHikmat,
  ISLAMIC_ALLAH_LOGO_PATH,
  ISLAMIC_HIKMAT_QUOTES,
} from '../data/islamicData';
import {getDailySuvichar} from '../data/suvicharData';
import type {FaithMode} from '../lib/appPreferences';
import {shareTextNative} from '../lib/nativeBridge';
import {HINDI_MONTHS_GREGORIAN} from '../lib/panchang';

interface SuvicharBoardProps {
  selectedDate: Date;
  faithMode?: FaithMode;
  onShiftDay: (deltaDays: number) => void;
  onResetToday: () => void;
}

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const SuvicharBoard: React.FC<SuvicharBoardProps> = ({
  selectedDate,
  faithMode = 'hindu',
  onShiftDay,
  onResetToday,
}) => {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [showAllModal, setShowAllModal] = useState(false);
  const [listSearch, setListSearch] = useState('');
  const [listTheme, setListTheme] = useState('सभी');
  const [listVisibleCount, setListVisibleCount] = useState(30);
  const [modalCopiedId, setModalCopiedId] = useState<string | null>(null);
  const [modalSpeakingId, setModalSpeakingId] = useState<string | null>(null);

  const today = useMemo(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  }, []);

  const isToday = isSameDay(selectedDate, today);
  const isMuslim = faithMode === 'muslim';

  const {suvichar, weekdayMeta, index, total} = useMemo(
    () => getDailySuvichar(selectedDate),
    [selectedDate]
  );
  const hikmat = useMemo(() => getDailyIslamicHikmat(selectedDate), [selectedDate]);

  const islamicThemes = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = ['सभी'];
    for (const q of ISLAMIC_HIKMAT_QUOTES) {
      if (!seen.has(q.theme)) {
        seen.add(q.theme);
        list.push(q.theme);
      }
    }
    return list;
  }, []);

  const filteredIslamicQuotes = useMemo(() => {
    const s = listSearch.trim().toLowerCase();
    return ISLAMIC_HIKMAT_QUOTES.filter((item) => {
      if (listTheme !== 'सभी' && item.theme !== listTheme) return false;
      if (!s) return true;
      return (
        item.thoughtHi.toLowerCase().includes(s) ||
        item.theme.toLowerCase().includes(s) ||
        item.reflectionHi.toLowerCase().includes(s) ||
        item.sourceHi.toLowerCase().includes(s)
      );
    });
  }, [listSearch, listTheme]);

  const dateLabel = `${selectedDate.getDate()} ${HINDI_MONTHS_GREGORIAN[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
  const boardTitle = isMuslim ? 'आज की इस्लामी हिकमत' : weekdayMeta.title;
  const boardTheme = isMuslim ? hikmat.quote.theme : suvichar.theme;
  const boardThought = isMuslim ? hikmat.quote.thoughtHi : suvichar.thought;
  const boardSubline = isMuslim
    ? `${hikmat.quote.sourceHi} — ${hikmat.quote.reflectionHi}`
    : suvichar.subline;
  const boardIndex = isMuslim ? hikmat.index : index;
  const boardTotal = isMuslim ? hikmat.total : total;

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const shareText = `${boardTitle} (${dateLabel})\n\n“${boardThought}”${
    boardSubline ? `\n\n${boardSubline}` : ''
  }\n\n— GyanDeep ${isMuslim ? 'इस्लामी हिकमत' : 'दैनिक सुविचार पट्ट'}`;

  const handleToggleSpeak = useCallback(() => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    const spoken = `${boardTitle}। ${boardThought}। ${boardSubline ?? ''}`;
    setSpeaking(true);
    const started = speakText(spoken, {
      fallbackLang: 'hi-IN',
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
    if (!started) setSpeaking(false);
  }, [boardSubline, boardThought, boardTitle, speaking]);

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
    const res = await shareTextNative(boardTitle, shareText);
    if (res === 'copied') {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, [boardTitle, shareText]);

  return (
    <section
      aria-label={isMuslim ? 'Daily Islamic Hikmat Board' : 'Daily Hindi Suvichar Board'}
      className="relative overflow-hidden rounded-3xl bg-[#163833] p-2 shadow-sm ring-1 ring-[#0F2824] dark:bg-[#132925] dark:ring-[#264741]"
    >
      {/* Subtle traditional brass inner border frame */}
      <div className="flex flex-col justify-between gap-5 rounded-[18px] border border-[#D4B574]/45 px-5 py-6 sm:px-8 sm:py-7">
        {/* Top Row: Board heading & date */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4B574]/25 pb-3">
          <div className="flex items-center gap-2.5">
            {isMuslim && (
              <img
                src={ISLAMIC_ALLAH_LOGO_PATH}
                alt="Allah Emblem"
                className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-[#E2B459]/70"
              />
            )}
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#E8C97E]">
                {isMuslim ? 'आज की इस्लामी हिकमत · क़ुरआन व हदीस' : `आज का सुविचार पट्ट · ${weekdayMeta.title}`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#C8D8D3]">
                {isMuslim ? `विषय: ${boardTheme}` : `विषय: ${boardTheme} · ${weekdayMeta.focus}`}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs tabular-nums text-[#D8E5E1]">{dateLabel}</p>
            <p className="mt-0.5 text-[11px] tabular-nums text-[#C8D8D3]">
              {isMuslim ? 'हिकमत' : 'सुविचार'} {boardIndex + 1} / {boardTotal}
            </p>
          </div>
        </div>

        {/* Center Daily Quote */}
        <div className="space-y-2.5 py-1 text-center">
          <blockquote className="storybook-prose-hi mx-auto max-w-[46ch] font-display text-[clamp(1.2rem,2.3vw,1.65rem)] font-semibold leading-[1.55] text-[#FAF5E8]">
            “{boardThought}”
          </blockquote>
          {boardSubline && (
            <p className="storybook-prose-hi mx-auto max-w-[54ch] text-xs leading-relaxed text-[#CFE0DA] sm:text-sm">
              {boardSubline}
            </p>
          )}
        </div>

        {/* Bottom Controls: Day navigation + Audio/Copy/Share */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4B574]/25 pt-3.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (speaking) stopSpeech();
                setSpeaking(false);
                onShiftDay(-1);
              }}
              aria-label="Previous day Suvichar"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#D4B574]/35 px-3 text-xs font-medium text-[#F5EFE0] transition-colors hover:bg-white/10 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>कल</span>
            </button>
            {!isToday && (
              <button
                type="button"
                onClick={() => {
                  if (speaking) stopSpeech();
                  setSpeaking(false);
                  onResetToday();
                }}
                className="min-h-[38px] rounded-xl bg-[#E2B459] px-3 text-xs font-semibold text-[#101615] transition-colors hover:bg-[#EBC474] cursor-pointer"
              >
                आज
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (speaking) stopSpeech();
                setSpeaking(false);
                onShiftDay(1);
              }}
              aria-label="Next day Suvichar"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#D4B574]/35 px-3 text-xs font-medium text-[#F5EFE0] transition-colors hover:bg-white/10 cursor-pointer"
            >
              <span>अगला</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {isMuslim && (
              <button
                type="button"
                onClick={() => {
                  setListVisibleCount(30);
                  setShowAllModal(true);
                }}
                aria-label="Browse all 500 Islamic Suvichar"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D4B574]/45 bg-white/10 px-3 text-xs font-semibold text-[#F5EFE0] transition-colors hover:bg-white/20 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#E8C97E]" />
                <span>सभी {ISLAMIC_HIKMAT_QUOTES.length}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleSpeak}
              aria-label={speaking ? 'Stop reading Suvichar' : 'Listen to Suvichar'}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D4B574]/35 px-3 text-xs font-medium text-[#F5EFE0] transition-colors hover:bg-white/10 cursor-pointer"
            >
              {speaking ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current text-[#E8C97E]" />
                  <span>रोकें</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-[#E8C97E]" />
                  <span>सुनें</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label="Copy Suvichar"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#D4B574]/35 text-[#F5EFE0] transition-colors hover:bg-white/10 cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#E8C97E]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label="Share Suvichar"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl bg-[#E2B459] text-[#101615] transition-colors hover:bg-[#EBC474] cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* All 500 Islamic Suvichar Browser Modal */}
      {isMuslim && showAllModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="All 500 Islamic Suvichar"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              stopSpeech();
              setModalSpeakingId(null);
              setShowAllModal(false);
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[var(--app-border)] bg-[var(--app-bg)] text-[var(--app-ink)] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--app-border)] bg-[#163833] px-5 py-4 text-[#FAF5E8]">
              <div className="flex items-center gap-3">
                <img
                  src={ISLAMIC_ALLAH_LOGO_PATH}
                  alt="Allah Emblem"
                  className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#E2B459]/80"
                />
                <div>
                  <h3 className="font-display text-lg font-semibold leading-tight">
                    इस्लामी सुविचार व हिकमत ({ISLAMIC_HIKMAT_QUOTES.length})
                  </h3>
                  <p className="text-[11px] text-[#CFE0DA]">
                    {filteredIslamicQuotes.length} सुविचार उपलब्ध · सुनें, कॉपी या शेयर करें
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  stopSpeech();
                  setModalSpeakingId(null);
                  setShowAllModal(false);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#F5EFE0] hover:bg-white/15 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 border-b border-[var(--app-border)] bg-[var(--app-surface)] p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-muted)]" />
                <input
                  type="search"
                  value={listSearch}
                  onChange={(e) => {
                    setListSearch(e.target.value);
                    setListVisibleCount(30);
                  }}
                  placeholder="सब्र, शुक्र, दुआ, माता-पिता, अख़लाक़ या सुविचार खोजें..."
                  className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] pl-10 pr-4 text-sm text-[var(--app-ink)] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:focus:ring-[#E2B459]"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {islamicThemes.map((th) => (
                  <button
                    key={th}
                    type="button"
                    onClick={() => {
                      setListTheme(th);
                      setListVisibleCount(30);
                    }}
                    className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                      listTheme === th
                        ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                        : 'border border-[var(--app-border)] bg-[var(--app-bg)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    {th}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {filteredIslamicQuotes.slice(0, listVisibleCount).map((item, idx) => {
                const txt = `“${item.thoughtHi}”\n\n${item.sourceHi} — ${item.reflectionHi}\n— GyanDeep इस्लामी सुविचार`;
                const isSp = modalSpeakingId === item.id;
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#8C5A1E] dark:text-[#E2B459]">
                      <span>{item.theme}</span>
                      <span className="tabular-nums text-[var(--app-muted)]">#{idx + 1}</span>
                    </div>
                    <p className="storybook-prose-hi mt-1.5 text-[15px] font-semibold leading-relaxed text-[var(--app-ink)]">
                      “{item.thoughtHi}”
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--app-muted)]">
                      {item.sourceHi} — {item.reflectionHi}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (isSp) {
                            stopSpeech();
                            setModalSpeakingId(null);
                            return;
                          }
                          stopSpeech();
                          setModalSpeakingId(item.id);
                          const ok = speakText(`${item.thoughtHi}। ${item.reflectionHi}`, {
                            fallbackLang: 'hi-IN',
                            onEnd: () => setModalSpeakingId(null),
                            onError: () => setModalSpeakingId(null),
                          });
                          if (!ok) setModalSpeakingId(null);
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--app-border)] px-2.5 text-xs font-medium text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        {isSp ? (
                          <Square className="h-3 w-3 fill-current" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                        <span>{isSp ? 'रोकें' : 'सुनें'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(txt).then(() => {
                            setModalCopiedId(item.id);
                            window.setTimeout(
                              () => setModalCopiedId((c) => (c === item.id ? null : c)),
                              1600
                            );
                          });
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--app-border)] px-2.5 text-xs font-medium text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        {modalCopiedId === item.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>कॉपी</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void shareTextNative(item.theme, txt).then((res) => {
                            if (res === 'copied') {
                              setModalCopiedId(item.id);
                              window.setTimeout(
                                () => setModalCopiedId((c) => (c === item.id ? null : c)),
                                1600
                              );
                            }
                          });
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--app-border)] px-2.5 text-xs font-medium text-[var(--app-muted)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        <span>शेयर</span>
                      </button>
                    </div>
                  </article>
                );
              })}

              {filteredIslamicQuotes.length === 0 && (
                <p className="py-10 text-center text-sm text-[var(--app-muted)]">
                  कोई मेल खाने वाला सुविचार नहीं मिला।
                </p>
              )}

              {listVisibleCount < filteredIslamicQuotes.length && (
                <button
                  type="button"
                  onClick={() => setListVisibleCount((v) => v + 40)}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] text-xs font-semibold text-[var(--app-ink)] hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
                >
                  और सुविचार दिखाएँ ({filteredIslamicQuotes.length - listVisibleCount} बाकी)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
