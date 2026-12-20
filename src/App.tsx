/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveReferenceState,
  AppSettings,
  AppTab,
  CameraPreset,
  CapturedPhoto,
  ReferenceCollection,
  ReferenceItem,
} from './types';
import { translations } from './i18n/translations';
import {
  clearAllLocalData,
  DEFAULT_SETTINGS,
  deleteCollectionById,
  deletePhotoById,
  deleteReferenceById,
  loadCollections,
  loadDiscoverFavorites,
  loadPhotos,
  loadReferences,
  loadSettings,
  saveDiscoverFavorites,
  savePhoto,
  saveReference,
  saveSettings,
  upsertCollection,
} from './storage/db';
import {
  PREMIUM_PAYWALL_ENABLED,
  premiumBillingAdapter,
  hasActiveEntitlement,
  type Entitlement,
  PremiumFeatureKey,
} from './services/premiumService';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { BottomNav } from './components/BottomNav';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { ReferencesScreen } from './screens/ReferencesScreen';
import { CameraScreen } from './screens/CameraScreen';
import { AlbumsScreen } from './screens/AlbumsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { PremiumScreen } from './screens/PremiumScreen';
import { PhotoEditorScreen } from './editor/PhotoEditorScreen';
import { PhotoCompareModal } from './components/PhotoCompareModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SYSTEM_COPY } from './i18n/systemTranslations';
import { syncBackgroundNotifications } from './services/notificationService';
import { autoSaveShotToPhotos } from './services/platformService';

function resolveInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'discover';
  const param = new URLSearchParams(window.location.search).get('tab');
  if (
    param === 'discover' ||
    param === 'references' ||
    param === 'camera' ||
    param === 'albums' ||
    param === 'settings'
  ) {
    return param;
  }
  return 'discover';
}

