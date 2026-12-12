import { Capacitor } from '@capacitor/core';
import React, { useEffect, useRef, useState } from 'react';
import { Bell, BellRing, Camera, ChevronRight, Clock, Send, Trash2, X } from 'lucide-react';
import { AppSettings, AspectRatio, CameraQuality } from '../types';
import { LANGUAGE_OPTIONS, TranslationSchema } from '../i18n/translations';
import { SYSTEM_COPY } from '../i18n/systemTranslations';
import { PozLogo } from '../components/PozLogo';
import { PWAInstallCard } from '../components/PWAInstallCard';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { requestDevicePhotoPermission, restoreStorePurchases, supportsDevicePhotoLibrary } from '../services/platformService';
import { PREMIUM_PAYWALL_ENABLED } from '../services/premiumService';
import {
  getNotificationPermission,
  NotificationPermissionState,
  requestNotificationPermission,
  scheduleBackgroundTestNotification,
  sendInstantTestNotification,
  syncBackgroundNotifications,
} from '../services/notificationService';
import {
  acquireCameraStream,
  CameraPermissionState,
  releaseCameraStream,
  queryCameraPermission,
} from '../camera/cameraSession';

interface SettingsScreenProps {
  t: TranslationSchema;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenPremium: () => void;
  onReplayOnboarding: () => void;
  onClearLocalData: () => Promise<void>;
}

type LegalModalType = 'privacy' | 'terms' | 'support' | 'about' | null;

