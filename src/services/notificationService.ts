import { AppSettings, Language } from '../types';
import { saveNotificationSchedule } from '../storage/db';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

interface CapacitorLocalNotificationsPlugin {
  checkPermissions?: () => Promise<{ display: string }>;
  requestPermissions?: () => Promise<{ display: string }>;
  schedule?: (options: {
    notifications: Array<{
      id: number;
      title: string;
      body: string;
      schedule?: { at?: Date; repeats?: boolean; every?: 'day'; on?: { hour: number; minute: number } };
      extra?: Record<string, unknown>;
    }>;
  }) => Promise<void>;
  cancel?: (options: { notifications: Array<{ id: number }> }) => Promise<void>;
}

function getCapacitorLocalNotifications(): CapacitorLocalNotificationsPlugin | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as unknown as {
    Capacitor?: { Plugins?: { LocalNotifications?: CapacitorLocalNotificationsPlugin } };
  }).Capacitor;
  return cap?.Plugins?.LocalNotifications ?? null;
}

export function isNotificationSupported(): boolean {
  if (getCapacitorLocalNotifications()) return true;
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function isServiceWorkerSupported(): boolean {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
}

export function getNotificationPermission(): NotificationPermissionState {
  if (!isNotificationSupported()) return 'unsupported';
  if (typeof Notification === 'undefined') return 'default';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  const nativePlugin = getCapacitorLocalNotifications();
  if (nativePlugin?.requestPermissions) {
    try {
      const res = await nativePlugin.requestPermissions();
      return res.display === 'granted' ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  if (Notification.permission === 'granted') return 'granted';
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return 'denied';
  }
}

async function getActiveServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!isServiceWorkerSupported()) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing) return existing;
    const ready = await Promise.race<ServiceWorkerRegistration | null>([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 2500)),
    ]);
    return ready;
  } catch {
    return null;
  }
}

const REMINDER_COPY: Record<
  Language,
  {
    dailyTitle: string;
    dailyBody: string;
    goldenTitle: string;
    goldenBody: string;
  }
> = {
  tr: {
    dailyTitle: 'Pozora — Günün Poz İlhamı',
    dailyBody: 'Yeni bir editoryal kadraj dene. 36 hazır poz ve otomatik lens ayarların seni bekliyor.',
    goldenTitle: 'Pozora — Altın Saat Işığı',
    goldenBody: 'Yumuşak gün batımı ışığı için 35mm veya 50mm lensinle hayalindeki kareyi yakala.',
  },
  en: {
    dailyTitle: 'Pozora — Daily Pose Inspiration',
    dailyBody: 'Try a new editorial frame today. 36 curated poses and automatic lens presets are ready.',
    goldenTitle: 'Pozora — Golden Hour Light',
    goldenBody: 'Soft sunset light is ideal—open your 35mm or 50mm viewfinder and capture your vision.',
  },
  de: {
    dailyTitle: 'Pozora — Posen-Inspiration des Tages',
    dailyBody: 'Entdecke einen neuen Bildausschnitt. 36 kuratierte Posen und Objektiv-Presets warten auf dich.',
    goldenTitle: 'Pozora — Goldene Stunde',
    goldenBody: 'Perfektes weiches Licht für 35mm oder 50mm Aufnahmen. Öffne Pozora und fang dein Bild ein.',
  },
  fr: {
    dailyTitle: 'Pozora — Inspiration Pose du Jour',
    dailyBody: 'Essayez un nouveau cadrage éditorial. 36 poses et préréglages optiques vous attendent.',
    goldenTitle: 'Pozora — Lumière Dorée',
    goldenBody: 'La lumière douce du soir est idéale avec votre optique 35mm ou 50mm.',
  },
  es: {
    dailyTitle: 'Pozora — Inspiración de Pose Diaria',
    dailyBody: 'Prueba un nuevo encuadre editorial. 36 poses curadas y lentes automáticos te esperan.',
    goldenTitle: 'Pozora — Luz de Hora Dorada',
    goldenBody: 'Aprovecha la luz cálida del atardecer con tu lente de 35mm o 50mm.',
  },
  it: {
    dailyTitle: 'Pozora — Ispirazione Posa del Giorno',
    dailyBody: 'Prova una nuova inquadratura editoriale. 36 pose curate e preset ottici ti aspettano.',
    goldenTitle: 'Pozora — Luce dell’Ora d’Oro',
    goldenBody: 'La luce morbida del tramonto è perfetta per il tuo obiettivo 35mm o 50mm.',
  },
};

/**
 * Persists notification schedule to IndexedDB (shared with sw.ts) and registers
 * Periodic Background Sync (PWA closed-app delivery) + Capacitor LocalNotifications (iOS/Android).
 */
