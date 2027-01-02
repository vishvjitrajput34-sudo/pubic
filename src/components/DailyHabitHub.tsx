import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Heart,
  HelpCircle,
  NotebookPen,
  Repeat,
  RotateCcw,
  Shuffle,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  getCounterPresets,
  getHabitTasks,
  getMoodGuidance,
  getQuizPool,
  type MoodGuidanceItem,
} from '../data/dailyCompanionData';
import type {FaithMode} from '../lib/appPreferences';
import {
  computeStreak,
  getLast7Days,
  getTodayDateKey,
  loadHabitStore,
  markActiveDay,
  saveHabitStore,
  type HabitStore,
} from '../lib/dailyHabits';
import {
  isNativePlatform,
  triggerLightHaptic,
  triggerSuccessHaptic,
} from '../lib/nativeBridge';
import {speakText, stopSpeech} from '../lib/speech';

type HubTab = 'checklist' | 'counter' | 'quiz' | 'mood';

interface DailyHabitHubProps {
  faithMode: FaithMode;
  onPickRandomStory?: () => void;
}

export const DailyHabitHub: React.FC<DailyHabitHubProps> = ({
  faithMode,
  onPickRandomStory,
}) => {
  const isMuslim = faithMode === 'muslim';
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const quizDateKey = `${faithMode}:${todayKey}`;
  const checklistDateKey = `${faithMode}:${todayKey}`;

  const [store, setStore] = useState<HabitStore>(() => {
    const initial = loadHabitStore();
    return markActiveDay(initial, todayKey);
  });
  const [activeTab, setActiveTab] = useState<HubTab>('checklist');

  const tasks = useMemo(() => getHabitTasks(faithMode), [faithMode]);
  const presets = useMemo(() => getCounterPresets(faithMode), [faithMode]);
  const quizPool = useMemo(() => getQuizPool(faithMode), [faithMode]);
  const moodItems = useMemo(() => getMoodGuidance(faithMode), [faithMode]);

  const [selectedPresetId, setSelectedPresetId] = useState<string>(presets[0].id);
  const [targetCount, setTargetCount] = useState<number>(presets[0].defaultTarget);
  const [quizOffset, setQuizOffset] = useState<number>(0);
  const [extraQuizSelected, setExtraQuizSelected] = useState<number | null>(null);
  const [selectedMoodId, setSelectedMoodId] = useState<MoodGuidanceItem['id']>('anxious');
  const [diaryInput, setDiaryInput] = useState('');
  const [diarySavedToast, setDiarySavedToast] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Save whenever store updates
  useEffect(() => {
    saveHabitStore(store);
  }, [store]);

  // Reset preset & quiz offset when switching Hindu ↔ Muslim
  useEffect(() => {
    setSelectedPresetId(presets[0].id);
    setTargetCount(presets[0].defaultTarget);
    setQuizOffset(0);
    setExtraQuizSelected(null);
  }, [presets]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const streak = useMemo(
    () => computeStreak(store.activeDays, todayKey),
    [store.activeDays, todayKey]
  );
  const last7 = useMemo(() => getLast7Days(), []);
  const activeDaySet = useMemo(() => new Set(store.activeDays), [store.activeDays]);

  const completedToday = store.completedByDate[checklistDateKey] ?? [];
  const completedCount = tasks.filter((t) => completedToday.includes(t.id)).length;
  const allDoneToday = completedCount === tasks.length;

  const activePreset = useMemo(
    () => presets.find((p) => p.id === selectedPresetId) ?? presets[0],
    [presets, selectedPresetId]
  );
  const currentCount = store.counterByDate[todayKey]?.[activePreset.id] ?? 0;
  const lifetimeCount = store.lifetimeCounter[faithMode] ?? 0;

  const handleToggleTask = useCallback(
    (taskId: string) => {
      setStore((prev) => {
        const current = prev.completedByDate[checklistDateKey] ?? [];
        const exists = current.includes(taskId);
        const nextList = exists ? current.filter((x) => x !== taskId) : [...current, taskId];
        const next = markActiveDay(
          {
            ...prev,
            completedByDate: {
              ...prev.completedByDate,
              [checklistDateKey]: nextList,
            },
          },
          todayKey
        );
        return next;
      });
    },
    [checklistDateKey, todayKey]
  );

  const handleIncrementCounter = useCallback(() => {
    if (isNativePlatform()) {
      void triggerLightHaptic();
    } else {
      try {
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(18);
        }
      } catch {
        // Ignore vibration errors
      }
    }
    setStore((prev) => {
      const todayMap = prev.counterByDate[todayKey] ?? {};
      const nextVal = (todayMap[activePreset.id] ?? 0) + 1;
      const doneTaskId = isMuslim ? 'tasbih' : 'japa';
      const existingDone = prev.completedByDate[checklistDateKey] ?? [];
      const shouldMarkTask = nextVal >= targetCount && !existingDone.includes(doneTaskId);
      const nextDone = shouldMarkTask ? [...existingDone, doneTaskId] : existingDone;

      if (nextVal === targetCount) {
        if (isNativePlatform()) {
          void triggerSuccessHaptic();
        } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
          try {
            navigator.vibrate([30, 50, 30]);
          } catch {
            // Ignore
          }
        }
      }

      return markActiveDay(
        {
          ...prev,
          counterByDate: {
            ...prev.counterByDate,
            [todayKey]: {
              ...todayMap,
              [activePreset.id]: nextVal,
            },
          },
          lifetimeCounter: {
            ...prev.lifetimeCounter,
            [faithMode]: (prev.lifetimeCounter[faithMode] ?? 0) + 1,
          },
          completedByDate: shouldMarkTask
            ? {...prev.completedByDate, [checklistDateKey]: nextDone}
            : prev.completedByDate,
        },
        todayKey
      );
    });
  }, [activePreset.id, checklistDateKey, faithMode, isMuslim, targetCount, todayKey]);

  const handleResetCounter = useCallback(() => {
    setStore((prev) => {
      const todayMap = prev.counterByDate[todayKey] ?? {};
      return {
        ...prev,
        counterByDate: {
          ...prev.counterByDate,
          [todayKey]: {
            ...todayMap,
            [activePreset.id]: 0,
          },
        },
      };
    });
  }, [activePreset.id, todayKey]);

  // Daily deterministic quiz question index
  const baseQuizIndex = useMemo(() => {
    const start = new Date(new Date().getFullYear(), 0, 0);
    const doy = Math.floor((Date.now() - start.getTime()) / 86400000);
    return Math.abs(doy) % quizPool.length;
  }, [quizPool.length]);

  const activeQuizIndex = (baseQuizIndex + quizOffset) % quizPool.length;
  const activeQuiz = quizPool[activeQuizIndex];
  const dailyQuizRecord = quizOffset === 0 ? store.dailyQuizDone[quizDateKey] : undefined;
  const quizSelected = dailyQuizRecord ? dailyQuizRecord.selected : extraQuizSelected;
  const quizAnswered = quizSelected !== null;
  const quizStats = store.quizStats[faithMode];

  const handleSelectQuizOption = (idx: number) => {
    if (quizAnswered) return;
    const isCorrect = idx === activeQuiz.correctIndex;
    if (quizOffset === 0) {
      setStore((prev) =>
        markActiveDay(
          {
            ...prev,
            dailyQuizDone: {
              ...prev.dailyQuizDone,
              [quizDateKey]: {
                questionId: activeQuiz.id,
                selected: idx,
                correct: isCorrect,
              },
            },
            quizStats: {
              ...prev.quizStats,
              [faithMode]: {
                played: prev.quizStats[faithMode].played + 1,
                correct: prev.quizStats[faithMode].correct + (isCorrect ? 1 : 0),
              },
            },
          },
          todayKey
        )
      );
    } else {
      setExtraQuizSelected(idx);
      setStore((prev) =>
        markActiveDay(
          {
            ...prev,
            quizStats: {
              ...prev.quizStats,
              [faithMode]: {
                played: prev.quizStats[faithMode].played + 1,
                correct: prev.quizStats[faithMode].correct + (isCorrect ? 1 : 0),
              },
            },
          },
          todayKey
        )
      );
    }
  };

  const handleSaveDiary = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = diaryInput.trim();
    if (!trimmed) return;
    setStore((prev) => {
      const rest = prev.gratitudeEntries.filter(
        (item) => !(item.dateKey === todayKey && item.faithMode === faithMode)
      );
      return markActiveDay(
        {
          ...prev,
          gratitudeEntries: [
            {dateKey: todayKey, faithMode, text: trimmed, updatedAt: Date.now()},
            ...rest,
          ].slice(0, 120),
        },
        todayKey
      );
    });
    setDiaryInput('');
    setDiarySavedToast(true);
    window.setTimeout(() => setDiarySavedToast(false), 1800);
  };

  const handleDeleteDiary = (dateKey: string, mode: FaithMode) => {
    setStore((prev) => ({
      ...prev,
      gratitudeEntries: prev.gratitudeEntries.filter(
        (item) => !(item.dateKey === dateKey && item.faithMode === mode)
      ),
    }));
  };

  const activeMood = moodItems.find((m) => m.id === selectedMoodId) ?? moodItems[0];
  const filteredDiary = store.gratitudeEntries.filter((e) => e.faithMode === faithMode);
  const progressPct = Math.min(100, Math.round((currentCount / Math.max(1, targetCount)) * 100));

  return (
    <section
      aria-label={isMuslim ? 'Daily Islamic Habit Companion' : 'Daily Habit Companion'}
      className="overflow-hidden rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-sm"
    >
      {/* Top Streak & Quick Surprise Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--app-border)] bg-[#FAF7F0] px-4 py-3.5 sm:px-6 dark:bg-[#15201D]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1A4A43] text-[#E2B459] shadow-xs">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-[var(--app-ink)] sm:text-base">
                {isMuslim ? 'रोज़ाना इबादत व ज़िक्र साथी' : 'आज का दैनिक नियम साथी'}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#F1E6CA] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#7C5220] dark:bg-[#2E2718] dark:text-[#E2B459]">
                <Flame className="h-3 w-3" />
                {streak} दिन स्ट्रीक
              </span>
            </div>
            <p className="text-[11px] text-[var(--app-muted)] tabular-nums">
              आज {completedCount}/{tasks.length} पूरे · सर्वश्रेष्ठ स्ट्रीक: {Math.max(streak, store.bestStreak)} दिन
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* 7-day habit dots */}
          <div className="hidden items-center gap-1 sm:flex" aria-label="Last 7 days activity">
            {last7.map((d) => {
              const active = activeDaySet.has(d.dateKey);
              return (
                <div
                  key={d.dateKey}
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${
                    active
                      ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                      : 'border border-[var(--app-border)] text-[var(--app-muted)]'
                  }`}
                >
                  {d.shortDay}
                </div>
              );
            })}
          </div>

          {onPickRandomStory && (
            <button
              type="button"
              onClick={onPickRandomStory}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 text-xs font-semibold text-[var(--app-ink)] transition-colors hover:bg-black/5 cursor-pointer dark:hover:bg-white/10"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#1A4A43] dark:text-[#E2B459]" />
              <span>अचानक कहानी</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 Compact Switcher Tabs */}
      <div className="grid grid-cols-2 gap-1.5 border-b border-[var(--app-border)] p-2 sm:grid-cols-4 sm:p-3">
        {(
          [
            {
              id: 'checklist',
              label: isMuslim ? `नियम (${completedCount}/${tasks.length})` : `नियम (${completedCount}/${tasks.length})`,
              icon: CheckCircle2,
            },
            {
              id: 'counter',
              label: isMuslim ? `तस्बीह (${currentCount})` : `नाम-जप (${currentCount})`,
              icon: Repeat,
            },
            {
              id: 'quiz',
              label: `क्विज़ (${quizStats.correct}/${quizStats.played})`,
              icon: HelpCircle,
            },
            {
              id: 'mood',
              label: isMuslim ? 'मन व शुक्र डायरी' : 'मन व आभार डायरी',
              icon: Heart,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1A4A43] text-[#F6F4EF] shadow-xs dark:bg-[#E2B459] dark:text-[#101615]'
                  : 'text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Panel Body */}
      <div className="p-4 sm:p-6">
        {/* === PANEL 1: DAILY CHECKLIST === */}
        {activeTab === 'checklist' && (
          <div className="space-y-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-[#1A4A43] transition-all duration-300 dark:bg-[#E2B459]"
                style={{width: `${Math.round((completedCount / tasks.length) * 100)}%`}}
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {tasks.map((task) => {
                const done = completedToday.includes(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleToggleTask(task.id)}
                    className={`flex min-h-[58px] items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                      done
                        ? 'border-[#1A4A43]/40 bg-[#EDF5F2] dark:border-[#E2B459]/40 dark:bg-[#1E2E2A]'
                        : 'border-[var(--app-border)] bg-[var(--app-bg)]/60 hover:border-[#1A4A43]/40'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        done
                          ? 'border-[#1A4A43] bg-[#1A4A43] text-white dark:border-[#E2B459] dark:bg-[#E2B459] dark:text-[#101615]'
                          : 'border-[var(--app-muted)]/50 bg-transparent'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          done ? 'text-[#1A4A43] line-through opacity-85 dark:text-[#98D2C6]' : 'text-[var(--app-ink)]'
                        }`}
                      >
                        {task.labelHi}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--app-muted)]">{task.hintHi}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {allDoneToday && (
              <div className="rounded-2xl border border-[#D4B574]/50 bg-[#FAF5E9] px-4 py-3 text-center text-xs font-semibold text-[#7C5220] dark:border-[#4F4023] dark:bg-[#242016] dark:text-[#E2B459]">
                {isMuslim
                  ? 'माशाअल्लाह! आज के सभी इबादत नियम पूरे हुए। अल्लाह क़बूल फ़रमाए।'
                  : 'अति उत्तम! आज के सभी दैनिक नियम पूरे हुए। आपका दिन शुभ व मंगलमय हो।'}
              </div>
            )}
          </div>
        )}

        {/* === PANEL 2: ONE-TAP JAPA / TASBIH COUNTER === */}
        {activeTab === 'counter' && (
          <div className="flex flex-col items-center gap-4">
            <div className="flex w-full flex-wrap items-center justify-center gap-1.5">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPresetId(p.id);
                    setTargetCount(p.defaultTarget);
                  }}
                  className={`min-h-[34px] rounded-xl px-3 text-xs font-semibold cursor-pointer ${
                    p.id === activePreset.id
                      ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                      : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {p.labelHi}
                </button>
              ))}
            </div>

            <div className="text-center">
              {activePreset.arabic && (
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-2xl font-semibold text-[#1A4A43] dark:text-[#E8C97E]"
                >
                  {activePreset.arabic}
                </p>
              )}
              <p className="mt-0.5 text-sm font-bold text-[var(--app-ink)]">
                {activePreset.labelHi}
              </p>
              <p className="text-xs text-[var(--app-muted)]">{activePreset.sublineHi}</p>
            </div>

            {/* Big Tactile Tap Circle */}
            <button
              type="button"
              onClick={handleIncrementCounter}
              aria-label={`Tap to count ${activePreset.labelHi}`}
              className="relative flex h-40 w-40 flex-col items-center justify-center rounded-full bg-[#1A4A43] text-[#F6F4EF] shadow-lg ring-4 ring-[#E2B459]/45 transition-transform active:scale-95 cursor-pointer dark:bg-[#1E3B35]"
            >
              <span className="text-4xl font-bold tabular-nums leading-none">{currentCount}</span>
              <span className="mt-1.5 text-[11px] font-medium text-[#E8C97E] tabular-nums">
                लक्ष्य: {targetCount} ({progressPct}%)
              </span>
              <span className="mt-2 text-[10px] tracking-wide opacity-80">टैप करें (+1)</span>
            </button>

            <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1">
                <span className="text-[var(--app-muted)]">लक्ष्य:</span>
                {(isMuslim ? [33, 99, 100] : [21, 51, 108]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTargetCount(t)}
                    className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-bold tabular-nums cursor-pointer ${
                      targetCount === t
                        ? 'bg-[#E2B459] text-[#101615]'
                        : 'border border-[var(--app-border)] text-[var(--app-muted)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="tabular-nums font-medium text-[var(--app-muted)]">
                  {isMuslim ? 'कुल ज़िक्र:' : 'कुल जप:'} {lifetimeCount.toLocaleString('en-IN')}
                </span>
                <button
                  type="button"
                  onClick={handleResetCounter}
                  aria-label="Reset today count"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--app-border)] px-2.5 text-[11px] font-semibold text-[var(--app-muted)] hover:bg-black/5 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>रीसेट</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === PANEL 3: DAILY KNOWLEDGE QUIZ === */}
        {activeTab === 'quiz' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#8C5A1E] dark:text-[#E2B459]">
                {quizOffset === 0 ? 'आज का ज्ञान सवाल' : `अभ्यास सवाल #${quizOffset + 1}`}
              </span>
              <span className="text-xs font-semibold tabular-nums text-[var(--app-muted)]">
                स्कोर: {quizStats.correct} सही / {quizStats.played} कुल
              </span>
            </div>

            <p className="storybook-prose-hi text-base font-semibold leading-snug text-[var(--app-ink)] sm:text-lg">
              {activeQuiz.questionHi}
            </p>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {activeQuiz.options.map((opt, idx) => {
                const isSelected = quizSelected === idx;
                const isRight = idx === activeQuiz.correctIndex;
                let cls =
                  'border-[var(--app-border)] bg-[var(--app-bg)]/60 text-[var(--app-ink)] hover:border-[#1A4A43]';
                if (quizAnswered) {
                  if (isRight) {
                    cls =
                      'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
                  } else if (isSelected && !isRight) {
                    cls =
                      'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200';
                  } else {
                    cls = 'border-[var(--app-border)] opacity-60 text-[var(--app-muted)]';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={quizAnswered}
                    onClick={() => handleSelectQuizOption(idx)}
                    className={`min-h-[46px] rounded-xl border px-3.5 py-2 text-left text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {quizAnswered && (
              <div className="space-y-3 rounded-2xl border border-[#D4B574]/50 bg-[#FAF5E9] p-4 dark:border-[#4F4023] dark:bg-[#242016]">
                <p className="text-xs font-bold text-[#7C5220] dark:text-[#E2B459]">
                  {quizSelected === activeQuiz.correctIndex
                    ? 'शाबाश! बिल्कुल सही जवाब।'
                    : `सही जवाब: ${activeQuiz.options[activeQuiz.correctIndex]}`}
                </p>
                <p className="text-xs leading-relaxed text-[var(--app-ink)]">
                  {activeQuiz.explanationHi}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuizOffset((v) => v + 1);
                    setExtraQuizSelected(null);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-[#F6F4EF] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                >
                  <span>अगला सवाल खेलें</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* === PANEL 4: MOOD GUIDANCE + PRIVATE GRATITUDE/SHUKR DIARY === */}
        {activeTab === 'mood' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Mood Guidance */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-[var(--app-ink)]">आज मन कैसा महसूस कर रहा है?</p>
              <div className="grid grid-cols-2 gap-1.5">
                {moodItems.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setSpeakingId(null);
                      setSelectedMoodId(m.id);
                    }}
                    className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold cursor-pointer ${
                      m.id === selectedMoodId
                        ? 'bg-[#1A4A43] text-[#F6F4EF] dark:bg-[#E2B459] dark:text-[#101615]'
                        : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    {m.labelHi}
                  </button>
                ))}
              </div>
              <div className="space-y-2 rounded-2xl border border-[#D4B574]/45 bg-[#FAF5E9]/80 p-4 dark:border-[#4F4023] dark:bg-[#221F16]">
                <p className="text-xs font-bold text-[#7C5220] dark:text-[#E2B459]">
                  {activeMood.titleHi}
                </p>
                {activeMood.arabicOrSanskrit && (
                  <p
                    dir={isMuslim ? 'rtl' : 'ltr'}
                    lang={isMuslim ? 'ar' : 'hi'}
                    className="text-base font-semibold text-[#1A4A43] dark:text-[#E8C97E]"
                  >
                    {activeMood.arabicOrSanskrit}
                  </p>
                )}
                <p className="storybook-prose-hi text-sm leading-relaxed text-[var(--app-ink)]">
                  {activeMood.lineHi}
                </p>
                <p className="text-xs font-medium text-[var(--app-muted)]">
                  सुझाव: {activeMood.actionHi}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const id = `mood-${activeMood.id}`;
                      if (speakingId === id) {
                        stopSpeech();
                        setSpeakingId(null);
                        return;
                      }
                      stopSpeech();
                      setSpeakingId(id);
                      const ok = speakText(
                        `${activeMood.titleHi}। ${activeMood.lineHi} सुझाव: ${activeMood.actionHi}`,
                        {
                          fallbackLang: 'hi-IN',
                          onEnd: () => setSpeakingId(null),
                          onError: () => setSpeakingId(null),
                        }
                      );
                      if (!ok) setSpeakingId(null);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 text-xs font-medium text-[var(--app-ink)] cursor-pointer"
                  >
                    {speakingId === `mood-${activeMood.id}` ? (
                      <Square className="h-3 w-3 fill-current" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    <span>{speakingId === `mood-${activeMood.id}` ? 'रोकें' : 'सुनें'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const txt = `${activeMood.titleHi}\n${activeMood.lineHi}\nसुझाव: ${activeMood.actionHi}`;
                      void navigator.clipboard.writeText(txt).then(() => {
                        setCopiedId(activeMood.id);
                        window.setTimeout(() => setCopiedId(null), 1600);
                      });
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 text-xs font-medium text-[var(--app-ink)] cursor-pointer"
                  >
                    {copiedId === activeMood.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>कॉपी</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Private Gratitude / Shukr Diary */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-4 w-4 text-[#1A4A43] dark:text-[#E2B459]" />
                <p className="text-xs font-bold text-[var(--app-ink)]">
                  {isMuslim ? 'मेरी निजी शुक्र व दुआ डायरी' : 'मेरी निजी आभार व संकल्प डायरी'}
                </p>
              </div>
              <form onSubmit={handleSaveDiary} className="space-y-2">
                <textarea
                  rows={2}
                  value={diaryInput}
                  onChange={(e) => setDiaryInput(e.target.value)}
                  placeholder={
                    isMuslim
                      ? 'आज किस नेमत के लिए अल्हम्दुलिल्लाह या क्या दुआ है?'
                      : 'आज किस बात के लिए धन्यवाद या कल का क्या संकल्प है?'
                  }
                  className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-3 text-sm text-[var(--app-ink)] focus:outline-none focus:ring-2 focus:ring-[#1A4A43] dark:focus:ring-[#E2B459]"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--app-muted)]">
                    सिर्फ़ आपके फ़ोन में निजी रूप से सुरक्षित
                  </span>
                  <button
                    type="submit"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#1A4A43] px-4 text-xs font-semibold text-[#F6F4EF] cursor-pointer dark:bg-[#E2B459] dark:text-[#101615]"
                  >
                    {diarySavedToast ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>सहेजा गया</span>
                      </>
                    ) : (
                      <span>सहेजें</span>
                    )}
                  </button>
                </div>
              </form>

              {filteredDiary.length > 0 && (
                <div className="max-h-[150px] space-y-1.5 overflow-y-auto pr-1">
                  {filteredDiary.slice(0, 6).map((entry) => (
                    <div
                      key={`${entry.faithMode}-${entry.dateKey}`}
                      className="flex items-start justify-between gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)]/60 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold tabular-nums text-[#8C5A1E] dark:text-[#E2B459]">
                          {entry.dateKey}
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--app-ink)]">
                          {entry.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete diary entry"
                        onClick={() => handleDeleteDiary(entry.dateKey, entry.faithMode)}
                        className="shrink-0 rounded-lg p-1 text-[var(--app-muted)] hover:bg-red-50 hover:text-red-600 cursor-pointer dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
