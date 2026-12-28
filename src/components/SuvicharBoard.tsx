import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {applySpeechPreferences} from '../lib/appPreferences';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import {getDailySuvichar} from '../data/suvicharData';
import {HINDI_MONTHS_GREGORIAN} from '../lib/panchang';

interface SuvicharBoardProps {
  selectedDate: Date;
  onShiftDay: (deltaDays: number) => void;
  onResetToday: () => void;
}

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const SuvicharBoard: React.FC<SuvicharBoardProps> = ({
  selectedDate,
  onShiftDay,
  onResetToday,
}) => {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const today = useMemo(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  }, []);

  const isToday = isSameDay(selectedDate, today);

  const {suvichar, weekdayMeta, index, total} = useMemo(
    () => getDailySuvichar(selectedDate),
    [selectedDate]
  );

  const dateLabel = `${selectedDate.getDate()} ${HINDI_MONTHS_GREGORIAN[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const shareText = `${weekdayMeta.title} (${dateLabel})\n\n“${suvichar.thought}”${
    suvichar.subline ? `\n\n${suvichar.subline}` : ''
  }\n\n— Lanternleaf दैनिक सुविचार पट्ट`;

  const handleToggleSpeak = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const spoken = `${weekdayMeta.title}। ${suvichar.thought}। ${suvichar.subline ?? ''}`;
    const utterance = new SpeechSynthesisUtterance(spoken);
    applySpeechPreferences(utterance, 'hi-IN');
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [speaking, suvichar.subline, suvichar.thought, weekdayMeta.title]);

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
        await navigator.share({title: weekdayMeta.title, text: shareText});
        return;
      } catch {
        // Cancelled; fall back to copy
      }
    }
    await handleCopy();
  }, [handleCopy, shareText, weekdayMeta.title]);

  return (
    <section
      aria-label="Daily Hindi Suvichar Board"
      className="relative overflow-hidden rounded-3xl bg-[#163833] p-2 shadow-sm ring-1 ring-[#0F2824] dark:bg-[#132925] dark:ring-[#264741]"
    >
      {/* Subtle traditional brass inner border frame (chalk-slate Suvichar board look) */}
      <div className="flex flex-col justify-between gap-5 rounded-[18px] border border-[#D4B574]/45 px-5 py-6 sm:px-8 sm:py-7">
        {/* Top Row: Board heading & date */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4B574]/25 pb-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#E8C97E]">
              आज का सुविचार पट्ट · {weekdayMeta.title}
            </p>
            <p className="mt-0.5 text-[11px] text-[#C8D8D3]">
              विषय: {suvichar.theme} · {weekdayMeta.focus}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs tabular-nums text-[#D8E5E1]">{dateLabel}</p>
            <p className="mt-0.5 text-[11px] tabular-nums text-[#C8D8D3]">
              सुविचार {index + 1} / {total}
            </p>
          </div>
        </div>

        {/* Center Daily Quote */}
        <div className="space-y-2.5 py-1 text-center">
          <blockquote className="storybook-prose-hi mx-auto max-w-[46ch] font-display text-[clamp(1.2rem,2.3vw,1.65rem)] font-semibold leading-[1.55] text-[#FAF5E8]">
            “{suvichar.thought}”
          </blockquote>
          {suvichar.subline && (
            <p className="storybook-prose-hi mx-auto max-w-[54ch] text-xs leading-relaxed text-[#CFE0DA] sm:text-sm">
              {suvichar.subline}
            </p>
          )}
        </div>

        {/* Bottom Controls: Day navigation + Audio/Copy/Share */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4B574]/25 pt-3.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (speaking) window.speechSynthesis?.cancel();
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
                  if (speaking) window.speechSynthesis?.cancel();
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
                if (speaking) window.speechSynthesis?.cancel();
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
    </section>
  );
};