export async function syncBackgroundNotifications(
  settings: AppSettings
): Promise<{ periodicSyncRegistered: boolean; nativeScheduled: boolean }> {
  const copy = REMINDER_COPY[settings.language] ?? REMINDER_COPY.en;
  const enabled = Boolean(
    settings.notificationsEnabled && (settings.dailyPoseReminder || settings.goldenHourReminder)
  );

  await saveNotificationSchedule({
    enabled,
    dailyPoseReminder: settings.dailyPoseReminder,
    goldenHourReminder: settings.goldenHourReminder,
    reminderTime: settings.reminderTime || '17:30',
    title: copy.dailyTitle,
    body: copy.dailyBody,
    goldenTitle: copy.goldenTitle,
    goldenBody: copy.goldenBody,
  });

  // 1. Native Capacitor LocalNotifications bridge (iOS & Android closed-app notifications)
  let nativeScheduled = false;
  const nativePlugin = getCapacitorLocalNotifications();
  if (nativePlugin) {
    try {
      await nativePlugin.cancel?.({ notifications: [{ id: 1001 }, { id: 1002 }] });
      if (enabled && nativePlugin.schedule) {
        const [hour = 17, minute = 30] = (settings.reminderTime || '17:30')
          .split(':')
          .map((n) => Number(n));
        const items: Array<{
          id: number;
          title: string;
          body: string;
          schedule: { repeats: boolean; every: 'day'; on: { hour: number; minute: number } };
          extra: Record<string, unknown>;
        }> = [];
        if (settings.dailyPoseReminder) {
          items.push({
            id: 1001,
            title: copy.dailyTitle,
            body: copy.dailyBody,
            schedule: { repeats: true, every: 'day', on: { hour, minute } },
            extra: { url: '/?tab=discover' },
          });
        }
        if (settings.goldenHourReminder) {
          items.push({
            id: 1002,
            title: copy.goldenTitle,
            body: copy.goldenBody,
            schedule: {
              repeats: true,
              every: 'day',
              on: { hour: Math.min(23, hour), minute },
            },
            extra: { url: '/?tab=camera' },
          });
        }
        if (items.length > 0) {
          await nativePlugin.schedule({ notifications: items });
          nativeScheduled = true;
        }
      }
    } catch {
      // Native scheduling skipped if unavailable
    }
  }

  // 2. Web Service Worker Periodic Background Sync (installed PWA closed-app delivery)
  let periodicSyncRegistered = false;
  const reg = await getActiveServiceWorkerRegistration();
  if (reg) {
    const periodicSync = (
      reg as ServiceWorkerRegistration & {
        periodicSync?: {
          register: (tag: string, options: { minInterval: number }) => Promise<void>;
          unregister: (tag: string) => Promise<void>;
        };
      }
    ).periodicSync;

    if (periodicSync) {
      try {
        if (enabled) {
          await periodicSync.register('poz-daily-inspiration', {
            minInterval: 12 * 60 * 60 * 1000, // 12 hours
          });
          periodicSyncRegistered = true;
        } else {
          await periodicSync.unregister('poz-daily-inspiration');
        }
      } catch {
        // Periodic sync requires installed PWA permission in Chromium
      }
    }
  }

  return { periodicSyncRegistered, nativeScheduled };
}

/**
 * Triggers a real OS-level notification through the Service Worker (or native Capacitor plugin).
 */
export async function sendInstantTestNotification(
  title: string,
  body: string,
  url = '/?tab=camera'
): Promise<boolean> {
  const perm = await requestNotificationPermission();
  if (perm !== 'granted') return false;

  const reg = await getActiveServiceWorkerRegistration();
  if (reg) {
    try {
      await reg.showNotification(title, {
        body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: 'poz-test-instant',
        data: { url },
      });
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof Notification !== 'undefined') {
    try {
      new Notification(title, {
        body,
        icon: '/pwa-192x192.png',
        tag: 'poz-test-instant',
      });
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Schedules a delayed Service Worker background notification (default 8s) using SW event.waitUntil,
 * so the user can minimize or close the app right after tapping and still receive the notification.
 */
export async function scheduleBackgroundTestNotification(
  title: string,
  body: string,
  delayMs = 8000,
  url = '/?tab=camera'
): Promise<'service-worker' | 'native' | 'fallback' | 'denied'> {
  const perm = await requestNotificationPermission();
  if (perm !== 'granted') return 'denied';

  const nativePlugin = getCapacitorLocalNotifications();
  if (nativePlugin?.schedule) {
    try {
      await nativePlugin.schedule({
        notifications: [
          {
            id: 1099,
            title,
            body,
            schedule: { at: new Date(Date.now() + delayMs) },
            extra: { url },
          },
        ],
      });
      return 'native';
    } catch {
      // Fallback to service worker
    }
  }

  const reg = await getActiveServiceWorkerRegistration();
  const worker = reg?.active || navigator.serviceWorker?.controller;
  if (worker) {
    worker.postMessage({
      type: 'SCHEDULE_BACKGROUND_TEST',
      title,
      body,
      delayMs,
      url,
    });
    return 'service-worker';
  }

  // Fallback timer if SW isn't active yet
  window.setTimeout(() => {
    void sendInstantTestNotification(title, body, url);
  }, delayMs);
  return 'fallback';
}