export const SettingsScreen: React.FC<SettingsScreenProps> = React.memo(
  ({
    t,
    settings,
    onUpdateSettings,
    onOpenPremium,
    onReplayOnboarding,
    onClearLocalData,
  }) => {
    const [legalModal, setLegalModal] = useState<LegalModalType>(null);
    const [confirmClear, setConfirmClear] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [notifPermission, setNotifPermission] = useState<NotificationPermissionState>(() =>
      getNotificationPermission()
    );
    const [camPermission, setCamPermission] = useState<CameraPermissionState>('unknown');
    const [requestingCam, setRequestingCam] = useState(false);
    const [requestingPhotos, setRequestingPhotos] = useState(false);
    const cameraRequest = useRef<AbortController | null>(null);
    useEffect(() => () => cameraRequest.current?.abort(), []);

    const sys = SYSTEM_COPY[settings.language] ?? SYSTEM_COPY.en;
    const { isInstallable, isInstalled, isIOS } = usePWAInstall();
    const isNative = Capacitor.isNativePlatform();
    const showNotifications = !isNative || Capacitor.isPluginAvailable('LocalNotifications');
    const showInstallSection = !isNative && !isInstalled && (isInstallable || isIOS);

    useEffect(() => {
      let mounted = true;
      setNotifPermission(getNotificationPermission());
      void queryCameraPermission().then((state) => {
        if (mounted) setCamPermission(state);
      });
      return () => {
        mounted = false;
      };
    }, []);

    const showToast = (msg: string) => {
      setNotice(msg);
      window.setTimeout(() => setNotice(null), 3600);
    };

    const toggleAutoSaveToPhotos = async () => {
      if (settings.autoSaveToPhotos) {
        onUpdateSettings({ autoSaveToPhotos: false });
        return;
      }
      if (requestingPhotos) return;
      setRequestingPhotos(true);
      try {
        const granted = await requestDevicePhotoPermission();
        if (granted) onUpdateSettings({ autoSaveToPhotos: true });
        else showToast(t.common.photoPermission);
      } catch {
        showToast(t.common.photoExportFailed);
      } finally {
        setRequestingPhotos(false);
      }
    };

    const handleToggleNotifications = async () => {
      if (!settings.notificationsEnabled) {
        const perm = await requestNotificationPermission();
        setNotifPermission(perm);
        if (perm !== 'granted') {
          showToast(sys.notifications.deniedNotice);
          return;
        }
        const next: AppSettings = { ...settings, notificationsEnabled: true };
        onUpdateSettings({ notificationsEnabled: true });
        await syncBackgroundNotifications(next);
        const sent = await sendInstantTestNotification(
          sys.notifications.testInstantTitle,
          sys.notifications.testInstantBody
        );
        showToast(sent ? sys.notifications.instantSentNotice : sys.notifications.deniedNotice);
      } else {
        const next: AppSettings = { ...settings, notificationsEnabled: false };
        onUpdateSettings({ notificationsEnabled: false });
        await syncBackgroundNotifications(next);
      }
    };

    const handleInstantTest = async () => {
      const ok = await sendInstantTestNotification(
        sys.notifications.testInstantTitle,
        sys.notifications.testInstantBody
      );
      setNotifPermission(getNotificationPermission());
      showToast(ok ? sys.notifications.instantSentNotice : sys.notifications.deniedNotice);
    };

    const handleBackgroundTest = async () => {
      const result = await scheduleBackgroundTestNotification(
        sys.notifications.testBgTitle,
        sys.notifications.testBgBody,
        8000
      );
      setNotifPermission(getNotificationPermission());
      if (result === 'denied') {
        showToast(sys.notifications.deniedNotice);
      } else {
        showToast(sys.notifications.bgScheduledNotice);
      }
    };

    const handleApproveCameraOnce = async () => {
      if (cameraRequest.current) return;
      const request = new AbortController();
      cameraRequest.current = request;
      setRequestingCam(true);
      try {
        const stream = await acquireCameraStream({
          facingMode: 'environment',
          quality: settings.cameraQuality,
          signal: request.signal,
        });
        releaseCameraStream(stream);
        if (request.signal.aborted) return;
        setCamPermission('granted');
        showToast(sys.cameraPerm.grantedToast);
      } catch (error) {
        if (!request.signal.aborted && !(error instanceof Error && error.name === 'AbortError')) {
          setCamPermission('denied');
          showToast(sys.cameraPerm.deniedDesc);
        }
      } finally {
        cameraRequest.current = null;
        if (!request.signal.aborted) setRequestingCam(false);
      }
    };

    const notifStatusLabel =
      notifPermission === 'granted'
        ? sys.notifications.permissionGranted
        : notifPermission === 'denied'
          ? sys.notifications.permissionDenied
          : notifPermission === 'unsupported'
            ? sys.notifications.permissionUnsupported
            : sys.notifications.permissionDefault;

    const camStatusLabel =
      camPermission === 'granted'
        ? sys.cameraPerm.grantedBadge
        : camPermission === 'denied'
          ? sys.cameraPerm.deniedBadge
          : sys.cameraPerm.promptBadge;

    return (
      <div className="min-h-full bg-[#080809] text-[#F3F4F6] pb-28">
        <header className="sticky top-0 z-20 pt-safe bg-[#080809]/92 backdrop-blur-lg border-b poz-hairline">
          <div className="max-w-2xl mx-auto h-14 px-4 flex items-center justify-between">
            <h1 className="text-base font-semibold tracking-tight">{t.settings.title}</h1>
            <PozLogo variant="wordmark" size="sm" />
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 pt-6 space-y-7">
          {notice && (
            <div className="p-3 bg-[#101012] border poz-hairline-strong text-xs text-[#E1E3E7] leading-relaxed">
              {notice}
            </div>
          )}

          {/* GENERAL */}
          <section className="space-y-2">
            <h2 className="text-xs font-mono tracking-wider uppercase text-[#858991] px-1">
              {t.settings.sections.general}
            </h2>
            <div className="border poz-hairline bg-[#101012] divide-y divide-white/[0.08]">
              {/* Language Switcher (6 Languages) */}
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-[#E1E3E7]">{t.settings.language}</span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#858991]">
                    {LANGUAGE_OPTIONS.find((l) => l.code === settings.language)?.nativeName}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const selected = settings.language === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => onUpdateSettings({ language: opt.code })}
                        className={`h-9 px-2 text-[11px] border flex items-center justify-center gap-1.5 min-w-0 transition ${
                          selected
                            ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                            : 'bg-[#080809] text-[#C9CDD3] poz-hairline hover:border-[#858991]'
                        }`}
                      >
                        <span className="font-mono text-[10px] uppercase shrink-0 opacity-75">
                          {opt.shortLabel}
                        </span>
                        <span className="truncate">{opt.nativeName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={onReplayOnboarding}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#18191D] transition"
              >
                <span className="text-sm text-[#E1E3E7] min-w-0">
                  {t.settings.replayOnboarding}
                </span>
                <ChevronRight className="w-4 h-4 text-[#858991] shrink-0" />
              </button>
            </div>
          </section>

          {/* Native builds without a notifications bridge must not offer non-working reminder controls. */}
          {showNotifications && <section className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-mono tracking-wider uppercase text-[#858991]">
                {sys.notifications.sectionTitle}
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#C9CDD3]">
                {notifStatusLabel}
              </span>
            </div>
            <div className="border poz-hairline bg-[#101012] divide-y divide-white/[0.08]">
              {/* Master Closed-App Notification Switch */}
              <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm text-[#E1E3E7]">
                    <Bell className="w-4 h-4 text-[#C9CDD3] shrink-0" />
                    <span className="leading-snug">{sys.notifications.enableLabel}</span>
                  </div>
                  <p className="text-xs text-[#858991] mt-1 leading-relaxed">
                    {sys.notifications.enableDesc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.notificationsEnabled}
                  onClick={() => void handleToggleNotifications()}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                    settings.notificationsEnabled ? 'bg-[#E1E3E7]' : 'bg-[#292B30]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full transition-transform ${
                      settings.notificationsEnabled
                        ? 'translate-x-5 bg-[#080809]'
                        : 'translate-x-0 bg-[#858991]'
                    }`}
                  />
                </button>
              </div>

              {/* Sub-options when enabled */}
              {settings.notificationsEnabled && (
                <>
                  <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <span className="text-sm text-[#E1E3E7] min-w-0">
                      {sys.notifications.dailyPoseLabel}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.dailyPoseReminder}
                      onClick={() =>
                        onUpdateSettings({ dailyPoseReminder: !settings.dailyPoseReminder })
                      }
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                        settings.dailyPoseReminder ? 'bg-[#E1E3E7]' : 'bg-[#292B30]'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full transition-transform ${
                          settings.dailyPoseReminder
                            ? 'translate-x-5 bg-[#080809]'
                            : 'translate-x-0 bg-[#858991]'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <span className="text-sm text-[#E1E3E7] min-w-0">
                      {sys.notifications.goldenHourLabel}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.goldenHourReminder}
                      onClick={() =>
                        onUpdateSettings({ goldenHourReminder: !settings.goldenHourReminder })
                      }
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                        settings.goldenHourReminder ? 'bg-[#E1E3E7]' : 'bg-[#292B30]'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full transition-transform ${
                          settings.goldenHourReminder
                            ? 'translate-x-5 bg-[#080809]'
                            : 'translate-x-0 bg-[#858991]'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm text-[#E1E3E7] min-w-0">
                      <Clock className="w-4 h-4 text-[#858991] shrink-0" />
                      <span className="truncate">{sys.notifications.reminderTimeLabel}</span>
                    </div>
                    <input
                      type="time"
                      value={settings.reminderTime || '17:30'}
                      onChange={(e) => onUpdateSettings({ reminderTime: e.target.value })}
                      className="h-9 px-2.5 bg-[#080809] border poz-hairline font-mono text-xs text-[#E1E3E7] focus:outline-none focus:border-[#C9CDD3]"
                    />
                  </div>
                </>
              )}

              {/* Live Test Controls (Instant + 8s Closed-App Service Worker Test) */}
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleInstantTest()}
                    className="h-9 px-2.5 border poz-hairline bg-[#080809] text-xs text-[#E1E3E7] hover:border-[#C9CDD3] flex items-center justify-center gap-1.5 min-w-0 active:scale-[0.98] transition"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{sys.notifications.testInstantCta}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleBackgroundTest()}
                    className="h-9 px-2.5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold flex items-center justify-center gap-1.5 min-w-0 active:scale-[0.98] transition"
                  >
                    <BellRing className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{sys.notifications.testBackgroundCta}</span>
                  </button>
                </div>
                <p className="text-[11px] text-[#858991] leading-relaxed">
                  {sys.notifications.closedAppHint}
                </p>
              </div>
            </div>
          </section>}

          {/* PWA HOME-SCREEN INSTALL (Hidden automatically when already installed) */}
          {showInstallSection && (
            <section className="space-y-2">
              <h2 className="text-xs font-mono tracking-wider uppercase text-[#858991] px-1">
                {sys.pwa.sectionTitle}
              </h2>
              <div className="border poz-hairline bg-[#101012]">
                <PWAInstallCard
                  title={sys.pwa.installTitle}
                  description={sys.pwa.installDesc}
                  installLabel={sys.pwa.installCta}
                  iosGuideLabel={sys.pwa.iosGuideCta}
                  iosTitle={sys.pwa.iosTitle}
                  iosStep1={sys.pwa.iosStep1}
                  iosStep2={sys.pwa.iosStep2}
                  closeLabel={t.common.close}
                />
              </div>
            </section>
          )}

          {/* CAMERA */}
          <section className="space-y-2">
            <h2 className="text-xs font-mono tracking-wider uppercase text-[#858991] px-1">
              {t.settings.sections.camera}
            </h2>
            <div className="border poz-hairline bg-[#101012] divide-y divide-white/[0.08]">
              {/* One-Time Camera Permission Status */}
              <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-[#C9CDD3] shrink-0" />
                    <span className="text-sm text-[#E1E3E7]">{sys.cameraPerm.label}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#C9CDD3] border poz-hairline px-1.5 py-0.5">
                      {camStatusLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#858991] mt-1 leading-relaxed">
                    {camPermission === 'granted'
                      ? sys.cameraPerm.grantedDesc
                      : camPermission === 'denied'
                        ? sys.cameraPerm.deniedDesc
                        : sys.cameraPerm.promptDesc}
                  </p>
                </div>
                {camPermission !== 'granted' && (
                  <button
                    type="button"
                    disabled={requestingCam}
                    onClick={() => void handleApproveCameraOnce()}
                    className="h-9 px-3 bg-[#E1E3E7] text-[#080809] text-xs font-semibold shrink-0 active:scale-95 transition disabled:opacity-50"
                  >
                    {sys.cameraPerm.grantOnceCta}
                  </button>
                )}
              </div>

              {/* Camera Quality */}
              <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <span className="text-sm text-[#E1E3E7] min-w-0">{t.settings.cameraQuality}</span>
                <select
                  value={settings.cameraQuality}
                  onChange={(e) =>
                    onUpdateSettings({ cameraQuality: e.target.value as CameraQuality })
                  }
                  className="h-9 px-2.5 w-full sm:w-auto sm:max-w-[220px] bg-[#080809] border poz-hairline text-xs text-[#E1E3E7] focus:outline-none"
                >
                  <option value="standard">{t.settings.qualityOptions.standard}</option>
                  <option value="high">{t.settings.qualityOptions.high}</option>
                  <option value="ultra">{t.settings.qualityOptions.ultra}</option>
                </select>
              </div>

              {/* Default Aspect Ratio */}
              <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <span className="text-sm text-[#E1E3E7] min-w-0">{t.settings.defaultRatio}</span>
                <div className="grid grid-cols-4 gap-1.5 sm:flex sm:gap-1">
                  {(['3:4', '9:16', '4:3', '1:1'] as AspectRatio[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onUpdateSettings({ defaultAspectRatio: r })}
                      className={`h-8 px-2.5 font-mono text-[11px] border ${
                        settings.defaultAspectRatio === r
                          ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                          : 'bg-[#080809] text-[#858991] poz-hairline'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Default Ghost Opacity */}
              <div className="px-4 py-3.5 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#E1E3E7]">{t.settings.defaultOpacity}</span>
                  <span className="font-mono text-xs tabular-nums text-[#C9CDD3]">
                    {settings.defaultGhostOpacity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={settings.defaultGhostOpacity}
                  onChange={(e) =>
                    onUpdateSettings({ defaultGhostOpacity: Number(e.target.value) })
                  }
                  className="poz-slider w-full"
                />
              </div>

              {/* Auto-Capture Threshold */}
              <div className="px-4 py-3.5 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#E1E3E7]">{t.settings.autoThreshold}</span>
                  <span className="font-mono text-xs tabular-nums text-[#C9CDD3]">
                    {settings.autoCaptureThreshold}%
                  </span>
                </div>
                <input
                  type="range"
                  min={75}
                  max={98}
                  value={settings.autoCaptureThreshold}
                  onChange={(e) =>
                    onUpdateSettings({ autoCaptureThreshold: Number(e.target.value) })
                  }
                  className="poz-slider w-full"
                />
              </div>
            </div>
          </section>

          {/* CAPTURE & PREFERENCES */}
          <section className="space-y-2">
            <h2 className="text-xs font-mono tracking-wider uppercase text-[#858991] px-1">
              {t.settings.sections.capture}
            </h2>
            <div className="border poz-hairline bg-[#101012] divide-y divide-white/[0.08]">
              {(
                [
                  { key: 'shutterSound', label: t.settings.shutterSound },
                  { key: 'haptics', label: t.settings.haptics },
                  { key: 'saveOriginalCopy', label: t.settings.saveOriginal },
                  { key: 'defaultDateStamp', label: t.settings.dateStamp },
                  { key: 'showAlbumMetadata', label: t.settings.showAlbumInfo },
                ] as const
              ).map(({ key, label }) => {
                const active = settings[key];
                return (
                  <div key={key} className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <span className="text-sm text-[#E1E3E7] min-w-0 leading-snug">{label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={active}
                      onClick={() => onUpdateSettings({ [key]: !active })}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                        active ? 'bg-[#E1E3E7]' : 'bg-[#292B30]'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full transition-transform ${
                          active ? 'translate-x-5 bg-[#080809]' : 'translate-x-0 bg-[#858991]'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
              {supportsDevicePhotoLibrary() && (
                <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-[#E1E3E7]">{t.settings.autoSaveToPhotos}</p>
                    <p id="auto-save-photos-help" className="mt-1 text-xs text-[#858991]">{t.settings.autoSaveToPhotosDesc}</p>
                  </div>
                  <button type="button" role="switch"
                    aria-label={t.settings.autoSaveToPhotos}
                    aria-describedby="auto-save-photos-help"
                    aria-checked={settings.autoSaveToPhotos}
                    disabled={requestingPhotos}
                    onClick={() => void toggleAutoSaveToPhotos()}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 disabled:opacity-50 ${settings.autoSaveToPhotos ? 'bg-[#E1E3E7]' : 'bg-[#292B30]'}`}>
                    <span className={`block w-5 h-5 rounded-full transition-transform ${settings.autoSaveToPhotos ? 'translate-x-5 bg-[#080809]' : 'translate-x-0 bg-[#858991]'}`} />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* MEMBERSHIP (Hidden while Premium paywall is disabled) */}
          {PREMIUM_PAYWALL_ENABLED && (
            <section className="space-y-2">
              <h2 className="text-xs font-mono tracking-wider uppercase text-[#858991] px-1">
                {t.settings.sections.membership}
              </h2>
              <div className="border poz-hairline bg-[#101012] divide-y divide-white/[0.08]">
                <button
                  type="button"
                  onClick={onOpenPremium}
                  className="w-full px-4 py-4 flex items-center justify-between text-left hover:bg-[#18191D] transition"
                >
                  <div>
                    <div className="text-sm font-semibold poz-metal-text">{t.settings.premium}</div>
                    <div className="text-xs text-[#858991] mt-0.5">
                      {t.premium.statusStandard}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#C9CDD3]" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await restoreStorePurchases();
                    showToast(t.premium.restoreNotice);
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#18191D] transition"
                >
                  <span className="text-sm text-[#E1E3E7]">{t.settings.restorePurchases}</span>
                  <ChevronRight className="w-4 h-4 text-[#858991]" />
                </button>
              </div>
            </section>
          )}

          {/* LEGAL & ABOUT */}
          <section className="space-y-2">
            <h2 className="text-xs font-mono tracking-wider uppercase text-[#858991] px-1">
              {t.settings.sections.legal}
            </h2>
            <div className="border poz-hairline bg-[#101012] divide-y divide-white/[0.08]">
              {(
                [
                  { id: 'privacy', label: t.settings.privacyPolicy },
                  { id: 'terms', label: t.settings.termsOfUse },
                  { id: 'support', label: t.settings.support },
                  { id: 'about', label: t.settings.about },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLegalModal(item.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#18191D] transition"
                >
                  <span className="text-sm text-[#E1E3E7] min-w-0">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#858991] shrink-0" />
                </button>
              ))}
            </div>
          </section>

          {/* LOCAL STORAGE */}
          <section className="space-y-2">
            <h2 className="text-xs font-mono tracking-wider uppercase text-[#858991] px-1">
              {t.settings.sections.data}
            </h2>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="w-full px-4 py-3.5 border poz-hairline bg-[#101012] flex items-center justify-between gap-3 text-left hover:border-[#858991] transition"
            >
              <span className="text-sm text-[#C9CDD3] min-w-0">{t.settings.clearData}</span>
              <Trash2 className="w-4 h-4 text-[#858991] shrink-0" />
            </button>
          </section>

          {/* Subtle Brand Footer */}
          <div className="pt-4 pb-6 flex flex-col items-center gap-2 text-center">
            <PozLogo variant="emblem" size="md" />
            <p className="font-mono text-[11px] text-[#858991]">{t.slogan}</p>
          </div>
        </main>

        {/* Legal / Info Modal */}
        {legalModal && (
          <div className="fixed inset-0 z-50 bg-[#080809]/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-md max-h-[85dvh] overflow-y-auto no-scrollbar bg-[#101012] border poz-hairline-strong p-5 space-y-4">
              <div className="flex items-center justify-between border-b poz-hairline pb-3">
                <h2 className="text-sm font-semibold">
                  {legalModal === 'privacy'
                    ? t.settings.privacyPolicy
                    : legalModal === 'terms'
                      ? t.settings.termsOfUse
                      : legalModal === 'support'
                        ? t.settings.support
                        : t.settings.about}
                </h2>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  className="text-[#858991] hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {legalModal === 'about' && (
                <div className="flex justify-center py-2">
                  <PozLogo variant="emblem" size="lg" />
                </div>
              )}

              <p className="text-xs text-[#C9CDD3] leading-relaxed">
                {legalModal === 'privacy'
                  ? t.settings.privacyContent
                  : legalModal === 'terms'
                    ? t.settings.termsContent
                    : legalModal === 'support'
                      ? t.settings.supportContent
                      : t.settings.aboutDesc}
              </p>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  className="h-9 px-4 bg-[#E1E3E7] text-[#080809] text-xs font-semibold"
                >
                  {t.common.done}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Clear Data Confirmation Dialog */}
        {confirmClear && (
          <div className="fixed inset-0 z-50 bg-[#080809]/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-[#101012] border poz-hairline-strong p-5 space-y-4">
              <h2 className="text-sm font-semibold">{t.settings.clearDataTitle}</h2>
              <p className="text-xs text-[#858991] leading-relaxed">
                {t.settings.clearDataDesc}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="h-10 px-4 text-xs text-[#858991]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onClearLocalData();
                    setConfirmClear(false);
                    showToast(t.settings.clearDataDone);
                  }}
                  className="h-10 px-5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold"
                >
                  {t.common.confirm}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);
