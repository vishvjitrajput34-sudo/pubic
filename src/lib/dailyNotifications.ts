import {GITA_CHAPTERS, GITA_SHLOKAS, type GitaShloka} from '../data/gitaData';
import {
  getDailyIslamicHikmat,
  getDailySunnahGuidance,
  type DailySunnahGuidance,
  type IslamicHikmatQuote,
} from '../data/islamicData';
import {getDailySuvichar, type DailySuvichar} from '../data/suvicharData';
import type {FaithMode} from './appPreferences';
import {
  formatDateKey,
  getDailyRashifal,
  resolveInitialRashi,
  type DailyRashifal,
} from './dailyRashifal';
import {
  calculateHijriDate,
  calculateSalahTimings,
  INDIA_CITIES,
  loadHijriDayOffset,
  loadSavedCityId,
  type HijriDateInfo,
  type SalahTimings,
} from './hijri';
import {
  calculateHindiPanchang,
  HINDI_MONTHS_GREGORIAN,
  type HindiPanchangInfo,
} from './panchang';

export type DailyDigestTopic = 'suvichar' | 'rashifal' | 'panchang' | 'gita';

export interface DailyNotificationPrefs {
  enabled: boolean;
  timeHHMM: string;
  includeSuvichar: boolean;
  includeRashifal: boolean;
  includePanchang: boolean;
  includeGita: boolean;
}

export interface DailyStreakState {
  count: number;
  best: number;
  lastDateKey: string;
}

export interface DailyDigest {
  faithMode: FaithMode;
  dateKey: string;
  greeting: string;
  dateLabelHi: string;
  suvichar: DailySuvichar;
  suvicharTitle: string;
  rashifal: DailyRashifal;
  rashiOwnerName?: string;
  panchang: HindiPanchangInfo;
  gitaShloka: GitaShloka;
  gitaChapterTitle: string;
  hijri: HijriDateInfo;
  salah: SalahTimings;
  hikmat: IslamicHikmatQuote;
  sunnahGuidance: DailySunnahGuidance;
  activeTopics: DailyDigestTopic[];
}

const PREFS_KEY = 'lanternleaf:dailyNotifPrefs';
const STREAK_KEY = 'lanternleaf:dailyStreak';
const LAST_SEEN_KEY = 'lanternleaf:lastSeenNotifDateKey';
const LAST_FIRED_KEY = 'lanternleaf:lastFiredNotifDateKey';

export const DEFAULT_NOTIF_PREFS: DailyNotificationPrefs = {
  enabled: true,
  timeHHMM: '07:00',
  includeSuvichar: true,
  includeRashifal: true,
  includePanchang: true,
  includeGita: true,
};

export const getGreetingByHour = (hour = new Date().getHours()): string => {
  if (hour >= 4 && hour < 12) return 'शुभ प्रभात';
  if (hour >= 12 && hour < 17) return 'शुभ दोपहर';
  if (hour >= 17 && hour < 21) return 'शुभ संध्या';
  return 'शुभ रात्रि';
};

export const loadDailyNotifPrefs = (): DailyNotificationPrefs => {
  if (typeof window === 'undefined') return DEFAULT_NOTIF_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_NOTIF_PREFS;
    const parsed = JSON.parse(raw) as Partial<DailyNotificationPrefs>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      timeHHMM:
        typeof parsed.timeHHMM === 'string' && /^\d{2}:\d{2}$/.test(parsed.timeHHMM)
          ? parsed.timeHHMM
          : '07:00',
      includeSuvichar:
        typeof parsed.includeSuvichar === 'boolean' ? parsed.includeSuvichar : true,
      includeRashifal:
        typeof parsed.includeRashifal === 'boolean' ? parsed.includeRashifal : true,
      includePanchang:
        typeof parsed.includePanchang === 'boolean' ? parsed.includePanchang : true,
      includeGita: typeof parsed.includeGita === 'boolean' ? parsed.includeGita : true,
    };
  } catch {
    return DEFAULT_NOTIF_PREFS;
  }
};

export const saveDailyNotifPrefs = (prefs: DailyNotificationPrefs): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota failures
  }
};

