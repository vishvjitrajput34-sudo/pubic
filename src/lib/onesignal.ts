const DEFAULT_ONESIGNAL_APP_ID = '1c7878dd-0686-4089-b780-3bf44c68114e';

export const ONESIGNAL_APP_ID =
  (import.meta.env.VITE_ONESIGNAL_APP_ID as string | undefined)?.trim() ||
  DEFAULT_ONESIGNAL_APP_ID;

interface OneSignalLike {
  init: (config: Record<string, unknown>) => Promise<void>;
  Notifications?: {
    permission?: boolean;
    requestPermission?: () => Promise<void>;
  };
  User?: {
    PushSubscription?: {
      optedIn?: boolean;
      optIn?: () => Promise<void>;
    };
  };
}

declare global {
  interface Window {
    OneSignalDeferred?: Array<(oneSignal: OneSignalLike) => void | Promise<void>>;
    __lanternleafOneSignalLoaded?: boolean;
  }
}

const isPushTargetHost = (): boolean => {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return (
    host === 'pubic-omega.vercel.app' ||
    host.endsWith('.vercel.app') ||
    host === 'localhost' ||
    host === '127.0.0.1'
  );
};

export const loadOneSignal = (): void => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!navigator.onLine || !ONESIGNAL_APP_ID || !isPushTargetHost()) return;
  if (window.__lanternleafOneSignalLoaded) return;

  window.__lanternleafOneSignalLoaded = true;
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async (OneSignal) => {
    try {
      await OneSignal.init({
        appId: ONESIGNAL_APP_ID,
        serviceWorkerPath: 'push/onesignal/OneSignalSDKWorker.js',
        serviceWorkerParam: {scope: '/push/onesignal/'},
        allowLocalhostAsSecureOrigin: window.location.hostname === 'localhost',
        notifyButton: {enable: false},
      });
    } catch {
      // Silently ignore origin/network errors so app UX & offline PWA remain unaffected
    }
  });

  const script = document.createElement('script');
  script.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
};

export const subscribeOneSignalPush = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !navigator.onLine || !isPushTargetHost()) {
    return false;
  }
  loadOneSignal();
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    const timer = window.setTimeout(() => finish(false), 6000);
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async (OneSignal) => {
      try {
        if (OneSignal.Notifications?.requestPermission) {
          await OneSignal.Notifications.requestPermission();
        }
        if (OneSignal.User?.PushSubscription?.optIn) {
          await OneSignal.User.PushSubscription.optIn();
        }
        window.clearTimeout(timer);
        finish(Boolean(OneSignal.User?.PushSubscription?.optedIn ?? OneSignal.Notifications?.permission));
      } catch {
        window.clearTimeout(timer);
        finish(false);
      }
    });
  });
};
