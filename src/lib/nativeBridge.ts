import {Capacitor} from '@capacitor/core';
import type {DailyNotificationPrefs} from './dailyNotifications';

const DEFAULT_REMOTE_API_ORIGIN = 'https://pubic-omega.vercel.app';
const DAILY_ALARM_ID = 7001;

export const isNativePlatform = (): boolean => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

/**
 * Inside the standalone Capacitor Android APK, relative `/api/...` routes don't
 * exist locally — point them at the live Vercel backend (overridable via VITE_API_BASE_URL).
 * On web/Vercel PWA, keep relative URLs (`''`).
 */
export const getApiBaseUrl = (): string => {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (isNativePlatform()) {
    return DEFAULT_REMOTE_API_ORIGIN;
  }
  return '';
};

export const hideNativeSplash = async (): Promise<void> => {
  if (!isNativePlatform()) return;
  try {
    const {SplashScreen} = await import('@capacitor/splash-screen');
    await SplashScreen.hide();
  } catch {
    // Ignore when splash plugin is unavailable
  }
};

export const syncNativeStatusBar = async (isDark: boolean): Promise<void> => {
  if (!isNativePlatform()) return;
  try {
    const {StatusBar, Style} = await import('@capacitor/status-bar');
    await StatusBar.setOverlaysWebView({overlay: false});
    await StatusBar.setBackgroundColor({
      color: isDark ? '#101615' : '#F6F4EF',
    });
    await StatusBar.setStyle({
      style: isDark ? Style.Dark : Style.Light,
    });
  } catch {
    // Ignore on platforms without status bar plugin
  }
};

export const triggerLightHaptic = async (): Promise<void> => {
  if (!isNativePlatform()) return;
  try {
    const {Haptics, ImpactStyle} = await import('@capacitor/haptics');
    await Haptics.impact({style: ImpactStyle.Light});
  } catch {
    // Ignore haptic failures on devices without motor
  }
};

/**
 * Handles the Android hardware back button cleanly:
 * calls `onBack()`, and minimizes/exits the app only if `onBack()` returns false.
 */
export const initNativeBackButton = (onBack: () => boolean): (() => void) => {
  if (!isNativePlatform()) return () => {};
  let removed = false;
  let handleRef: {remove: () => Promise<void>} | null = null;

  void import('@capacitor/app').then(async ({App}) => {
    if (removed) return;
    try {
      const listener = await App.addListener('backButton', () => {
        const handled = onBack();
        if (!handled) {
          void App.exitApp();
        }
      });
      if (removed) {
        void listener.remove();
      } else {
        handleRef = listener;
      }
    } catch {
      // Ignore plugin unavailability
    }
  });

  return () => {
    removed = true;
    if (handleRef) {
      void handleRef.remove();
      handleRef = null;
    }
  };
};

export const requestNativeNotificationPermission = async (): Promise<
  'granted' | 'denied' | 'unsupported'
> => {
  if (!isNativePlatform()) return 'unsupported';
  try {
    const {LocalNotifications} = await import('@capacitor/local-notifications');
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return 'granted';
    const next = await LocalNotifications.requestPermissions();
    return next.display === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
};

/**
 * Schedules a true repeating offline daily alarm notification via Android
 * AlarmManager (`every: 'day'`) — works even when the app is completely closed
 * and without internet!
 */
export const scheduleNativeDailyNotification = async (
  prefs: DailyNotificationPrefs,
  title: string,
  body: string
): Promise<boolean> => {
  if (!isNativePlatform()) return false;
  try {
    const {LocalNotifications} = await import('@capacitor/local-notifications');
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') return false;

    await LocalNotifications.cancel({notifications: [{id: DAILY_ALARM_ID}]});
    if (!prefs.enabled) return true;

    const [hh, mm] = prefs.timeHHMM.split(':').map((n) => parseInt(n, 10));
    const hour = Number.isNaN(hh) ? 7 : Math.min(23, Math.max(0, hh));
    const minute = Number.isNaN(mm) ? 0 : Math.min(59, Math.max(0, mm));

    await LocalNotifications.schedule({
      notifications: [
        {
          id: DAILY_ALARM_ID,
          title,
          body,
          schedule: {
            on: {hour, minute},
            repeats: true,
            allowWhileIdle: true,
          },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
};

export const sendNativeTestNotification = async (
  title: string,
  body: string
): Promise<boolean> => {
  if (!isNativePlatform()) return false;
  try {
    const {LocalNotifications} = await import('@capacitor/local-notifications');
    const perm = await requestNativeNotificationPermission();
    if (perm !== 'granted') return false;

    await LocalNotifications.schedule({
      notifications: [
        {
          id: Math.floor(Date.now() % 1000000) + 1000,
          title,
          body,
          schedule: {at: new Date(Date.now() + 800)},
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
};