export default function App() {
  const [hydrated, setHydrated] = useState(false);
  const [galleryNotice, setGalleryNotice] = useState('');
  useEffect(() => {
    if (!galleryNotice) return;
    const timer = window.setTimeout(() => setGalleryNotice(''), 5000);
    return () => window.clearTimeout(timer);
  }, [galleryNotice]);
  const [storageLoadError, setStorageLoadError] = useState(false);
  const [storageAttempt, setStorageAttempt] = useState(0);
  const [showSplash, setShowSplash] = useState(true);
  const [replayOnboarding, setReplayOnboarding] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<AppTab>(() => resolveInitialTab());
  const [previousTab, setPreviousTab] = useState<AppTab>('discover');

  const [discoverFavorites, setDiscoverFavorites] = useState<string[]>([]);
  const [collections, setCollections] = useState<ReferenceCollection[]>([]);
  const [references, setReferences] = useState<ReferenceItem[]>([]);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);

  // Active reference loaded into Camera Ghost Mode (with optional auto camera mm + film preset)
  const [activeReference, setActiveReference] = useState<ActiveReferenceState | null>(null);

  // Full-screen modals
  const [editingPhoto, setEditingPhoto] = useState<CapturedPhoto | null>(null);
  const [comparingPhoto, setComparingPhoto] = useState<CapturedPhoto | null>(null);
  const [showPremium, setShowPremium] = useState(false);
  const [requestedPremiumFeature, setRequestedPremiumFeature] =
    useState<PremiumFeatureKey | null>(null);

  const t = translations[settings.language] ?? translations.en;
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [entitlementChecked, setEntitlementChecked] = useState(false);
  const entitlementRevision = useRef(0);
  const [entitlementClock, setEntitlementClock] = useState(Date.now);
  const isPremiumActive = !PREMIUM_PAYWALL_ENABLED || hasActiveEntitlement(entitlement, entitlementClock);

  useEffect(() => {
    if (!PREMIUM_PAYWALL_ENABLED) return;
    let live = true;
    const refresh = () => {
      if (document.visibilityState === 'hidden') return;
      setEntitlementClock(Date.now());
      const version = ++entitlementRevision.current;
      void premiumBillingAdapter.getEntitlement().then(value => {
        if (live && version === entitlementRevision.current) setEntitlement(value);
      }).catch(() => {}).finally(() => {
        if (live && version === entitlementRevision.current) setEntitlementChecked(true);
      });
    };
    const listener = premiumBillingAdapter.listen(value => {
      if (!live) return;
      ++entitlementRevision.current;
      setEntitlementClock(Date.now());
      setEntitlement(value);
      setEntitlementChecked(true);
    });
    // If the store takes a while, let the user reach Restore Purchases.
    const timeout = window.setTimeout(() => setEntitlementChecked(true), 4000);
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      live = false;
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', refresh);
      void listener.then(handle => handle.remove()).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!entitlement?.expiresAt || entitlement.expiresAt <= Date.now()) return;
    const timer = window.setTimeout(() => setEntitlementClock(Date.now()),
      Math.min(2_147_000_000, Math.max(10, entitlement.expiresAt - Date.now() + 10)));
    return () => window.clearTimeout(timer);
  }, [entitlement, entitlementClock]);

  const keepEntitlement = (value: Entitlement) => {
    ++entitlementRevision.current;
    setEntitlementClock(Date.now());
    setEntitlement(value);
  };

  const restorePremiumFromSettings = async () => {
    const result = await premiumBillingAdapter.restorePurchases();
    if (result.entitlement) keepEntitlement(result.entitlement);
    return result.status;
  };

  // Keep the 5 default seeded collections synchronized with the active language unless user-renamed
  const localizedCollections = useMemo(() => {
    const defaults = t.references.defaultCollections;
    const defaultNameMap: Record<string, string> = {
      'col-vacation': defaults.vacation,
      'col-instagram': defaults.instagram,
      'col-couple': defaults.couple,
      'col-cafe': defaults.cafe,
      'col-night': defaults.night,
    };
    return collections.map((col) =>
      col.isDefault && defaultNameMap[col.id]
        ? { ...col, name: defaultNameMap[col.id] }
        : col
    );
  }, [collections, t.references.defaultCollections]);

  // Hydrate all on-device data from IndexedDB
  useEffect(() => {
    let mounted = true;
    (async () => {
      const loadedSettings = await loadSettings();
      const normalizedSettings: AppSettings = loadedSettings.premiumPreviewEnabled
        ? { ...loadedSettings, premiumPreviewEnabled: false }
        : loadedSettings;
      if (loadedSettings.premiumPreviewEnabled) {
        void saveSettings(normalizedSettings).catch(() => undefined);
      }
      const [loadedFavs, loadedCols, loadedRefs, loadedPhotos] = await Promise.all([
        loadDiscoverFavorites(),
        loadCollections(normalizedSettings.language),
        loadReferences(),
        loadPhotos(),
      ]);
      if (!mounted) return;
      setSettings(normalizedSettings);
      setDiscoverFavorites(loadedFavs);
      setCollections(loadedCols);
      setReferences(loadedRefs);
      setPhotos(loadedPhotos);
      setStorageLoadError(false);
      setHydrated(true);
    })().catch(() => {
      if (mounted) setStorageLoadError(true);
    });
    return () => {
      mounted = false;
    };
  }, [storageAttempt]);

  // Keep <html lang> synchronized with selected language
  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  // Synchronize closed-app background notification schedule with Service Worker & Capacitor
  useEffect(() => {
    if (!hydrated) return;
    void syncBackgroundNotifications(settings).catch(() => undefined);
  }, [
    hydrated,
    settings.language,
    settings.notificationsEnabled,
    settings.dailyPoseReminder,
    settings.goldenHourReminder,
    settings.reminderTime,
  ]);

  // Listen to Service Worker notification tap deep-link messages
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const handleSwMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; url?: string } | undefined;
      if (data?.type !== 'POZ_NAVIGATE' || !data.url) return;
      try {
        const parsed = new URL(data.url, window.location.origin);
        const tab = parsed.searchParams.get('tab');
        if (
          tab === 'discover' ||
          tab === 'references' ||
          tab === 'camera' ||
          tab === 'albums' ||
          tab === 'settings'
        ) {
          setActiveTab(tab);
        }
      } catch {
        // Ignore malformed URL
      }
    };
    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, []);

  // Prevent background page scroll while full-screen Camera or modals are active
  const fullScreenLock =
    showSplash ||
    replayOnboarding ||
    (!settings.onboardingCompleted && (!PREMIUM_PAYWALL_ENABLED || !isPremiumActive)) ||
    activeTab === 'camera' ||
    Boolean(editingPhoto) ||
    Boolean(comparingPhoto) ||
    showPremium;

  useEffect(() => {
    document.body.style.overflow = fullScreenLock ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [fullScreenLock]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void saveSettings(next);
      return next;
    });
  }, []);

  const openPremiumModal = useCallback((feature: PremiumFeatureKey | null = null) => {
    if (!PREMIUM_PAYWALL_ENABLED) return;
    setRequestedPremiumFeature(feature);
    setShowPremium(true);
  }, []);

  const handleSelectTab = useCallback(
    (tab: AppTab) => {
      if (tab === 'camera') {
        if (!isPremiumActive) { openPremiumModal(); return; }
        if (activeTab !== 'camera') {
          setPreviousTab(activeTab);
        }
        setActiveReference(null);
      }
      setActiveTab(tab);
    },
    [activeTab, isPremiumActive, openPremiumModal]
  );

  const handleOpenInCamera = useCallback(
    (dataUrl: string, name: string, preset?: CameraPreset) => {
      if (!isPremiumActive) { openPremiumModal(); return; }
      if (activeTab !== 'camera') {
        setPreviousTab(activeTab);
      }
      setActiveReference({ dataUrl, name, preset });
      setActiveTab('camera');
    },
    [activeTab, isPremiumActive, openPremiumModal]
  );

  useEffect(() => {
    if (hydrated && settings.onboardingCompleted && activeTab === 'camera' && !isPremiumActive) {
      setActiveTab('discover');
      openPremiumModal();
    }
  }, [activeTab, hydrated, settings.onboardingCompleted, isPremiumActive, openPremiumModal]);

  // Discover favorites
  const handleToggleDiscoverFavorite = useCallback((poseId: string) => {
    setDiscoverFavorites((prev) => {
      const next = prev.includes(poseId)
        ? prev.filter((id) => id !== poseId)
        : [...prev, poseId];
      void saveDiscoverFavorites(next);
      return next;
    });
  }, []);

  // References & Collections
  const handleAddReferences = useCallback(
    async (
      items: Array<{ dataUrl: string; name: string; preset?: CameraPreset }>,
      collectionId?: string,
      source: ReferenceItem['source'] = 'upload'
    ) => {
      const now = Date.now();
      const created: ReferenceItem[] = items.map((item, idx) => ({
        id: `ref-${now + idx}-${Math.random().toString(36).slice(2, 6)}`,
        name: item.name,
        dataUrl: item.dataUrl,
        createdAt: now + idx,
        favorite: false,
        collectionIds: collectionId ? [collectionId] : [],
        source,
        preset: item.preset,
      }));
      for (const refItem of created) {
        await saveReference(refItem);
      }
      setReferences((prev) => [...created.reverse(), ...prev]);
    },
    []
  );

  const handleToggleReferenceFavorite = useCallback(async (id: string) => {
    setReferences((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, favorite: !item.favorite };
        void saveReference(updated);
        return updated;
      })
    );
  }, []);

  const handleDeleteReference = useCallback(async (id: string) => {
    await deleteReferenceById(id);
    setReferences((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleAssignCollections = useCallback(async (refId: string, collectionIds: string[]) => {
    setReferences((prev) =>
      prev.map((item) => {
        if (item.id !== refId) return item;
        const updated = { ...item, collectionIds };
        void saveReference(updated);
        return updated;
      })
    );
  }, []);

  const handleCreateCollection = useCallback(async (name: string) => {
    const col: ReferenceCollection = {
      id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name,
      createdAt: Date.now(),
    };
    await upsertCollection(col);
    setCollections((prev) => [...prev, col]);
  }, []);

  const handleRenameCollection = useCallback(async (id: string, name: string) => {
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id !== id) return col;
        const updated = { ...col, name, isDefault: false };
        void upsertCollection(updated);
        return updated;
      })
    );
  }, []);

  const handleDeleteCollection = useCallback(async (id: string) => {
    await deleteCollectionById(id);
    setCollections((prev) => prev.filter((c) => c.id !== id));
    setReferences((prev) =>
      prev.map((item) => {
        if (!item.collectionIds.includes(id)) return item;
        const updated = {
          ...item,
          collectionIds: item.collectionIds.filter((cid) => cid !== id),
        };
        void saveReference(updated);
        return updated;
      })
    );
  }, []);

  // Captured Photos
  const handlePhotoCaptured = useCallback(async (photo: CapturedPhoto) => {
    await savePhoto(photo);
    setPhotos((prev) => [photo, ...prev]);
    setGalleryNotice('');
    setEditingPhoto(photo);
    // The capture has already been archived locally. OS permission revocation
    // or an export error must not lose that photo or block opening the editor.
    void autoSaveShotToPhotos(settings.autoSaveToPhotos, photo.editedDataUrl).catch((error: unknown) => {
      const denied = typeof error === 'object' && error !== null && 'code' in error && error.code === 'PHOTO_PERMISSION';
      if (denied) handleUpdateSettings({ autoSaveToPhotos: false });
      setGalleryNotice(denied ? t.settings.autoSavePermissionLost : t.settings.autoSaveFailed);
    });
  }, [settings.autoSaveToPhotos, handleUpdateSettings, t.settings.autoSavePermissionLost, t.settings.autoSaveFailed]);

  const handleSavePhotoUpdate = useCallback(async (updated: CapturedPhoto) => {
    await savePhoto(updated);
    setPhotos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setEditingPhoto(updated);
  }, []);

  const handleSavePhotoCopy = useCallback(async (copy: CapturedPhoto) => {
    await savePhoto(copy);
    setPhotos((prev) => [copy, ...prev]);
    setEditingPhoto(copy);
  }, []);

  const handleTogglePhotoFavorite = useCallback(async (id: string) => {
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const updated = { ...p, favorite: !p.favorite };
        void savePhoto(updated);
        return updated;
      })
    );
  }, []);

  const handleDeletePhoto = useCallback(async (id: string) => {
    await deletePhotoById(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleClearLocalData = useCallback(async () => {
    const preserved: AppSettings = {
      ...DEFAULT_SETTINGS,
      language: settings.language,
      onboardingCompleted: true,
    };
    await clearAllLocalData(preserved);
    const refreshedCols = await loadCollections(preserved.language);
    setSettings(preserved);
    setCollections(refreshedCols);
    setReferences([]);
    setPhotos([]);
    setDiscoverFavorites([]);
    setActiveReference(null);
  }, [settings.language]);

  const handleLanguageChange = useCallback(
    (language: AppSettings['language']) => handleUpdateSettings({ language }),
    [handleUpdateSettings]
  );

  const handleSavePoseToCollection = useCallback(
    async (pose: { dataUrl: string; name: string; preset?: CameraPreset }, collectionId: string) => {
      await handleAddReferences([pose], collectionId, 'discover');
    },
    [handleAddReferences]
  );

  const handleQuickUploadReference = useCallback(
    async (dataUrl: string, name: string) => {
      await handleAddReferences([{ dataUrl, name }], undefined, 'upload');
    },
    [handleAddReferences]
  );

  const handleOpenPremiumDefault = useCallback(() => openPremiumModal(null), [openPremiumModal]);

  const handleReplayOnboarding = useCallback(() => setReplayOnboarding(true), []);

  const handleToggleAlbumMetadata = useCallback(() => {
    setSettings((prev) => {
      const next = { ...prev, showAlbumMetadata: !prev.showAlbumMetadata };
      void saveSettings(next);
      return next;
    });
  }, []);

  const handleOpenCameraTab = useCallback(() => handleSelectTab('camera'), [handleSelectTab]);

  const handleOpenSettingsFromCamera = useCallback(() => {
    setPreviousTab('camera');
    setActiveTab('settings');
  }, []);

  const handleExitCamera = useCallback(() => {
    setActiveTab(previousTab === 'camera' ? 'discover' : previousTab);
  }, [previousTab]);

  const cameraStreamActive =
    isPremiumActive &&
    hydrated &&
    !showSplash &&
    !replayOnboarding &&
    (settings.onboardingCompleted || (PREMIUM_PAYWALL_ENABLED && isPremiumActive)) &&
    activeTab === 'camera' &&
    !editingPhoto &&
    !comparingPhoto &&
    !showPremium;

  const sysCopy = SYSTEM_COPY[settings.language] ?? SYSTEM_COPY.en;

  const launchReady = hydrated && !showSplash;
  const requiresPremium = PREMIUM_PAYWALL_ENABLED && !isPremiumActive;

  if (launchReady && requiresPremium && !entitlementChecked) return (
      <main className="min-h-[100dvh] grid place-items-center bg-[#080809] text-[#C9CDD3]">
        <p role="status">{t.common.loading}</p>
      </main>
    );
  if (launchReady && (replayOnboarding ||
    (!settings.onboardingCompleted && (!PREMIUM_PAYWALL_ENABLED || requiresPremium)))) {
    return (
      <OnboardingScreen
        t={t}
        language={settings.language}
        onChangeLanguage={handleLanguageChange}
        continuesToPremium={requiresPremium}
        onComplete={() => {
          setReplayOnboarding(false);
          handleUpdateSettings({ onboardingCompleted: true });
        }}
      />
    );
  }

  // A pending purchase, cancelled dialog, or local tutorial preference never grants access.
  if (launchReady && requiresPremium) {
    return (
      <PremiumScreen
        t={t}
        language={settings.language}
        isPremiumActive={false}
        onEntitlement={keepEntitlement}
        requestedFeature={null}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[#080809] text-[#F3F4F6] relative">
      {/* Subtle Monochrome Offline Banner */}
      <OfflineIndicator label={sysCopy.offlineMode} />
      {galleryNotice && (
        <div role="status" className="pointer-events-none fixed z-[80] inset-x-4 top-[calc(env(safe-area-inset-top)+4.25rem)] mx-auto max-w-sm bg-[#E1E3E7] px-4 py-3 text-sm text-[#080809] shadow-lg">
          {galleryNotice}
        </div>
      )}

      {/* Splash Screen */}
      {showSplash && (
        <SplashScreen slogan={t.slogan} onFinish={() => setShowSplash(false)} />
      )}

      {!showSplash && !hydrated && (
        <main className="min-h-[100dvh] flex flex-col justify-center items-center gap-5 px-6 text-center">
          {storageLoadError ? (
            <>
              <p role="alert" className="max-w-xs text-sm text-[#C9CDD3]">{t.common.localStorageLoadFailed}</p>
              <button type="button" className="min-h-11 px-4 bg-[#E1E3E7] text-[#080809] font-semibold"
                onClick={() => { setStorageLoadError(false); setStorageAttempt((value) => value + 1); }}>
                {t.common.retry}
              </button>
            </>
          ) : (
            <p role="status" className="text-sm text-[#C9CDD3]">{t.common.loading}</p>
          )}
        </main>
      )}

      {/* Primary App Screens */}
      {launchReady && (
        <>
          {/* Keep Discover mounted (hidden off-tab) to preserve scroll position & 60fps instant tab switching */}
          <div className={activeTab === 'discover' ? 'block' : 'hidden'}>
            <DiscoverScreen
              t={t}
              language={settings.language}
              isPremiumActive={isPremiumActive}
              favoriteIds={discoverFavorites}
              collections={localizedCollections}
              onChangeLanguage={handleLanguageChange}
              onToggleFavorite={handleToggleDiscoverFavorite}
              onUsePoseInCamera={handleOpenInCamera}
              onSavePoseToCollection={handleSavePoseToCollection}
              onQuickUploadReference={handleQuickUploadReference}
              onOpenPremium={handleOpenPremiumDefault}
              onRequirePremium={openPremiumModal}
            />
          </div>

          {activeTab === 'references' && (
            <ReferencesScreen
              t={t}
              references={references}
              collections={localizedCollections}
              onAddReferences={(items, colId) => handleAddReferences(items, colId, 'upload')}
              onToggleFavorite={handleToggleReferenceFavorite}
              onDeleteReference={handleDeleteReference}
              onAssignCollections={handleAssignCollections}
              onCreateCollection={handleCreateCollection}
              onRenameCollection={handleRenameCollection}
              onDeleteCollection={handleDeleteCollection}
              onOpenInCamera={handleOpenInCamera}
            />
          )}

          {activeTab === 'albums' && (
            <AlbumsScreen
              t={t}
              language={settings.language}
              isPremiumActive={isPremiumActive}
              photos={photos}
              collections={localizedCollections}
              showMetadata={settings.showAlbumMetadata}
              onToggleMetadata={handleToggleAlbumMetadata}
              onToggleFavorite={handleTogglePhotoFavorite}
              onDeletePhoto={handleDeletePhoto}
              onEditPhoto={setEditingPhoto}
              onComparePhoto={setComparingPhoto}
              onUseAsReference={(photo) =>
                handleOpenInCamera(photo.editedDataUrl, photo.referenceName || 'Pozora')
              }
              onRequirePremium={openPremiumModal}
              onOpenCamera={handleOpenCameraTab}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsScreen
              t={t}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onOpenPremium={handleOpenPremiumDefault}
              isPremiumActive={isPremiumActive}
              onRestorePremium={restorePremiumFromSettings}
              onReplayOnboarding={handleReplayOnboarding}
              onClearLocalData={handleClearLocalData}
            />
          )}

          {/* Full-Screen Camera Viewfinder */}
          <CameraScreen
            active={cameraStreamActive}
            t={t}
            settings={settings}
            isPremiumActive={isPremiumActive}
            activeReference={activeReference}
            savedReferences={references}
            onSetReference={setActiveReference}
            onSaveNewReference={handleQuickUploadReference}
            onPhotoCaptured={handlePhotoCaptured}
            onOpenSettings={handleOpenSettingsFromCamera}
            onRequirePremium={openPremiumModal}
            onExit={handleExitCamera}
          />

          {/* Bottom Navigation (hidden in Camera full-screen mode) */}
          {activeTab !== 'camera' && (
            <BottomNav activeTab={activeTab} t={t} onSelectTab={handleSelectTab} />
          )}
        </>
      )}

      {/* Photo Editing Studio Modal */}
      {editingPhoto && (
        <PhotoEditorScreen
          photo={editingPhoto}
          autoSaveToPhotos={settings.autoSaveToPhotos}
          onAutoSaveChange={(autoSaveToPhotos) => handleUpdateSettings({ autoSaveToPhotos })}
          t={t}
          isPremiumActive={isPremiumActive}
          onSaveUpdate={handleSavePhotoUpdate}
          onSaveCopy={handleSavePhotoCopy}
          onOpenCompare={(photo) => setComparingPhoto(photo)}
          onRequirePremium={(feat) => openPremiumModal(feat)}
          onClose={() => setEditingPhoto(null)}
        />
      )}

      {/* Reference vs Result Comparison Modal */}
      {comparingPhoto && (
        <PhotoCompareModal
          photo={comparingPhoto}
          t={t}
          onClose={() => setComparingPhoto(null)}
        />
      )}

      {/* Pozora Premium Modal */}
      {showPremium && (
        <PremiumScreen
          t={t}
          language={settings.language}
          onEntitlement={keepEntitlement}
          isPremiumActive={isPremiumActive}
          requestedFeature={requestedPremiumFeature}
          onClose={() => {
            setShowPremium(false);
            setRequestedPremiumFeature(null);
          }}
        />
      )}
    </div>
  );
}
