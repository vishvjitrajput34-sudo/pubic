import type {FaithMode} from './appPreferences';

const HABITS_STORAGE_KEY = 'lanternleaf:dailyHabits:v1';

export interface GratitudeEntry {
  dateKey: string;
  faithMode: FaithMode;
  text: string;
  updatedAt: number;
}

export interface HabitStore {
  /** dateKey -> completed task IDs */
  completedByDate: Record<string, string[]>;
  /** dateKey -> count per preset id */
  counterByDate: Record<string, Record<string, number>>;
  lifetimeCounter: Record<FaithMode, number>;
  /** dateKey -> answered quiz question IDs */
  dailyQuizDone: Record<string, {questionId: string; selected: number; correct: boolean}>;
  quizStats: Record<FaithMode, {played: number; correct: number}>;
  gratitudeEntries: GratitudeEntry[];
  /** dateKey list when user opened app or finished a task */
  activeDays: string[];
  bestStreak: number;
}

export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function emptyStore(): HabitStore {
  return {
    completedByDate: {},
    counterByDate: {},
    lifetimeCounter: {hindu: 0, muslim: 0},
    dailyQuizDone: {},
    quizStats: {hindu: {played: 0, correct: 0}, muslim: {played: 0, correct: 0}},
    gratitudeEntries: [],
    activeDays: [],
    bestStreak: 0,
  };
}

export function loadHabitStore(): HabitStore {
  try {
    const raw = window.localStorage.getItem(HABITS_STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<HabitStore>;
    const base = emptyStore();
    return {
      completedByDate: parsed.completedByDate ?? base.completedByDate,
      counterByDate: parsed.counterByDate ?? base.counterByDate,
      lifetimeCounter: {
        hindu: Number(parsed.lifetimeCounter?.hindu ?? 0),
        muslim: Number(parsed.lifetimeCounter?.muslim ?? 0),
      },
      dailyQuizDone: parsed.dailyQuizDone ?? base.dailyQuizDone,
      quizStats: {
        hindu: {
          played: Number(parsed.quizStats?.hindu?.played ?? 0),
          correct: Number(parsed.quizStats?.hindu?.correct ?? 0),
        },
        muslim: {
          played: Number(parsed.quizStats?.muslim?.played ?? 0),
          correct: Number(parsed.quizStats?.muslim?.correct ?? 0),
        },
      },
      gratitudeEntries: Array.isArray(parsed.gratitudeEntries)
        ? parsed.gratitudeEntries.slice(0, 120)
        : [],
      activeDays: Array.isArray(parsed.activeDays)
        ? Array.from(new Set(parsed.activeDays)).slice(-400)
        : [],
      bestStreak: Number(parsed.bestStreak ?? 0),
    };
  } catch {
    return emptyStore();
  }
}

export function saveHabitStore(store: HabitStore): void {
  try {
    window.localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

export function computeStreak(activeDays: string[], todayKey: string): number {
  if (activeDays.length === 0) return 0;
  const set = new Set(activeDays);
  let streak = 0;
  const cursor = new Date(`${todayKey}T00:00:00`);
  for (let i = 0; i < 366; i++) {
    const k = getTodayDateKey(cursor);
    if (set.has(k)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      // Allow checking yesterday so streak doesn't flash 0 before first action today
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getLast7Days(today: Date = new Date()): Array<{dateKey: string; shortDay: string}> {
  const dayNames = ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'];
  const out: Array<{dateKey: string; shortDay: string}> = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    out.push({
      dateKey: getTodayDateKey(d),
      shortDay: dayNames[d.getDay()],
    });
  }
  return out;
}

export function markActiveDay(store: HabitStore, dateKey: string): HabitStore {
  if (store.activeDays.includes(dateKey)) return store;
  const activeDays = [...store.activeDays, dateKey].slice(-400);
  const current = computeStreak(activeDays, dateKey);
  return {
    ...store,
    activeDays,
    bestStreak: Math.max(store.bestStreak, current),
  };
}