export const getDailyStreak = (recordVisit = false): DailyStreakState => {
  const todayKey = formatDateKey(new Date());
  if (typeof window === 'undefined') {
    return {count: 1, best: 1, lastDateKey: todayKey};
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = formatDateKey(yesterday);

  let current: DailyStreakState = {count: 0, best: 0, lastDateKey: ''};
  try {
    const raw = window.localStorage.getItem(STREAK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyStreakState>;
      current = {
        count: typeof parsed.count === 'number' && parsed.count > 0 ? parsed.count : 0,
        best: typeof parsed.best === 'number' && parsed.best > 0 ? parsed.best : 0,
        lastDateKey: typeof parsed.lastDateKey === 'string' ? parsed.lastDateKey : '',
      };
    }
  } catch {
    // Ignore malformed storage
  }

  if (!recordVisit) {
    return current.count > 0 ? current : {count: 1, best: 1, lastDateKey: todayKey};
  }

  if (current.lastDateKey === todayKey && current.count > 0) {
    return current;
  }

  const nextCount = current.lastDateKey === yesterdayKey ? current.count + 1 : 1;
  const next: DailyStreakState = {
    count: nextCount,
    best: Math.max(current.best, nextCount),
    lastDateKey: todayKey,
  };
  try {
    window.localStorage.setItem(STREAK_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
};

const getDailyGitaShloka = (date: Date): {shloka: GitaShloka; chapterTitle: string} => {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
  const idx = Math.abs(dayOfYear * 7 + date.getFullYear()) % GITA_SHLOKAS.length;
  const shloka = GITA_SHLOKAS[idx] ?? GITA_SHLOKAS[0];
  const chapter = GITA_CHAPTERS.find((c) => c.chapter === shloka.chapter);
  return {
    shloka,
    chapterTitle: chapter?.titleHi ?? `अध्याय ${shloka.chapter}`,
  };
};

export const buildDailyDigest = (
  date = new Date(),
  prefs: DailyNotificationPrefs = loadDailyNotifPrefs(),
  faithMode: FaithMode = 'hindu'
): DailyDigest => {
  const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dateKey = formatDateKey(normalized);
  const suvicharData = getDailySuvichar(normalized);
  const resolvedRashi = resolveInitialRashi();
  const rashifal = getDailyRashifal(normalized, resolvedRashi.rashiIndex);
  const panchang = calculateHindiPanchang(normalized);
  const {shloka: gitaShloka, chapterTitle: gitaChapterTitle} =
    getDailyGitaShloka(normalized);
  const city =
    INDIA_CITIES.find((c) => c.id === loadSavedCityId()) ?? INDIA_CITIES[0];
  const hijri = calculateHijriDate(normalized, loadHijriDayOffset());
  const salah = calculateSalahTimings(normalized, city, true);
  const hikmat = getDailyIslamicHikmat(normalized).quote;
  const sunnahGuidance = getDailySunnahGuidance(normalized);

  const activeTopics: DailyDigestTopic[] = [];
  if (prefs.includeSuvichar) activeTopics.push('suvichar');
  if (prefs.includeRashifal) activeTopics.push('rashifal');
  if (prefs.includePanchang) activeTopics.push('panchang');
  if (prefs.includeGita) activeTopics.push('gita');
  if (activeTopics.length === 0) activeTopics.push('suvichar');

  const dateLabelHi = `${normalized.getDate()} ${HINDI_MONTHS_GREGORIAN[normalized.getMonth()]} ${normalized.getFullYear()}`;

  return {
    faithMode,
    dateKey,
    greeting:
      faithMode === 'muslim' ? 'अस्सलामु अलैकुम' : getGreetingByHour(date.getHours()),
    dateLabelHi,
    suvichar: suvicharData.suvichar,
    suvicharTitle: suvicharData.weekdayMeta.title,
    rashifal,
    rashiOwnerName: resolvedRashi.profile?.name,
    panchang,
    gitaShloka,
    gitaChapterTitle,
    hijri,
    salah,
    hikmat,
    sunnahGuidance,
    activeTopics,
  };
};

export const getUnreadDigestCount = (prefs: DailyNotificationPrefs): number => {
  if (typeof window === 'undefined' || !prefs.enabled) return 0;
  const todayKey = formatDateKey(new Date());
  try {
    if (window.localStorage.getItem(LAST_SEEN_KEY) === todayKey) return 0;
  } catch {
    return 0;
  }
  const count = [
    prefs.includeSuvichar,
    prefs.includeRashifal,
    prefs.includePanchang,
    prefs.includeGita,
  ].filter(Boolean).length;
  return Math.max(1, count);
};

export const markDigestSeenToday = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_SEEN_KEY, formatDateKey(new Date()));
  } catch {
    // Ignore storage errors
  }
};

