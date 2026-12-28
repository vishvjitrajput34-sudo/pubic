import {useEffect, useState} from 'react';
import {registerSW} from 'virtual:pwa-register';

export type UpdateCheckResult = 'update-available' | 'up-to-date' | 'offline' | 'unsupported' | 'error';

export interface AppUpdateState {
  updateAvailable: boolean;
  offlineReady: boolean;
  dismissed: boolean;
  lastCheckedAt: number | null;
}

type Listener = (state: AppUpdateState) => void;

const state: AppUpdateState = {
  updateAvailable: false,
  offlineReady: false,
  dismissed: false,
  lastCheckedAt: null,
};

const listeners = new Set<Listener>();
let swRegistration: ServiceWorkerRegistration | null = null;
let updateSwFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let initialized = false;

function emit() {
  const snapshot: AppUpdateState = {...state};
  listeners.forEach((fn) => fn(snapshot));
}

export function initAppUpdater(): void {
  if (initialized || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }
  initialized = true;

  try {
    updateSwFn = registerSW({
      immediate: true,
      onNeedRefresh() {
        state.updateAvailable = true;
        state.dismissed = false;
        emit();
      },
      onOfflineReady() {
        state.offlineReady = true;
        emit();
      },
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          swRegistration = registration;
          // If a worker is already waiting from a previous visit, surface it right away
          if (registration.waiting) {
            state.updateAvailable = true;
            state.dismissed = false;
            emit();
          }
          // Periodically check for updates every 30 minutes while app stays open
          window.setInterval(() => {
            if (navigator.onLine) {
              void registration.update().catch(() => {});
            }
          }, 30 * 60 * 1000);
        }
      },
      onRegisterError() {
        // Ignore gracefully in restricted WebViews / iframes
      },
    });

    // Automatically check when the user switches back to the app or reconnects to internet
    const quietCheck = () => {
      if (navigator.onLine && swRegistration) {
        void swRegistration.update().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') quietCheck();
    });
    window.addEventListener('online', quietCheck);
  } catch {
    // Ignore in unsupported environments
  }
}

export function dismissUpdateBanner(): void {
  state.dismissed = true;
  emit();
}

export async function checkForAppUpdate(): Promise<UpdateCheckResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'offline';
  }
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return 'unsupported';
  }
  try {
    const reg = swRegistration ?? (await navigator.serviceWorker.getRegistration()) ?? null;
    if (!reg) {
      return 'up-to-date';
    }
    swRegistration = reg;
    await reg.update();
    state.lastCheckedAt = Date.now();

    if (reg.waiting) {
      state.updateAvailable = true;
      state.dismissed = false;
      emit();
      return 'update-available';
    }

    // Briefly wait if a new worker is currently downloading/installing
    if (reg.installing) {
      const found = await new Promise<boolean>((resolve) => {
        const installing = reg.installing!;
        const timer = window.setTimeout(() => resolve(Boolean(reg.waiting)), 6000);
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            window.clearTimeout(timer);
            resolve(true);
          } else if (installing.state === 'redundant') {
            window.clearTimeout(timer);
            resolve(false);
          }
        });
      });
      if (found) {
        state.updateAvailable = true;
        state.dismissed = false;
        emit();
        return 'update-available';
      }
    }

    emit();
    return state.updateAvailable ? 'update-available' : 'up-to-date';
  } catch {
    return 'error';
  }
}

export async function applyAppUpdate(): Promise<void> {
  if (updateSwFn) {
    try {
      await updateSwFn(true);
      return;
    } catch {
      // Fallback below
    }
  }
  if (swRegistration?.waiting) {
    swRegistration.waiting.postMessage({type: 'SKIP_WAITING'});
    window.setTimeout(() => window.location.reload(), 300);
    return;
  }
  window.location.reload();
}

/**
 * Safely clears ONLY cached web app files & old service workers (never touches
 * IndexedDB stories, bookmarks, or user preferences) and reloads the latest build.
 */
export async function forceRefreshApp(): Promise<void> {
  try {
    if (typeof caches !== 'undefined') {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    // Continue to reload
  }
  window.location.reload();
}

export function useAppUpdate(): AppUpdateState {
  const [snapshot, setSnapshot] = useState<AppUpdateState>({...state});

  useEffect(() => {
    listeners.add(setSnapshot);
    setSnapshot({...state});
    return () => {
      listeners.delete(setSnapshot);
    };
  }, []);

  return snapshot;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as {standalone?: boolean}).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const {outcome} = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}
