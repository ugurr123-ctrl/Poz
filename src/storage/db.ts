import {
  AppSettings,
  CapturedPhoto,
  ReferenceCollection,
  ReferenceItem,
} from '../types';
import { detectSystemLanguage, translations } from '../i18n/translations';

const DB_NAME = 'poz-camera-db';
const DB_VERSION = 1;

const STORES = {
  REFERENCES: 'references',
  COLLECTIONS: 'collections',
  PHOTOS: 'photos',
  META: 'meta',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  language: detectSystemLanguage(),
  cameraQuality: 'high',
  defaultAspectRatio: '3:4',
  defaultGhostOpacity: 40,
  shutterSound: true,
  haptics: true,
  autoCaptureThreshold: 90,
  saveOriginalCopy: true,
  autoSaveToPhotos: false,
  defaultDateStamp: false,
  showAlbumMetadata: true,
  onboardingCompleted: false,
  premiumPreviewEnabled: false,
  notificationsEnabled: false,
  dailyPoseReminder: true,
  goldenHourReminder: true,
  reminderTime: '17:30',
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.REFERENCES)) {
        const refStore = db.createObjectStore(STORES.REFERENCES, { keyPath: 'id' });
        refStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.COLLECTIONS)) {
        db.createObjectStore(STORES.COLLECTIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.PHOTOS)) {
        const photoStore = db.createObjectStore(STORES.PHOTOS, { keyPath: 'id' });
        photoStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.META)) {
        db.createObjectStore(STORES.META, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });

  return dbPromise;
}

async function runTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = operation(store);
    // A request can succeed before the transaction commits. Wait for commit so
    // an abort after a successful put is never reported as a saved photo.
    let result: T;
    req.onsuccess = () => { result = req.result; };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error ?? new DOMException('Storage transaction aborted', 'AbortError'));
  });
}

// Settings & Meta
export async function loadSettings(): Promise<AppSettings> {
  try {
    const record = await runTx<{ key: string; value: Partial<AppSettings> } | undefined>(
      STORES.META,
      'readonly',
      (store) => store.get('settings')
    );
    if (!record?.value) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...record.value };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await runTx(STORES.META, 'readwrite', (store) =>
    store.put({ key: 'settings', value: settings })
  );
}

export async function loadDiscoverFavorites(): Promise<string[]> {
  try {
    const record = await runTx<{ key: string; value: string[] } | undefined>(
      STORES.META,
      'readonly',
      (store) => store.get('discoverFavorites')
    );
    return record?.value ?? [];
  } catch {
    return [];
  }
}

export async function saveDiscoverFavorites(ids: string[]): Promise<void> {
  await runTx(STORES.META, 'readwrite', (store) =>
    store.put({ key: 'discoverFavorites', value: ids })
  );
}

export interface StoredNotificationSchedule {
  enabled: boolean;
  dailyPoseReminder: boolean;
  goldenHourReminder: boolean;
  reminderTime: string;
  title: string;
  body: string;
  goldenTitle: string;
  goldenBody: string;
  lastDeliveredDate?: string;
}

export async function saveNotificationSchedule(
  schedule: StoredNotificationSchedule
): Promise<void> {
  try {
    const existing = await runTx<{ key: string; value: StoredNotificationSchedule } | undefined>(
      STORES.META,
      'readonly',
      (store) => store.get('notificationSchedule')
    );
    await runTx(STORES.META, 'readwrite', (store) =>
      store.put({
        key: 'notificationSchedule',
        value: {
          ...schedule,
          lastDeliveredDate: existing?.value?.lastDeliveredDate,
        },
      })
    );
  } catch {
    // Ignore storage error when IndexedDB is restricted
  }
}

// Collections
export async function loadCollections(language = DEFAULT_SETTINGS.language): Promise<ReferenceCollection[]> {
  const existing = await runTx<ReferenceCollection[]>(STORES.COLLECTIONS, 'readonly', (store) =>
    store.getAll()
  );

  if (existing.length > 0) {
    return existing.sort((a, b) => a.createdAt - b.createdAt);
  }

  const names = (translations[language] ?? translations.en).references.defaultCollections;
  const now = Date.now();
  const seeded: ReferenceCollection[] = [
    { id: 'col-vacation', name: names.vacation, createdAt: now, isDefault: true },
    { id: 'col-instagram', name: names.instagram, createdAt: now + 1, isDefault: true },
    { id: 'col-couple', name: names.couple, createdAt: now + 2, isDefault: true },
    { id: 'col-cafe', name: names.cafe, createdAt: now + 3, isDefault: true },
    { id: 'col-night', name: names.night, createdAt: now + 4, isDefault: true },
  ];

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORES.COLLECTIONS, 'readwrite');
    const store = tx.objectStore(STORES.COLLECTIONS);
    for (const col of seeded) {
      store.put(col);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new DOMException('Storage transaction aborted', 'AbortError'));
  });

  return seeded;
}

export async function upsertCollection(collection: ReferenceCollection): Promise<void> {
  await runTx(STORES.COLLECTIONS, 'readwrite', (store) => store.put(collection));
}

export async function deleteCollectionById(id: string): Promise<void> {
  await runTx(STORES.COLLECTIONS, 'readwrite', (store) => store.delete(id));
}

// References
export async function loadReferences(): Promise<ReferenceItem[]> {
  const items = await runTx<ReferenceItem[]>(STORES.REFERENCES, 'readonly', (store) =>
    store.getAll()
  );
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveReference(item: ReferenceItem): Promise<void> {
  await runTx(STORES.REFERENCES, 'readwrite', (store) => store.put(item));
}

export async function deleteReferenceById(id: string): Promise<void> {
  await runTx(STORES.REFERENCES, 'readwrite', (store) => store.delete(id));
}

// Captured Photos
export async function loadPhotos(): Promise<CapturedPhoto[]> {
  const items = await runTx<CapturedPhoto[]>(STORES.PHOTOS, 'readonly', (store) =>
    store.getAll()
  );
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

export async function savePhoto(photo: CapturedPhoto): Promise<void> {
  await runTx(STORES.PHOTOS, 'readwrite', (store) => store.put(photo));
}

export async function deletePhotoById(id: string): Promise<void> {
  await runTx(STORES.PHOTOS, 'readwrite', (store) => store.delete(id));
}

// Clear All User Data (preserves language & onboarding choice or resets cleanly)
export async function clearAllLocalData(preserveSettings?: AppSettings): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(
      [STORES.REFERENCES, STORES.COLLECTIONS, STORES.PHOTOS, STORES.META],
      'readwrite'
    );
    tx.objectStore(STORES.REFERENCES).clear();
    tx.objectStore(STORES.COLLECTIONS).clear();
    tx.objectStore(STORES.PHOTOS).clear();
    tx.objectStore(STORES.META).clear();
    if (preserveSettings) {
      tx.objectStore(STORES.META).put({ key: 'settings', value: preserveSettings });
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new DOMException('Storage transaction aborted', 'AbortError'));
  });
}