export const getNotificationPermissionStatus = ():
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported' => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
};

export const requestNotificationPermission = async (): Promise<
  'granted' | 'denied' | 'default' | 'unsupported'
> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
};

export const buildCombinedNotificationContent = (
  digest: DailyDigest,
  prefs: DailyNotificationPrefs
): {title: string; body: string} => {
  if (digest.faithMode === 'muslim') {
    const parts: string[] = [];
    if (prefs.includeSuvichar) {
      parts.push(`“${digest.hikmat.thoughtHi}” (${digest.hikmat.sourceHi})`);
    }
    if (prefs.includePanchang) {
      parts.push(`${digest.hijri.formattedHi} · फ़ज्र ${digest.salah.fajr}`);
    }
    if (prefs.includeRashifal && parts.length < 3) {
      parts.push(`आज का सुन्नत अमल: ${digest.sunnahGuidance.sunnahDeedHi}`);
    }
    return {
      title: `${digest.greeting} · Lanternleaf दैनिक अपडेट`,
      body: parts.join('\n') || digest.hikmat.thoughtHi,
    };
  }

  const parts: string[] = [];
  if (prefs.includeSuvichar) {
    parts.push(`“${digest.suvichar.thought.slice(0, 82)}${digest.suvichar.thought.length > 82 ? '…' : ''}”`);
  }
  if (prefs.includeRashifal) {
    parts.push(
      `${digest.rashifal.rashiNameHi}: ${digest.rashifal.moodTitle} · शुभ रंग: ${digest.rashifal.dressAdvice.primaryColorName}`
    );
  }
  if (prefs.includePanchang) {
    parts.push(`${digest.panchang.tithi} (${digest.panchang.nakshatra})`);
  }
  if (prefs.includeGita && parts.length < 3) {
    parts.push(`गीता ${digest.gitaShloka.chapter}.${digest.gitaShloka.verse}: ${digest.gitaShloka.sutra}`);
  }
  const title = `${digest.greeting} · Lanternleaf दैनिक अपडेट`;
  const body = parts.join('\n') || digest.suvichar.thought;
  return {title, body};
};

export const sendSystemNotification = async (
  title: string,
  body: string,
  tag = 'lanternleaf-daily'
): Promise<'sent' | 'denied' | 'default' | 'unsupported'> => {
  const permission = getNotificationPermissionStatus();
  if (permission !== 'granted') return permission;

  const options: NotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag,
  };

  // Prefer Service Worker showNotification — required on Android Chrome / installed PWAs
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 1200)),
      ]);
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return 'sent';
      }
    } catch {
      // Fall back to direct Notification constructor
    }
  }

  try {
    new Notification(title, options);
    return 'sent';
  } catch {
    return 'unsupported';
  }
};

export const shouldFireDailyReminderNow = (
  prefs: DailyNotificationPrefs,
  now = new Date()
): boolean => {
  if (typeof window === 'undefined' || !prefs.enabled) return false;
  if (getNotificationPermissionStatus() !== 'granted') return false;

  const todayKey = formatDateKey(now);
  try {
    if (window.localStorage.getItem(LAST_FIRED_KEY) === todayKey) return false;
  } catch {
    return false;
  }

  const [hh, mm] = prefs.timeHHMM.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(hh) || Number.isNaN(mm)) return false;

  const currentMins = now.getHours() * 60 + now.getMinutes();
  const targetMins = hh * 60 + mm;
  return currentMins >= targetMins;
};

export const markReminderFiredToday = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_FIRED_KEY, formatDateKey(new Date()));
  } catch {
    // Ignore storage errors
  }
};
