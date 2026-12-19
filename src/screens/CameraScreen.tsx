import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Grid3x3,
  ImagePlus,
  Layers,
  Lock,
  MicOff,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Scan,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  Unlock,
  Volume2,
  X,
  Zap,
  ZapOff,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ActiveReferenceState,
  AppSettings,
  AspectRatio,
  CapturedPhoto,
  DEFAULT_EDITS,
  DEFAULT_GHOST_TRANSFORM,
  FilterId,
  FocalLengthMm,
  GhostTransform,
  GridMode,
  NormalizedLandmark,
  OverlayMode,
  PoseMatchResult,
  ReferenceItem,
  TimerOption,
} from '../types';
import { TranslationSchema } from '../i18n/translations';
import { SYSTEM_COPY } from '../i18n/systemTranslations';
import { useCamera, useHorizonLevel } from '../camera/useCamera';
import { GhostOverlay } from '../overlays/GhostOverlay';
import {
  ANALOG_FILTERS,
  buildLiveCssFilter,
  FOCAL_LENGTH_OPTIONS,
  formatAnalogDateStamp,
  getAspectNumeric,
  getFilterById,
  getFocalZoomFactor,
  renderProcessedPhoto,
} from '../filters/analogFilters';
import { segmentReferencePerson } from '../segmentation/segmentationEngine';
import {
  comparePoses,
  detectLiveVideoPose,
  detectReferencePose,
} from '../pose/poseEngine';
import {
  playShutterSound,
  readImageFileOptimized,
  triggerHaptic,
  VoiceGuidanceEngine,
} from '../services/platformService';
import {
  isFilterPremium,
  isOverlayModePremium,
  PremiumFeatureKey,
} from '../services/premiumService';
import { ProtectedMediaGuard } from '../components/ProtectedMediaGuard';

interface CameraScreenProps {
  active: boolean;
  t: TranslationSchema;
  settings: AppSettings;
  isPremiumActive: boolean;
  activeReference: ActiveReferenceState | null;
  savedReferences: ReferenceItem[];
  onSetReference: (ref: ActiveReferenceState | null) => void;
  onSaveNewReference: (dataUrl: string, name: string) => Promise<void>;
  onPhotoCaptured: (photo: CapturedPhoto) => Promise<void>;
  onOpenSettings: () => void;
  onRequirePremium: (feature: PremiumFeatureKey) => void;
  onExit: () => void;
}

const ASPECT_CYCLE: AspectRatio[] = ['3:4', '9:16', '4:3', '1:1'];
const TIMER_CYCLE: TimerOption[] = [0, 3, 5, 10];
const GRID_CYCLE: GridMode[] = ['off', 'thirds', 'golden'];

export const CameraScreen: React.FC<CameraScreenProps> = ({
  active,
  t,
  settings,
  isPremiumActive,
  activeReference,
  savedReferences,
  onSetReference,
  onSaveNewReference,
  onPhotoCaptured,
  onOpenSettings,
  onRequirePremium,
  onExit,
}) => {
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(settings.defaultAspectRatio);
  const [focalMm, setFocalMm] = useState<FocalLengthMm>(28);
  const [timerSec, setTimerSec] = useState<TimerOption>(0);
  const [gridMode, setGridMode] = useState<GridMode>('thirds');
  const [horizonEnabled, setHorizonEnabled] = useState(true);
  const [filterId, setFilterId] = useState<FilterId>('original');
  const [filterIntensity, setFilterIntensity] = useState<number>(100);
  const [dateStamp, setDateStamp] = useState(settings.defaultDateStamp);
  const [screenFlashOn, setScreenFlashOn] = useState(false);
  const [screenFlashPulse, setScreenFlashPulse] = useState(false);
  const [evBias, setEvBias] = useState<number>(0);
  const [pinchZoom, setPinchZoom] = useState<number>(1);
  const [zoomHudVisible, setZoomHudVisible] = useState(false);
  const [filterToast, setFilterToast] = useState<{ name: string; tag: string } | null>(null);
  const [liveThumbUrl, setLiveThumbUrl] = useState<string | null>(null);

  // Reference overlay states
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('ghost');
  const [ghostTransform, setGhostTransform] = useState<GhostTransform>({
    ...DEFAULT_GHOST_TRANSFORM,
    opacity: settings.defaultGhostOpacity,
  });

  // Panels
  const [activeDrawer, setActiveDrawer] = useState<
    'none' | 'filters' | 'modes' | 'transform' | 'reference' | 'exposure'
  >('none');
  const [showQuickEffects, setShowQuickEffects] = useState(true);

  // On-device MediaPipe analysis state
  const [silhouetteUrl, setSilhouetteUrl] = useState<string | null>(null);
  const [outlineUrl, setOutlineUrl] = useState<string | null>(null);
  const [refLandmarks, setRefLandmarks] = useState<NormalizedLandmark[] | null>(null);
  const [segmentBusy, setSegmentBusy] = useState(false);
  const [poseBusy, setPoseBusy] = useState(false);
  const [segmentNotice, setSegmentNotice] = useState<string | null>(null);
  const [poseNotice, setPoseNotice] = useState<string | null>(null);


  // Pose Assistant, Auto-Capture & Voice Mode
  const [poseAssistantOn, setPoseAssistantOn] = useState(false);
  const [autoCaptureOn, setAutoCaptureOn] = useState(false);
  const [autoThreshold, setAutoThreshold] = useState(settings.autoCaptureThreshold);
  const [voiceModeOn, setVoiceModeOn] = useState(false);
  const [poseMatch, setPoseMatch] = useState<PoseMatchResult | null>(null);
  const [autoMatchedBanner, setAutoMatchedBanner] = useState(false);
  const wantsSegment = overlayMode === 'silhouette' || overlayMode === 'outline';
  const wantsPose = overlayMode === 'skeleton' || poseAssistantOn;
  const analyzingRef = (wantsSegment && segmentBusy) || (wantsPose && poseBusy);
  const modelNotice = (wantsSegment ? segmentNotice : null) || (wantsPose ? poseNotice : null);

  // Capture & UX states
  const [countdown, setCountdown] = useState<number | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number } | null>(null);
  const [cameraBanner, setCameraBanner] = useState<string | null>(null);
  const [premiumCapturePrompt, setPremiumCapturePrompt] = useState(false);

  const captureInProgress = useRef(false);
  const bannerTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const viewfinderRef = useRef<HTMLDivElement | null>(null);
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const voiceEngineRef = useRef(new VoiceGuidanceEngine());
  const countdownTimerRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const filterToastTimerRef = useRef<number | null>(null);
  const zoomHudTimerRef = useRef<number | null>(null);
  const lastTapAtRef = useRef<number>(0);
  const vfPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const vfGestureRef = useRef<{
    type: 'pending' | 'swipe' | 'ev' | 'pinch';
    startX: number;
    startY: number;
    startEv: number;
    startDist: number;
    startZoom: number;
    moved: boolean;
  } | null>(null);
  const steadyMatchStartRef = useRef<number | null>(null);
  const lastAutoCaptureAtRef = useRef<number>(0);
  const ghostTransformRef = useRef<GhostTransform>(ghostTransform);
  ghostTransformRef.current = ghostTransform;
  const sysCopy = SYSTEM_COPY[settings.language] ?? SYSTEM_COPY.en;

  const {
    videoRef,
    status,
    capabilities,
    torchOn,
    zoomValue,
    exposureValue,
    retry,
    toggleTorch,
    applyZoom,
    applyExposure,
    triggerFocus,
  } = useCamera({
    active,
    facingMode,
    quality: settings.cameraQuality,
  });

  const horizonAngle = useHorizonLevel(active && horizonEnabled);
  const activeFilter = useMemo(() => getFilterById(filterId), [filterId]);
  const liveCssFilter = useMemo(
    () => buildLiveCssFilter(activeFilter, filterIntensity, evBias),
    [activeFilter, filterIntensity, evBias]
  );
  const filterWeight = filterId === 'original' ? 0 : filterIntensity / 100;
  const isPreviewingPremiumEffect = useMemo(
    () => !isPremiumActive && (isFilterPremium(filterId) || dateStamp),
    [isPremiumActive, filterId, dateStamp]
  );

  // Sync defaults when settings change
  useEffect(() => {
    setAutoThreshold(settings.autoCaptureThreshold);
  }, [settings.autoCaptureThreshold]);

  const showCameraBanner = useCallback((message: string, durationMs: number) => {
    if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
    setCameraBanner(message);
    bannerTimerRef.current = window.setTimeout(() => {
      setCameraBanner(null);
      bannerTimerRef.current = null;
    }, durationMs);
  }, []);

  // A paused camera must not continue a timed shot or voice guidance in the background.
  useEffect(() => {
    if (!active || status !== 'ready') {
      voiceEngineRef.current.stop();
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      setCountdown(null);
      setLiveThumbUrl(null);
    }
  }, [active, status]);

  useEffect(() => {
    if (active && !activeReference) {
      setShowQuickEffects(true);
      setActiveDrawer('none');
    }
  }, [active, activeReference]);

  useEffect(() => () => {
    if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
  }, []);

  // Sample a tiny 96x96 live camera frame every ~1.2s so circular effect bubbles preview the user's real scene
  const effectsStripVisible =
    active &&
    status === 'ready' &&
    ((!activeReference && activeDrawer === 'none' && showQuickEffects) ||
      activeDrawer === 'filters');

  useEffect(() => {
    if (!effectsStripVisible) return;

    const sampleLiveThumb = () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
      if (!thumbCanvasRef.current) {
        thumbCanvasRef.current = document.createElement('canvas');
        thumbCanvasRef.current.width = 96;
        thumbCanvasRef.current.height = 96;
      }
      const c = thumbCanvasRef.current;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const side = Math.min(vw, vh);
      const sx = (vw - side) / 2;
      const sy = (vh - side) / 2;
      ctx.save();
      if (facingMode === 'user') {
        ctx.translate(96, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, sx, sy, side, side, 0, 0, 96, 96);
      ctx.restore();
      try {
        setLiveThumbUrl(c.toDataURL('image/jpeg', 0.62));
      } catch {
        // Ignore tainted canvas errors
      }
    };

    const initial = window.setTimeout(sampleLiveThumb, 260);
    const interval = window.setInterval(sampleLiveThumb, 1250);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [effectsStripVisible, facingMode, videoRef]);

  // Compute effective digital framing zoom combining Leica focal length (24-85mm) + pinch-to-zoom
  const totalDesiredZoom = Math.min(4.5, getFocalZoomFactor(focalMm) * pinchZoom);
  const effectiveDigitalZoom = useMemo(() => {
    if (capabilities.zoom) {
      return Math.max(1, totalDesiredZoom / Math.max(1, zoomValue));
    }
    return totalDesiredZoom;
  }, [capabilities.zoom, totalDesiredZoom, zoomValue]);

  const applyFocalLength = useCallback(
    (mm: FocalLengthMm) => {
      setFocalMm(mm);
      setPinchZoom(1);
      const desiredZoom = getFocalZoomFactor(mm);
      if (capabilities.zoom) {
        const clamped = Math.max(
          capabilities.zoom.min,
          Math.min(capabilities.zoom.max, desiredZoom)
        );
        void applyZoom(clamped);
      }
    },
    [capabilities.zoom, applyZoom]
  );

  // Sync hardware zoom when camera finishes initializing or pinchZoom / focalMm updates
  useEffect(() => {
    if (status === 'ready' && capabilities.zoom) {
      const clamped = Math.max(
        capabilities.zoom.min,
        Math.min(capabilities.zoom.max, totalDesiredZoom)
      );
      void applyZoom(clamped);
    }
  }, [status, capabilities.zoom, totalDesiredZoom, applyZoom]);

  const flashFilterToast = useCallback((f: { name: string; tag: string }) => {
    setFilterToast(f);
    if (filterToastTimerRef.current) {
      window.clearTimeout(filterToastTimerRef.current);
    }
    filterToastTimerRef.current = window.setTimeout(() => {
      setFilterToast(null);
    }, 900);
  }, []);

  const cycleFilterByStep = useCallback(
    (step: 1 | -1) => {
      const idx = ANALOG_FILTERS.findIndex((f) => f.id === filterId);
      const nextIdx = (idx + step + ANALOG_FILTERS.length) % ANALOG_FILTERS.length;
      const nextFilter = ANALOG_FILTERS[nextIdx];
      setFilterId(nextFilter.id);
      setFilterIntensity(100);
      triggerHaptic(8, settings.haptics);
      flashFilterToast({ name: nextFilter.name, tag: nextFilter.tag });
    },
    [filterId, settings.haptics, flashFilterToast]
  );

  // Reset derived reference artifacts and auto-apply selected pose's camera mm + film preset
  useEffect(() => {
    setSilhouetteUrl(null);
    setOutlineUrl(null);
    setRefLandmarks(null);
    setPoseMatch(null);
    setSegmentNotice(null);
    setPoseNotice(null);
    setGhostTransform({
      ...DEFAULT_GHOST_TRANSFORM,
      opacity: settings.defaultGhostOpacity,
    });

    const preset = activeReference?.preset;
    if (preset) {
      setFocalMm(preset.focalMm);
      setAspectRatio(preset.aspectRatio);
      setFilterId(preset.filterId);
      setDateStamp(Boolean(preset.dateStamp));
      const matchedFilter = getFilterById(preset.filterId);
      showCameraBanner(
        `${t.camera.autoPresetApplied}: ${preset.focalMm}mm · ${matchedFilter.name} · ${preset.aspectRatio}`,
        3200
      );
    }
  }, [
    activeReference?.dataUrl,
    activeReference?.preset,
    settings.defaultGhostOpacity,
    t.camera.autoPresetApplied,
    showCameraBanner,
  ]);

  // Segmentation and pose inference can overlap; resolve and cancel them independently.
  const referenceSource = activeReference?.dataUrl;
  useEffect(() => {
    if (!active || !referenceSource || !wantsSegment || silhouetteUrl) {
      setSegmentBusy(false);
      return;
    }

    let cancelled = false;
    setSegmentBusy(true);
    setSegmentNotice(null);
    segmentReferencePerson(referenceSource)
      .then((result) => {
        if (cancelled) return;
        setSilhouetteUrl(result.silhouetteDataUrl);
        setOutlineUrl(result.outlineDataUrl);
      })
      .catch(() => {
        if (!cancelled) setSegmentNotice(t.camera.modelUnavailable);
      })
      .finally(() => {
        if (!cancelled) setSegmentBusy(false);
      });
    return () => { cancelled = true; };
  }, [active, referenceSource, wantsSegment, silhouetteUrl, t.camera.modelUnavailable]);

  useEffect(() => {
    if (!active || !referenceSource || !wantsPose || refLandmarks) {
      setPoseBusy(false);
      return;
    }

    let cancelled = false;
    setPoseBusy(true);
    setPoseNotice(null);
    detectReferencePose(referenceSource)
      .then((landmarks) => {
        if (cancelled) return;
        setRefLandmarks(landmarks);
        if (!landmarks) setPoseNotice(t.camera.guidance.low_confidence);
      })
      .catch(() => {
        if (!cancelled) setPoseNotice(t.camera.modelUnavailable);
      })
      .finally(() => {
        if (!cancelled) setPoseBusy(false);
      });
    return () => { cancelled = true; };
  }, [active, referenceSource, wantsPose, refLandmarks, t.camera.modelUnavailable, t.camera.guidance.low_confidence]);

  const executeCapture = useCallback(
    async (forceFreeOriginal = false) => {
      const video = videoRef.current;
      if (!video || status !== 'ready' || captureInProgress.current ||
          document.visibilityState === 'hidden' || !video.srcObject ||
          video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
      const stream = video.srcObject;

      if (isPreviewingPremiumEffect && !forceFreeOriginal) {
        setPremiumCapturePrompt(true);
        return;
      }

      const appliedFilterId: FilterId = forceFreeOriginal ? 'original' : filterId;
      const appliedDateStamp = forceFreeOriginal ? false : dateStamp;
      const appliedIntensity = forceFreeOriginal ? 100 : filterIntensity;
      const evBrightnessAdjustment = Math.round(evBias * 42);

      captureInProgress.current = true;
      setIsCapturing(true);
      let capturedFrame = false;

      try {
        // Do not capture a new stream if the user leaves/swaps lenses during the selfie flash.
        const useSelfieScreenFlash = facingMode === 'user' && !capabilities.torch && screenFlashOn;
        if (useSelfieScreenFlash) {
          setScreenFlashPulse(true);
          await new Promise((resolve) => window.setTimeout(resolve, 170));
        }
        if (video.srcObject !== stream || document.hidden || video.readyState < 2) return;

        setShutterFlash(true);
        triggerHaptic(18, settings.haptics);
        playShutterSound(settings.shutterSound);
        window.setTimeout(() => setShutterFlash(false), 145);

        const captureEdits = {
          ...DEFAULT_EDITS,
          filterId: appliedFilterId,
          filterIntensity: appliedIntensity,
          brightness: evBrightnessAdjustment,
          dateStamp: appliedDateStamp,
          cropAspect: aspectRatio,
        };

        // Clean original frame (unfiltered, exact focal mm framing, zero overlay/HUD)
        const originalDataUrl = renderProcessedPhoto(
          video,
          { ...DEFAULT_EDITS, cropAspect: aspectRatio },
          {
            mirrorHorizontal: facingMode === 'user',
            aspectRatio,
            digitalZoom: effectiveDigitalZoom,
          }
        );

        // Filtered frame (real pixel film grading + filter intensity + EV + focal mm framing, zero overlay/HUD)
        const editedDataUrl =
          appliedFilterId === 'original' && !appliedDateStamp && evBrightnessAdjustment === 0
            ? originalDataUrl
            : renderProcessedPhoto(video, captureEdits, {
                mirrorHorizontal: facingMode === 'user',
                aspectRatio,
                digitalZoom: effectiveDigitalZoom,
              });

        const now = Date.now();
        const photo: CapturedPhoto = {
          id: `poz-${now}-${Math.random().toString(36).slice(2, 7)}`,
          originalDataUrl,
          editedDataUrl,
          createdAt: now,
          updatedAt: now,
          favorite: false,
          isEdited:
            appliedFilterId !== 'original' || appliedDateStamp || evBrightnessAdjustment !== 0,
          filterId: appliedFilterId,
          aspectRatio,
          focalMm,
          edits: captureEdits,
          referenceDataUrl: activeReference?.dataUrl,
          referenceName: activeReference?.name,
          poseMatch: poseAssistantOn && poseMatch ? poseMatch.overallScore : undefined,
          collectionIds: [],
        };

        capturedFrame = true;
        await onPhotoCaptured(photo);
        if (voiceModeOn && !document.hidden) {
          voiceEngineRef.current.speak(t.camera.voice.captured, settings.language, true);
        }
      } catch {
        showCameraBanner(capturedFrame ? t.common.localPhotoSaveFailed : t.camera.noCameraFound, 2600);
      } finally {
        captureInProgress.current = false;
        setScreenFlashPulse(false);
        setIsCapturing(false);
      }
    },
    [
      videoRef,
      status,
      isPreviewingPremiumEffect,
      settings.haptics,
      settings.shutterSound,
      settings.language,
      filterId,
      filterIntensity,
      evBias,
      capabilities.torch,
      screenFlashOn,
      dateStamp,
      aspectRatio,
      focalMm,
      effectiveDigitalZoom,
      facingMode,
      activeReference,
      poseAssistantOn,
      poseMatch,
      voiceModeOn,
      t.camera.voice.captured,
      t.camera.noCameraFound,
      t.common.localPhotoSaveFailed,
      showCameraBanner,
      onPhotoCaptured,
    ]
  );

  const startCountdownAndCapture = useCallback(
    (seconds: number) => {
      if (isPreviewingPremiumEffect) {
        setPremiumCapturePrompt(true);
        return;
      }
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      if (seconds <= 0) {
        void executeCapture();
        return;
      }

      const countdownStream = videoRef.current?.srcObject;
      if (!countdownStream) return;
      let remaining = seconds;
      setCountdown(remaining);
      if (voiceModeOn && remaining === 3) {
        voiceEngineRef.current.speak(t.camera.voice.countdown3, settings.language, true);
      }

      countdownTimerRef.current = window.setInterval(() => {
        if (document.hidden || videoRef.current?.srcObject !== countdownStream) {
          if (countdownTimerRef.current !== null) window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
          setCountdown(null);
          return;
        }
        remaining -= 1;
        if (remaining <= 0) {
          if (countdownTimerRef.current) {
            window.clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          setCountdown(null);
          void executeCapture();
        } else {
          setCountdown(remaining);
          triggerHaptic(10, settings.haptics);
          if (voiceModeOn) {
            if (remaining === 3) {
              voiceEngineRef.current.speak(t.camera.voice.countdown3, settings.language, true);
            } else if (remaining === 2) {
              voiceEngineRef.current.speak(t.camera.voice.countdown2, settings.language, true);
            } else if (remaining === 1) {
              voiceEngineRef.current.speak(t.camera.voice.countdown1, settings.language, true);
            }
          }
        }
      }, 1000);
    },
    [
      executeCapture,
      videoRef,
      isPreviewingPremiumEffect,
      settings.haptics,
      settings.language,
      t.camera.voice,
      voiceModeOn,
    ]
  );

  // Real-time throttled Pose Assistant loop (~6–8 FPS to preserve smooth 30+ FPS camera preview)
  useEffect(() => {
    if (!active || status !== 'ready' || !poseAssistantOn || !refLandmarks) {
      steadyMatchStartRef.current = null;
      setAutoMatchedBanner(false);
      return;
    }

    let cancelled = false;
    let timerId: number | null = null;
    let busy = false;

    const tick = async () => {
      if (cancelled) return;
      const video = videoRef.current;
      if (video && !busy && video.readyState >= 2) {
        busy = true;
        try {
          const liveLms = await detectLiveVideoPose(video, performance.now());
          if (!cancelled) {
            const match = comparePoses(
              refLandmarks,
              liveLms,
              ghostTransformRef.current,
              facingMode === 'user'
            );
            setPoseMatch(match);

            // Speak debounced guidance in Solo Voice Mode when confidence is adequate
            if (
              voiceModeOn &&
              countdown === null &&
              match.confidence >= 0.45 &&
              match.guidanceKey !== 'no_person' &&
              match.guidanceKey !== 'low_confidence'
            ) {
              const phrase = t.camera.guidance[match.guidanceKey];
              voiceEngineRef.current.speak(phrase, settings.language, false);
            }

            // Auto-Capture trigger when match exceeds threshold steadily for 1.2s
            const now = Date.now();
            const cooldownPassed = now - lastAutoCaptureAtRef.current > 5500;
            if (
              autoCaptureOn &&
              cooldownPassed &&
              countdown === null &&
              !isCapturing &&
              match.confidence >= 0.5 &&
              match.overallScore >= autoThreshold
            ) {
              if (steadyMatchStartRef.current === null) {
                steadyMatchStartRef.current = now;
              } else if (now - steadyMatchStartRef.current >= 1200) {
                steadyMatchStartRef.current = null;
                lastAutoCaptureAtRef.current = now;
                setAutoMatchedBanner(true);
                triggerHaptic([20, 40, 20], settings.haptics);
                if (voiceModeOn) {
                  voiceEngineRef.current.speak(t.camera.voice.matched, settings.language, true);
                }
                window.setTimeout(() => setAutoMatchedBanner(false), 2000);
                startCountdownAndCapture(3);
              }
            } else {
              steadyMatchStartRef.current = null;
            }
          }
        } catch {
          // Keep live camera unaffected if single frame fails
        } finally {
          busy = false;
        }
      }
      if (!cancelled) {
        timerId = window.setTimeout(tick, 145);
      }
    };

    timerId = window.setTimeout(tick, 200);
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [
    active,
    status,
    poseAssistantOn,
    refLandmarks,
    facingMode,
    voiceModeOn,
    countdown,
    autoCaptureOn,
    autoThreshold,
    isCapturing,
    settings.language,
    settings.haptics,
    t.camera.guidance,
    t.camera.voice.matched,
    startCountdownAndCapture,
    videoRef,
  ]);

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readImageFileOptimized(file, 1600);
      const name = file.name.replace(/\.[^.]+$/, '') || t.compare.reference;
      onSetReference({ dataUrl, name });
      await onSaveNewReference(dataUrl, name);
      setActiveDrawer('none');
    } catch {
      // Ignore invalid file
    }
  };

  const handleTapToFocus = useCallback(
    (clientX: number, clientY: number) => {
      const rect = viewfinderRef.current?.getBoundingClientRect();
      if (!rect) return;
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;
      const normX = Math.max(0, Math.min(1, relX / rect.width));
      const normY = Math.max(0, Math.min(1, relY / rect.height));
      setFocusPoint({ x: relX, y: relY });
      void triggerFocus(normX, normY);
      if (focusTimerRef.current) window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = window.setTimeout(() => setFocusPoint(null), 1600);
    },
    [triggerFocus]
  );

  // Spacebar hardware shutter support when Camera is active
  useEffect(() => {
    if (!active || status !== 'ready') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        if (countdown === null && !isCapturing) {
          startCountdownAndCapture(timerSec);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, status, countdown, isCapturing, startCountdownAndCapture, timerSec]);

  // Pro Viewfinder Touch Gestures in Normal Camera Mode:
  // Pinch-to-Zoom, Horizontal Swipe to Switch Filters, Vertical Drag for EV, Double-Tap to Flip Camera
  const handleViewfinderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeReference || status !== 'ready') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    vfPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pts = Array.from(vfPointersRef.current.values());
    if (pts.length === 1) {
      vfGestureRef.current = {
        type: 'pending',
        startX: pts[0].x,
        startY: pts[0].y,
        startEv: evBias,
        startDist: 0,
        startZoom: pinchZoom,
        moved: false,
      };
    } else if (pts.length >= 2) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      vfGestureRef.current = {
        type: 'pinch',
        startX: pts[0].x,
        startY: pts[0].y,
        startEv: evBias,
        startDist: dist,
        startZoom: pinchZoom,
        moved: true,
      };
      setZoomHudVisible(true);
    }
  };

  const handleViewfinderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeReference || !vfPointersRef.current.has(e.pointerId)) return;
    vfPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = vfGestureRef.current;
    if (!g) return;

    const pts = Array.from(vfPointersRef.current.values());
    if (pts.length >= 2) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      if (g.startDist <= 0) {
        g.startDist = dist;
        g.startZoom = pinchZoom;
      }
      g.type = 'pinch';
      g.moved = true;
      const nextZoom = Math.max(1, Math.min(4, +(g.startZoom * (dist / g.startDist)).toFixed(2)));
      setPinchZoom(nextZoom);
      setZoomHudVisible(true);
      return;
    }

    if (pts.length === 1) {
      const dx = pts[0].x - g.startX;
      const dy = pts[0].y - g.startY;
      if (g.type === 'pending' && Math.hypot(dx, dy) > 14) {
        g.moved = true;
        g.type = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'swipe' : 'ev';
      }
      if (g.type === 'ev') {
        const nextEv = Math.max(-2, Math.min(2, +(g.startEv - dy / 140).toFixed(1)));
        setEvBias(nextEv);
        if (capabilities.exposure) {
          const hw = Math.max(
            capabilities.exposure.min,
            Math.min(capabilities.exposure.max, nextEv)
          );
          void applyExposure(hw);
        }
        if (focusPoint) {
          if (focusTimerRef.current) window.clearTimeout(focusTimerRef.current);
          focusTimerRef.current = window.setTimeout(() => setFocusPoint(null), 1600);
        }
      }
    }
  };

  const handleViewfinderPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeReference) return;
    const g = vfGestureRef.current;
    const pt = vfPointersRef.current.get(e.pointerId);
    vfPointersRef.current.delete(e.pointerId);

    if (vfPointersRef.current.size === 0) {
      if (g?.type === 'swipe' && pt) {
        const dx = pt.x - g.startX;
        if (Math.abs(dx) >= 44) {
          cycleFilterByStep(dx < 0 ? 1 : -1);
        }
      } else if (g?.type === 'pinch') {
        if (zoomHudTimerRef.current) window.clearTimeout(zoomHudTimerRef.current);
        zoomHudTimerRef.current = window.setTimeout(() => setZoomHudVisible(false), 1100);
      } else if (g && !g.moved) {
        const now = Date.now();
        if (now - lastTapAtRef.current < 270) {
          // Double-tap flips front/back camera smoothly
          lastTapAtRef.current = 0;
          setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'));
          triggerHaptic(12, settings.haptics);
        } else {
          lastTapAtRef.current = now;
          handleTapToFocus(e.clientX, e.clientY);
        }
      }
      vfGestureRef.current = null;
    }
  };

  // Fall back interactive AI modes if Premium access is off (visual filters remain previewable with save/screenshot protection)
  useEffect(() => {
    if (!isPremiumActive) {
      if (isOverlayModePremium(overlayMode)) setOverlayMode('ghost');
      if (poseAssistantOn) setPoseAssistantOn(false);
      if (autoCaptureOn) setAutoCaptureOn(false);
      if (voiceModeOn) {
        setVoiceModeOn(false);
        voiceEngineRef.current.stop();
      }
    } else {
      setPremiumCapturePrompt(false);
    }
  }, [isPremiumActive, overlayMode, poseAssistantOn, autoCaptureOn, voiceModeOn]);

  const handleTogglePoseAssistant = () => {
    if (!isPremiumActive) {
      onRequirePremium('pose_assistant');
      return;
    }
    setPoseAssistantOn((v) => !v);
  };

  const handleToggleVoice = () => {
    if (!isPremiumActive) {
      onRequirePremium('voice_guidance');
      return;
    }
    if (!voiceEngineRef.current.isSupported()) {
      showCameraBanner(t.camera.voiceUnsupported, 3200);
      return;
    }
    const next = !voiceModeOn;
    setVoiceModeOn(next);
    if (next && activeReference) {
      setPoseAssistantOn(true);
    } else if (!next) {
      voiceEngineRef.current.stop();
    }
  };

  const handleToggleAutoCapture = () => {
    if (!isPremiumActive) {
      onRequirePremium('auto_capture');
      return;
    }
    const next = !autoCaptureOn;
    setAutoCaptureOn(next);
    if (next && activeReference) {
      setPoseAssistantOn(true);
    }
  };

  // Exact inscribed rectangle inside the viewfinder stage via CSS container queries
  const frameRatioStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (aspectRatio === '9:16') return undefined;
    const numeric = getAspectNumeric(aspectRatio);
    return {
      width: `min(100cqw, calc(100cqh * ${numeric}))`,
      height: `min(100cqh, calc(100cqw / ${numeric}))`,
    };
  }, [aspectRatio]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 z-40 bg-[#080809] text-[#F3F4F6] flex flex-col select-none overflow-hidden">
      {/* Hidden gallery file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileImport}
      />

      {/* TOP HARDWARE CONTROL BAR */}
      <header className="relative z-30 pt-safe bg-[#080809]/90 backdrop-blur-md border-b poz-hairline">
        <div className="h-14 px-2 sm:px-3 flex items-center justify-between gap-1 max-w-2xl mx-auto w-full">
          <button
            type="button"
            onClick={onExit}
            aria-label={t.common.back}
            className="min-w-[38px] sm:min-w-[44px] min-h-[42px] flex items-center justify-center rounded-full text-[#C9CDD3] hover:text-white active:scale-95 transition shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
            {/* Flash / Hardware Torch or Selfie Screen Flash */}
            {(() => {
              const selfieScreenAvailable = facingMode === 'user' && !capabilities.torch;
              const flashSupported = capabilities.torch || selfieScreenAvailable;
              const flashActive = capabilities.torch ? torchOn : screenFlashOn;
              return (
                <button
                  type="button"
                  onClick={() => {
                    if (capabilities.torch) {
                      void toggleTorch();
                    } else if (selfieScreenAvailable) {
                      setScreenFlashOn((v) => !v);
                      triggerHaptic(8, settings.haptics);
                    }
                  }}
                  disabled={!flashSupported}
                  title={
                    capabilities.torch
                      ? t.camera.flash
                      : selfieScreenAvailable
                        ? sysCopy.cameraPro.screenFlash
                        : t.common.unsupported
                  }
                  className={`min-w-[36px] sm:min-w-[42px] min-h-[40px] flex items-center justify-center rounded-full transition shrink-0 ${
                    !flashSupported
                      ? 'text-[#414349] cursor-not-allowed'
                      : flashActive
                        ? 'bg-[#E1E3E7] text-[#080809]'
                        : 'text-[#C9CDD3] hover:text-white'
                  }`}
                >
                  {flashActive ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
                </button>
              );
            })()}

            {/* Timer */}
            <button
              type="button"
              onClick={() => {
                const idx = TIMER_CYCLE.indexOf(timerSec);
                setTimerSec(TIMER_CYCLE[(idx + 1) % TIMER_CYCLE.length]);
              }}
              className={`min-w-[38px] sm:min-w-[44px] min-h-[40px] px-1.5 sm:px-2 flex items-center justify-center gap-0.5 rounded-full font-mono text-[11px] tabular-nums transition shrink-0 ${
                timerSec > 0 ? 'bg-[#292B30] text-white' : 'text-[#C9CDD3] hover:text-white'
              }`}
              aria-label={t.camera.timer}
            >
              <Timer className="w-3.5 h-3.5 shrink-0" />
              {timerSec > 0 && <span>{timerSec}s</span>}
            </button>

            {/* Aspect Ratio */}
            <button
              type="button"
              onClick={() => {
                const idx = ASPECT_CYCLE.indexOf(aspectRatio);
                setAspectRatio(ASPECT_CYCLE[(idx + 1) % ASPECT_CYCLE.length]);
              }}
              className="min-w-[40px] sm:min-w-[44px] min-h-[38px] px-2 flex items-center justify-center rounded-full font-mono text-[11px] tracking-tight text-[#E1E3E7] bg-[#101012] border poz-hairline hover:border-[#858991] transition tabular-nums shrink-0"
              aria-label={t.camera.ratio}
            >
              {aspectRatio}
            </button>

            {/* Grid toggle */}
            <button
              type="button"
              onClick={() => {
                const idx = GRID_CYCLE.indexOf(gridMode);
                setGridMode(GRID_CYCLE[(idx + 1) % GRID_CYCLE.length]);
              }}
              className={`min-w-[36px] sm:min-w-[42px] min-h-[40px] flex items-center justify-center rounded-full transition shrink-0 ${
                gridMode !== 'off' ? 'text-white bg-[#292B30]' : 'text-[#858991] hover:text-[#C9CDD3]'
              }`}
              aria-label={t.camera.grid}
            >
              <Grid3x3 className="w-4 h-4" />
            </button>

            {/* Exposure / Hardware Optics Drawer (when supported or date stamp) */}
            <button
              type="button"
              onClick={() =>
                setActiveDrawer((d) => (d === 'exposure' ? 'none' : 'exposure'))
              }
              className={`min-w-[36px] sm:min-w-[42px] min-h-[40px] flex items-center justify-center rounded-full transition shrink-0 ${
                activeDrawer === 'exposure'
                  ? 'bg-[#E1E3E7] text-[#080809]'
                  : 'text-[#C9CDD3] hover:text-white'
              }`}
              aria-label={t.camera.exposure}
            >
              <Sun className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.nav.settings}
            className="min-w-[38px] sm:min-w-[44px] min-h-[42px] flex items-center justify-center rounded-full text-[#C9CDD3] hover:text-white active:scale-95 transition shrink-0"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* LIVE VIEWFINDER STAGE */}
      <ProtectedMediaGuard
        active={isPreviewingPremiumEffect && status === 'ready'}
        showPatternOverlay={true}
        bannerText={t.premium.previewBanner}
        unlockLabel={t.premium.previewUnlockCta}
        clearLabel={t.premium.previewClearCta}
        shieldTitle={t.premium.shieldTitle}
        shieldBody={t.premium.shieldBody}
        onUnlock={() => onRequirePremium('advanced_filters')}
        onClearEffect={() => {
          setFilterId('original');
          setDateStamp(false);
        }}
        className="flex-1 min-h-0 flex items-center justify-center bg-[#080809] overflow-hidden [container-type:size]"
      >
        <div
          ref={viewfinderRef}
          style={frameRatioStyle}
          className={`relative overflow-hidden bg-[#101012] ${
            !activeReference ? 'touch-none' : ''
          } ${
            aspectRatio === '9:16'
              ? 'w-full h-full'
              : 'border poz-hairline'
          }`}
          onPointerDown={handleViewfinderPointerDown}
          onPointerMove={handleViewfinderPointerMove}
          onPointerUp={handleViewfinderPointerUp}
          onPointerCancel={handleViewfinderPointerUp}
        >
          {/* Real Live Camera Video */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transition-transform duration-150 ease-out will-change-transform"
            style={{
              transform: `${facingMode === 'user' ? 'scaleX(-1) ' : ''}scale(${effectiveDigitalZoom}) translateZ(0)`,
              filter: liveCssFilter,
            }}
          />

          {/* Live Filter Vignette & Film Atmosphere Preview (Viewfinder only, scaled by filterIntensity) */}
          {activeFilter.vignette * filterWeight > 0.01 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle, transparent 48%, rgba(8,8,9,${(
                  activeFilter.vignette *
                  filterWeight *
                  0.78
                ).toFixed(3)}) 100%)`,
              }}
            />
          )}
          {activeFilter.overlayColor && filterWeight > 0.01 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: activeFilter.overlayColor,
                opacity: filterWeight,
              }}
            />
          )}

          {/* Live Quartz Analog Date Stamp Preview (HUD only; pixel-baked on capture) */}
          {dateStamp && status === 'ready' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-12 right-3.5 z-10 font-mono text-xs font-semibold tracking-wider tabular-nums"
              style={{
                color: 'rgba(255, 176, 98, 0.92)',
                textShadow: '0 0 8px rgba(255, 128, 42, 0.72)',
              }}
            >
              {formatAnalogDateStamp()}
            </div>
          )}

          {/* Framing Grid Overlay */}
          {gridMode !== 'off' && status === 'ready' && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
              {gridMode === 'thirds' ? (
                <>
                  <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/15" />
                  <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/15" />
                  <div className="absolute top-1/3 left-0 right-0 h-px bg-white/15" />
                  <div className="absolute top-2/3 left-0 right-0 h-px bg-white/15" />
                </>
              ) : (
                <>
                  <div className="absolute left-[38.2%] top-0 bottom-0 w-px bg-white/15" />
                  <div className="absolute left-[61.8%] top-0 bottom-0 w-px bg-white/15" />
                  <div className="absolute top-[38.2%] left-0 right-0 h-px bg-white/15" />
                  <div className="absolute top-[61.8%] left-0 right-0 h-px bg-white/15" />
                </>
              )}
            </div>
          )}

          {/* Subtle Precision Horizon Level */}
          {horizonEnabled && horizonAngle !== null && status === 'ready' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
            >
              <div
                className="flex items-center gap-2 transition-transform duration-100"
                style={{ transform: `rotate(${-horizonAngle}deg)` }}
              >
                <div
                  className={`h-px w-8 ${
                    Math.abs(horizonAngle) < 1.5 ? 'bg-white/90' : 'bg-[#C9CDD3]/40'
                  }`}
                />
                <span className="font-mono text-[10px] tabular-nums text-[#E1E3E7]/75">
                  {Math.abs(horizonAngle) < 1.5 ? '0.0°' : `${horizonAngle.toFixed(1)}°`}
                </span>
                <div
                  className={`h-px w-8 ${
                    Math.abs(horizonAngle) < 1.5 ? 'bg-white/90' : 'bg-[#C9CDD3]/40'
                  }`}
                />
              </div>
            </div>
          )}

          {/* GHOST MODE / SILHOUETTE / OUTLINE / SKELETON LAYER */}
          {activeReference && status === 'ready' && (
            <GhostOverlay
              referenceUrl={activeReference.dataUrl}
              mode={overlayMode}
              transform={ghostTransform}
              onChangeTransform={setGhostTransform}
              silhouetteUrl={silhouetteUrl}
              outlineUrl={outlineUrl}
              referenceLandmarks={refLandmarks}
              liveLandmarks={poseMatch?.liveLandmarks ?? null}
              showLiveSkeleton={poseAssistantOn}
              onTapFocus={handleTapToFocus}
            />
          )}

          {/* Tap-to-Focus Silver Reticle + Live EV Bias Indicator */}
          {focusPoint && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-20 flex items-center gap-2 -ml-7 -mt-7 transition-transform duration-150"
              style={{ left: focusPoint.x, top: focusPoint.y }}
            >
              <div className="relative w-14 h-14 border border-[#E1E3E7]/90">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-1 h-1 bg-white/90" />
                </div>
              </div>
              <div className="flex flex-col items-center gap-1 bg-[#080809]/70 px-1.5 py-1 border poz-hairline">
                <Sun className="w-3 h-3 text-[#E1E3E7]" />
                <span className="font-mono text-[9px] tabular-nums text-[#E1E3E7]">
                  {evBias >= 0 ? `+${evBias.toFixed(1)}` : evBias.toFixed(1)}
                </span>
              </div>
            </div>
          )}

          {/* Swipe Filter Switch Centered Leica Overlay */}
          {filterToast && status === 'ready' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
            >
              <div className="px-4 py-2 bg-[#080809]/75 backdrop-blur-md border poz-hairline-strong flex items-center gap-2.5">
                <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#F3F4F6] font-semibold">
                  {filterToast.name}
                </span>
                <span className="font-mono text-[10px] text-[#858991]">{filterToast.tag}</span>
              </div>
            </div>
          )}

          {/* Pinch-to-Zoom Floating Readout */}
          {zoomHudVisible && status === 'ready' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-20 px-3 py-1 bg-[#080809]/80 backdrop-blur-md border poz-hairline font-mono text-xs tabular-nums text-[#F3F4F6]"
            >
              {totalDesiredZoom.toFixed(1)}x
            </div>
          )}

          {/* Technical HUD Strip (Top of Viewfinder) */}
          {status === 'ready' && (
            <div
              className={`absolute left-2.5 right-2.5 sm:left-3 sm:right-3 z-20 flex items-start justify-between gap-2 pointer-events-none transition-all ${
                isPreviewingPremiumEffect ? 'top-14' : 'top-3'
              }`}
            >
              <div className="flex flex-col gap-1 min-w-0 max-w-full">
                <div className="font-mono text-[10px] tracking-wider text-[#E1E3E7]/85 bg-[#080809]/70 backdrop-blur-sm px-2 py-1 border poz-hairline tabular-nums truncate">
                  {focalMm}mm{pinchZoom > 1.04 ? ` (${totalDesiredZoom.toFixed(1)}x)` : ''} ·{' '}
                  {activeFilter.name.toUpperCase()}
                  {filterId !== 'original' && filterIntensity < 100 ? ` ${filterIntensity}%` : ''} ·{' '}
                  {aspectRatio}
                  {Math.abs(evBias) >= 0.1
                    ? ` · EV ${evBias > 0 ? '+' : ''}${evBias.toFixed(1)}`
                    : ''}
                  {dateStamp ? ' · DATE' : ''}
                </div>
                {activeReference && (
                  <div className="font-mono text-[10px] tracking-wider text-[#C9CDD3]/80 bg-[#080809]/65 backdrop-blur-sm px-2 py-0.5 border poz-hairline tabular-nums truncate">
                    {t.camera.modes[overlayMode]} · {ghostTransform.opacity}%
                    {ghostTransform.locked ? ' · LOCKED' : ''}
                  </div>
                )}
              </div>

              {/* Quick Pose Assistant / Auto / Voice Controls when reference exists */}
              {activeReference && (
                <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto shrink-0">
                  <button
                    type="button"
                    onClick={handleTogglePoseAssistant}
                    aria-label={t.camera.poseAssistant}
                    aria-pressed={poseAssistantOn}
                    className={`h-9 px-2.5 flex items-center gap-1.5 text-[11px] font-medium border transition ${
                      poseAssistantOn
                        ? 'bg-[#E1E3E7] text-[#080809] border-white'
                        : 'bg-[#080809]/70 text-[#C9CDD3] poz-hairline backdrop-blur-sm'
                    }`}
                  >
                    <Scan className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.camera.poseAssistant}</span>
                    {!isPremiumActive && <Lock className="w-2.5 h-2.5 text-[#858991]" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleAutoCapture}
                    title={t.camera.autoCapture}
                    aria-pressed={autoCaptureOn}
                    className={`relative w-9 h-9 flex items-center justify-center border transition ${
                      autoCaptureOn
                        ? 'bg-[#E1E3E7] text-[#080809] border-white'
                        : 'bg-[#080809]/70 text-[#C9CDD3] poz-hairline backdrop-blur-sm'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {!isPremiumActive && (
                      <Lock className="w-2.5 h-2.5 text-[#858991] absolute top-1 right-1" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    title={t.camera.soloVoice}
                    aria-pressed={voiceModeOn}
                    className={`relative w-9 h-9 flex items-center justify-center border transition ${
                      voiceModeOn
                        ? 'bg-[#E1E3E7] text-[#080809] border-white'
                        : 'bg-[#080809]/70 text-[#C9CDD3] poz-hairline backdrop-blur-sm'
                    }`}
                  >
                    {voiceModeOn ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <MicOff className="w-3.5 h-3.5" />
                    )}
                    {!isPremiumActive && (
                      <Lock className="w-2.5 h-2.5 text-[#858991] absolute top-1 right-1" />
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Smart Pose Assistant Readout & Guidance */}
          {status === 'ready' && activeReference && poseAssistantOn && (
            <div className="absolute bottom-4 left-3 right-3 z-20 pointer-events-none flex flex-col items-center gap-2">
              {autoMatchedBanner && (
                <div className="px-3.5 py-1.5 bg-[#F3F4F6] text-[#080809] text-xs font-semibold tracking-wide">
                  {t.camera.autoCaptureReady}
                </div>
              )}

              <div className="w-full max-w-sm bg-[#080809]/80 backdrop-blur-md border poz-hairline-strong px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#858991]">
                    <span>{t.camera.poseMatch}</span>
                    {poseMatch && poseMatch.confidence >= 0.42 && (
                      <span className="tabular-nums text-[#C9CDD3]">
                        · {t.camera.bodyMatch} {poseMatch.poseScore}% · {t.camera.frameMatch}{' '}
                        {poseMatch.framingScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#F3F4F6] mt-1" role="status">
                    {analyzingRef
                      ? t.camera.analyzingRef
                      : poseNotice ?? (poseMatch
                        ? t.camera.guidance[poseMatch.guidanceKey]
                        : t.camera.modelLoading)}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-xl font-semibold tabular-nums poz-metal-text">
                    {poseMatch && poseMatch.confidence >= 0.42 ? `${poseMatch.overallScore}%` : '--'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Leica-Style Focal Length Selector Strip (24 / 28 / 35 / 50 / 85mm) */}
          {status === 'ready' && !poseAssistantOn && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-16px)] flex items-center gap-0.5 sm:gap-1 bg-[#080809]/78 backdrop-blur-md border poz-hairline p-1 overflow-x-auto no-scrollbar">
              {FOCAL_LENGTH_OPTIONS.map((mm) => {
                const selected = focalMm === mm;
                return (
                  <button
                    key={mm}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      applyFocalLength(mm);
                      triggerHaptic(8, settings.haptics);
                    }}
                    className={`h-7 px-1.5 sm:px-2 font-mono text-[10px] tabular-nums shrink-0 transition ${
                      selected
                        ? 'bg-[#E1E3E7] text-[#080809] font-semibold'
                        : 'text-[#C9CDD3] hover:text-white'
                    }`}
                  >
                    {mm}mm
                  </button>
                );
              })}
            </div>
          )}

          {/* Analyzing / Auto-Preset Toast inside viewfinder */}
          {(cameraBanner || (!poseAssistantOn && (analyzingRef || modelNotice))) && (
            <div className="absolute bottom-14 left-4 right-4 z-20 flex justify-center pointer-events-none">
              <div className="px-3.5 py-2 bg-[#080809]/88 backdrop-blur-md border poz-hairline-strong text-xs text-[#E1E3E7] text-center">
                {cameraBanner || (analyzingRef ? t.camera.analyzingRef : modelNotice)}
              </div>
            </div>
          )}

          {/* Countdown Overlay */}
          {countdown !== null && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080809]/40 pointer-events-none">
              <span className="font-mono text-7xl font-semibold tabular-nums text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
                {countdown}
              </span>
            </div>
          )}

          {/* Mechanical Shutter Blink */}
          {shutterFlash && (
            <div className="absolute inset-0 z-30 bg-[#080809] pointer-events-none transition-opacity duration-100" />
          )}

          {/* Front-Camera Retina-Style Soft Screen Flash Pulse */}
          {screenFlashPulse && (
            <div className="fixed inset-0 z-50 bg-[#F8FAFC] pointer-events-none" />
          )}

          {/* Camera Permission / Unavailable States */}
          {status !== 'ready' && (
            <div className="absolute inset-0 z-30 bg-[#080809] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-14 h-14 rounded-full border poz-hairline-strong bg-[#101012] flex items-center justify-center mb-5">
                <Camera className="w-6 h-6 text-[#C9CDD3]" />
              </div>

              {status === 'initializing' ? (
                <p className="text-sm text-[#C9CDD3] font-mono tracking-wide">
                  {t.camera.initializing}
                </p>
              ) : (
                <>
                  <h2 className="text-lg font-semibold text-[#F3F4F6] max-w-xs">
                    {status === 'unavailable' ? t.camera.noCameraFound : t.camera.permissionTitle}
                  </h2>
                  <p className="text-xs text-[#858991] mt-2.5 max-w-xs leading-relaxed">
                    {t.camera.permissionDenied}
                  </p>
                  <p className="text-[11px] text-[#858991]/80 mt-2 max-w-xs leading-relaxed">
                    {t.camera.permissionHttpsHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => void retry()}
                    className="mt-6 h-11 px-6 bg-[#E1E3E7] text-[#080809] text-xs font-semibold tracking-wide active:scale-[0.98] transition"
                  >
                    {t.camera.requestPermission}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Inline Guard Modal when Attempting to Capture with a Locked Premium Effect */}
        {premiumCapturePrompt && (
          <div
            className="absolute inset-0 z-40 bg-[#080809]/85 backdrop-blur-md flex items-center justify-center p-5"
            onClick={() => setPremiumCapturePrompt(false)}
          >
            <div
              className="w-full max-w-xs bg-[#101012] border poz-hairline-strong p-5 space-y-4 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-11 h-11 mx-auto border poz-hairline-strong bg-[#080809] flex items-center justify-center">
                <Lock className="w-5 h-5 text-[#E1E3E7]" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#F3F4F6]">
                  {t.premium.cameraBlockTitle}
                </h3>
                <p className="text-xs text-[#858991] mt-1.5 leading-relaxed">
                  {t.premium.cameraBlockBody}
                </p>
              </div>
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPremiumCapturePrompt(false);
                    onRequirePremium('advanced_filters');
                  }}
                  className="w-full h-11 bg-[#E1E3E7] text-[#080809] text-xs font-semibold"
                >
                  {t.premium.upgradeToSave}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPremiumCapturePrompt(false);
                    setFilterId('original');
                    setDateStamp(false);
                    void executeCapture(true);
                  }}
                  className="w-full h-10 border poz-hairline text-xs text-[#E1E3E7] hover:border-[#858991]"
                >
                  {t.premium.shootWithoutEffect} ({focalMm}mm)
                </button>
              </div>
            </div>
          </div>
        )}
      </ProtectedMediaGuard>

      {/* CONTEXTUAL DRAWERS ABOVE BOTTOM DOCK */}
      <div className="relative z-30 bg-[#080809]/95 backdrop-blur-lg border-t poz-hairline">
        <div className="max-w-2xl mx-auto w-full">
          {/* Opacity & Quick Transform Strip when Reference is active and no large drawer open */}
          {activeReference && activeDrawer === 'none' && (
            <div className="px-4 pt-2.5 pb-1.5 flex items-center gap-3 border-b poz-hairline">
              <button
                type="button"
                onClick={() =>
                  setGhostTransform((prev) => ({ ...prev, hidden: !prev.hidden }))
                }
                aria-label={ghostTransform.hidden ? t.camera.show : t.camera.hide}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#C9CDD3] hover:text-white"
              >
                {ghostTransform.hidden ? (
                  <EyeOff className="w-4 h-4 text-[#858991]" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>

              <div className="flex-1 flex items-center gap-3">
                <span className="font-mono text-[10px] tracking-wider text-[#858991] uppercase shrink-0">
                  {t.camera.opacity}
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={ghostTransform.opacity}
                  onChange={(e) =>
                    setGhostTransform((prev) => ({
                      ...prev,
                      opacity: Number(e.target.value),
                      hidden: false,
                    }))
                  }
                  className="poz-slider flex-1"
                  aria-label={t.camera.opacity}
                />
                <span className="font-mono text-[11px] tabular-nums text-[#E1E3E7] w-9 text-right shrink-0">
                  {ghostTransform.opacity}%
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setGhostTransform((prev) => ({ ...prev, locked: !prev.locked }))
                }
                aria-label={ghostTransform.locked ? t.camera.unlock : t.camera.lock}
                className={`min-w-[36px] min-h-[36px] flex items-center justify-center transition ${
                  ghostTransform.locked ? 'text-white' : 'text-[#858991] hover:text-[#C9CDD3]'
                }`}
              >
                {ghostTransform.locked ? (
                  <Lock className="w-4 h-4" />
                ) : (
                  <Unlock className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveDrawer('transform')}
                aria-label={t.camera.transformHint}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#C9CDD3] hover:text-white"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* LIVE EFFECTS CAROUSEL IN NORMAL CAMERA MODE (opened via center camera button) */}
          {!activeReference && activeDrawer === 'none' && showQuickEffects && (
            <div className="px-3 pt-2.5 pb-2 border-b poz-hairline space-y-2">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#858991] shrink-0">
                    {t.camera.filters}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-[#F3F4F6] truncate">
                    {activeFilter.name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {Math.abs(evBias) >= 0.1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setEvBias(0);
                        if (capabilities.exposure) void applyExposure(0);
                      }}
                      className="font-mono text-[10px] px-1.5 py-0.5 border poz-hairline text-[#C9CDD3] hover:text-white tabular-nums"
                    >
                      EV {evBias > 0 ? '+' : ''}
                      {evBias.toFixed(1)}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDateStamp((d) => !d);
                      triggerHaptic(8, settings.haptics);
                    }}
                    className={`font-mono text-[10px] px-2 py-0.5 border transition shrink-0 ${
                      dateStamp
                        ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                        : 'text-[#858991] poz-hairline hover:text-[#E1E3E7]'
                    }`}
                  >
                    DATE
                  </button>
                </div>
              </div>

              {/* Live Filter Intensity Control when an effect is active */}
              {filterId !== 'original' && (
                <div className="flex items-center gap-2.5 px-1">
                  <span className="font-mono text-[9px] tracking-wider uppercase text-[#858991] shrink-0">
                    {sysCopy.cameraPro.intensity}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={filterIntensity}
                    onChange={(e) => setFilterIntensity(Number(e.target.value))}
                    className="poz-slider flex-1"
                    aria-label={sysCopy.cameraPro.intensity}
                  />
                  <span className="font-mono text-[10px] tabular-nums text-[#E1E3E7] w-8 text-right shrink-0">
                    {filterIntensity}%
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-0.5 px-0.5">
                {ANALOG_FILTERS.map((f) => {
                  const selected = f.id === filterId;
                  const locked = isFilterPremium(f.id) && !isPremiumActive;
                  const previewSrc =
                    liveThumbUrl || '/src/assets/images/pose_street_portrait_1796518671623.jpg';
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={(e) => {
                        setFilterId(f.id);
                        if (f.id !== filterId) setFilterIntensity(100);
                        triggerHaptic(8, settings.haptics);
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          inline: 'center',
                          block: 'nearest',
                        });
                      }}
                      className="shrink-0 flex flex-col items-center gap-1 group active:scale-95 transition-transform"
                    >
                      <div
                        className={`relative w-12 h-12 rounded-full overflow-hidden p-[2px] transition-all duration-150 ${
                          selected
                            ? 'poz-metal-ring scale-[1.06] shadow-[0_0_12px_rgba(225,227,231,0.3)]'
                            : 'bg-white/15 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="relative w-full h-full rounded-full overflow-hidden bg-[#101012]">
                          <img
                            src={previewSrc}
                            alt={f.name}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            className="w-full h-full object-cover object-top"
                            style={{ filter: f.cssFilter }}
                          />
                          {f.overlayColor && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0"
                              style={{ backgroundColor: f.overlayColor }}
                            />
                          )}
                          {locked && (
                            <span className="absolute inset-0 bg-[#080809]/50 flex items-center justify-center">
                              <Lock className="w-3 h-3 text-[#E1E3E7]" />
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] leading-tight whitespace-nowrap max-w-[58px] truncate ${
                          selected ? 'text-white font-semibold' : 'text-[#858991]'
                        }`}
                      >
                        {f.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* DRAWER: ANALOG FILMSTRIP FILTERS */}
          {activeDrawer === 'filters' && (
            <div className="px-3 py-3 border-b poz-hairline space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="font-mono text-[11px] tracking-wider uppercase text-[#C9CDD3]">
                  {t.camera.filters} · {activeFilter.name}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setDateStamp((d) => !d)}
                    className={`font-mono text-[10px] px-2 py-1 border transition ${
                      dateStamp
                        ? 'bg-[#E1E3E7] text-[#080809] border-white'
                        : 'text-[#858991] poz-hairline'
                    }`}
                  >
                    DATE
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDrawer('none')}
                    className="text-[#858991] hover:text-white p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {filterId !== 'original' && (
                <div className="flex items-center gap-2.5 px-1">
                  <span className="font-mono text-[9px] tracking-wider uppercase text-[#858991] shrink-0">
                    {sysCopy.cameraPro.intensity}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={filterIntensity}
                    onChange={(e) => setFilterIntensity(Number(e.target.value))}
                    className="poz-slider flex-1"
                    aria-label={sysCopy.cameraPro.intensity}
                  />
                  <span className="font-mono text-[10px] tabular-nums text-[#E1E3E7] w-8 text-right shrink-0">
                    {filterIntensity}%
                  </span>
                </div>
              )}
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {ANALOG_FILTERS.map((f) => {
                  const selected = f.id === filterId;
                  const locked = isFilterPremium(f.id) && !isPremiumActive;
                  const previewImg =
                    liveThumbUrl ||
                    activeReference?.dataUrl ||
                    '/src/assets/images/pose_street_portrait_1796518671623.jpg';
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFilterId(f.id);
                        triggerHaptic(8, settings.haptics);
                      }}
                      className="shrink-0 flex flex-col items-center gap-1.5 group"
                    >
                      <div
                        className={`relative w-14 h-16 overflow-hidden border transition ${
                          selected ? 'border-white scale-[1.03]' : 'poz-hairline opacity-75'
                        }`}
                      >
                        <img
                          src={previewImg}
                          alt={f.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          style={{ filter: f.cssFilter }}
                        />
                        {locked && (
                          <span className="absolute top-1 right-1 w-4 h-4 bg-[#080809]/85 flex items-center justify-center">
                            <Lock className="w-2.5 h-2.5 text-[#E1E3E7]" />
                          </span>
                        )}
                        <span className="absolute bottom-0.5 right-0.5 font-mono text-[8px] px-1 bg-[#080809]/80 text-[#E1E3E7]">
                          {f.tag}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] whitespace-nowrap ${
                          selected ? 'text-white font-semibold' : 'text-[#858991]'
                        }`}
                      >
                        {f.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* DRAWER: 4 REFERENCE GUIDE MODES */}
          {activeDrawer === 'modes' && (
            <div className="px-4 py-3 border-b poz-hairline">
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-mono text-[11px] tracking-wider uppercase text-[#C9CDD3]">
                  {t.camera.overlayModes}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveDrawer('none')}
                  className="text-[#858991] hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['ghost', 'silhouette', 'outline', 'skeleton'] as OverlayMode[]).map((m) => {
                  const selected = overlayMode === m;
                  const locked = isOverlayModePremium(m) && !isPremiumActive;
                  const featureMap: Record<Exclude<OverlayMode, 'ghost'>, PremiumFeatureKey> = {
                    silhouette: 'silhouette_mode',
                    outline: 'outline_mode',
                    skeleton: 'skeleton_mode',
                  };
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        if (locked && m !== 'ghost') {
                          onRequirePremium(featureMap[m]);
                          return;
                        }
                        setOverlayMode(m);
                        triggerHaptic(10, settings.haptics);
                      }}
                      className={`p-2.5 text-left border transition ${
                        selected
                          ? 'bg-[#E1E3E7] text-[#080809] border-white'
                          : 'bg-[#101012] text-[#E1E3E7] poz-hairline hover:border-[#858991]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold">{t.camera.modes[m]}</span>
                        {locked && <Lock className="w-3 h-3 text-[#858991] shrink-0" />}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 leading-snug ${
                          selected ? 'text-[#292B30]' : 'text-[#858991]'
                        }`}
                      >
                        {t.camera.modeDesc[m]}
                      </div>
                    </button>
                  );
                })}
              </div>
              {autoCaptureOn && (
                <div className="mt-3 pt-2.5 border-t poz-hairline flex items-center gap-3">
                  <span className="font-mono text-[10px] text-[#858991] uppercase shrink-0">
                    {t.camera.autoThreshold}
                  </span>
                  <input
                    type="range"
                    min={75}
                    max={98}
                    value={autoThreshold}
                    onChange={(e) => setAutoThreshold(Number(e.target.value))}
                    className="poz-slider flex-1"
                  />
                  <span className="font-mono text-[11px] tabular-nums text-[#E1E3E7] w-9 text-right">
                    {autoThreshold}%
                  </span>
                </div>
              )}
            </div>
          )}

          {/* DRAWER: GHOST TRANSFORM CONTROLS */}
          {activeDrawer === 'transform' && activeReference && (
            <div className="px-4 py-3 border-b poz-hairline">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] text-[#858991]">{t.camera.transformHint}</span>
                <button
                  type="button"
                  onClick={() => setActiveDrawer('none')}
                  className="text-[#858991] hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setGhostTransform((p) => ({
                      ...p,
                      scale: Math.max(0.35, +(p.scale - 0.1).toFixed(2)),
                    }))
                  }
                  className="h-11 bg-[#101012] border poz-hairline flex items-center justify-center text-[#E1E3E7] active:scale-95"
                  aria-label="Zoom out reference"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGhostTransform((p) => ({
                      ...p,
                      scale: Math.min(3.2, +(p.scale + 0.1).toFixed(2)),
                    }))
                  }
                  className="h-11 bg-[#101012] border poz-hairline flex items-center justify-center text-[#E1E3E7] active:scale-95"
                  aria-label="Zoom in reference"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGhostTransform((p) => ({ ...p, rotation: p.rotation - 5 }))
                  }
                  className="h-11 bg-[#101012] border poz-hairline flex items-center justify-center text-[#E1E3E7] active:scale-95"
                  aria-label="Rotate left"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGhostTransform((p) => ({ ...p, rotation: p.rotation + 5 }))
                  }
                  className="h-11 bg-[#101012] border poz-hairline flex items-center justify-center text-[#E1E3E7] active:scale-95"
                  aria-label="Rotate right"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGhostTransform((p) => ({ ...p, flipX: !p.flipX }))
                  }
                  className={`h-11 border flex items-center justify-center active:scale-95 ${
                    ghostTransform.flipX
                      ? 'bg-[#E1E3E7] text-[#080809] border-white'
                      : 'bg-[#101012] text-[#E1E3E7] poz-hairline'
                  }`}
                  aria-label={t.camera.mirror}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGhostTransform({
                      ...DEFAULT_GHOST_TRANSFORM,
                      opacity: settings.defaultGhostOpacity,
                    })
                  }
                  className="h-11 bg-[#101012] border poz-hairline flex items-center justify-center text-[#C9CDD3] text-[10px] font-mono active:scale-95"
                  title={t.camera.resetTransform}
                >
                  RST
                </button>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px]">
                <span className="text-[#858991]">{t.camera.cleanCaptureNote}</span>
                <button
                  type="button"
                  onClick={() => {
                    onSetReference(null);
                    setActiveDrawer('none');
                  }}
                  className="inline-flex items-center gap-1 text-[#C9CDD3] hover:text-white shrink-0 ml-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.camera.removeReference}</span>
                </button>
              </div>
            </div>
          )}

          {/* DRAWER: EXPOSURE, HARDWARE ZOOM & HORIZON */}
          {activeDrawer === 'exposure' && (
            <div className="px-4 py-3 border-b poz-hairline space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#C9CDD3]">
                  {t.camera.exposure} · {t.camera.zoom}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveDrawer('none')}
                  className="text-[#858991] hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-[#858991] w-16 uppercase">
                  {t.camera.exposure}
                </span>
                <input
                  type="range"
                  min={capabilities.exposure ? capabilities.exposure.min : -2}
                  max={capabilities.exposure ? capabilities.exposure.max : 2}
                  step={capabilities.exposure ? capabilities.exposure.step : 0.1}
                  value={capabilities.exposure ? exposureValue : evBias}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setEvBias(v);
                    if (capabilities.exposure) {
                      void applyExposure(v);
                    }
                  }}
                  className="poz-slider flex-1"
                />
                <span className="font-mono text-[11px] tabular-nums text-[#E1E3E7] w-12 text-right">
                  {(capabilities.exposure ? exposureValue : evBias) >= 0
                    ? `+${(capabilities.exposure ? exposureValue : evBias).toFixed(1)}`
                    : (capabilities.exposure ? exposureValue : evBias).toFixed(1)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-[#858991] w-16 uppercase">
                  {t.camera.zoom}
                </span>
                {capabilities.zoom ? (
                  <>
                    <input
                      type="range"
                      min={capabilities.zoom.min}
                      max={capabilities.zoom.max}
                      step={capabilities.zoom.step}
                      value={zoomValue}
                      onChange={(e) => void applyZoom(Number(e.target.value))}
                      className="poz-slider flex-1"
                    />
                    <span className="font-mono text-[11px] tabular-nums text-[#E1E3E7] w-12 text-right">
                      {zoomValue.toFixed(1)}x
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] text-[#858991]">{t.common.unsupported}</span>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-[10px] text-[#858991] uppercase">
                  {t.camera.horizon}
                </span>
                <button
                  type="button"
                  onClick={() => setHorizonEnabled((h) => !h)}
                  className={`px-3 py-1 text-[11px] font-mono border ${
                    horizonEnabled
                      ? 'bg-[#E1E3E7] text-[#080809] border-white'
                      : 'text-[#858991] poz-hairline'
                  }`}
                >
                  {horizonEnabled ? t.common.on : t.common.off}
                </button>
              </div>
            </div>
          )}

          {/* DRAWER: REFERENCE PICKER */}
          {activeDrawer === 'reference' && (
            <div className="px-4 py-3 border-b poz-hairline">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#C9CDD3]">
                  {t.camera.selectReference}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveDrawer('none')}
                  className="text-[#858991] hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-w-0 h-11 px-3 bg-[#E1E3E7] text-[#080809] text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <ImagePlus className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.camera.fromGallery}</span>
                </button>
                {activeReference && (
                  <button
                    type="button"
                    onClick={() => {
                      onSetReference(null);
                      setActiveDrawer('none');
                    }}
                    className="h-11 px-3 border poz-hairline text-xs text-[#C9CDD3] hover:text-white shrink-0 max-w-[44%] truncate"
                  >
                    {t.camera.removeReference}
                  </button>
                )}
              </div>

              {savedReferences.length > 0 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {savedReferences.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSetReference({
                          dataUrl: item.dataUrl,
                          name: item.name,
                          preset: item.preset,
                        });
                        setActiveDrawer('none');
                      }}
                      className={`shrink-0 w-14 h-18 overflow-hidden border transition ${
                        activeReference?.dataUrl === item.dataUrl
                          ? 'border-white'
                          : 'poz-hairline opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={item.dataUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MAIN SHUTTER & CAMERA CONTROLS ROW */}
          <div className="px-3 sm:px-4 py-3 sm:py-4 pb-safe flex items-center justify-between gap-2">
            {/* Reference Thumbnail / Picker */}
            <button
              type="button"
              onClick={() =>
                setActiveDrawer((d) => (d === 'reference' ? 'none' : 'reference'))
              }
              className="relative w-12 h-12 overflow-hidden border poz-hairline-strong bg-[#101012] flex items-center justify-center active:scale-95 transition shrink-0"
              aria-label={t.camera.selectReference}
            >
              {activeReference ? (
                <img
                  src={activeReference.dataUrl}
                  alt={activeReference.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImagePlus className="w-5 h-5 text-[#C9CDD3]" />
              )}
            </button>

            {/* Guide Modes Trigger */}
            <button
              type="button"
              onClick={() => setActiveDrawer((d) => (d === 'modes' ? 'none' : 'modes'))}
              className={`min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-full transition ${
                activeDrawer === 'modes' ? 'text-white' : 'text-[#858991] hover:text-[#E1E3E7]'
              }`}
              aria-label={t.camera.overlayModes}
            >
              <Layers className="w-5 h-5" />
              <span className="font-mono text-[9px] uppercase tracking-wider">
                {overlayMode.slice(0, 4)}
              </span>
            </button>

            {/* ICONIC METALLIC SILVER SHUTTER BUTTON */}
            <button
              type="button"
              disabled={status !== 'ready' || isCapturing}
              onClick={() => {
                if (countdown !== null) {
                  if (countdownTimerRef.current) {
                    window.clearInterval(countdownTimerRef.current);
                    countdownTimerRef.current = null;
                  }
                  setCountdown(null);
                  return;
                }
                startCountdownAndCapture(timerSec);
              }}
              aria-label="Shutter"
              className="relative w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] rounded-full p-[3px] poz-metal-ring shadow-[0_8px_28px_rgba(0,0,0,0.75)] active:scale-[0.93] disabled:opacity-45 transition-transform duration-150 shrink-0"
            >
              <span className="w-full h-full rounded-full bg-[#080809] p-[4px] flex items-center justify-center">
                <span className="w-full h-full rounded-full poz-metal-bg shadow-inner flex items-center justify-center">
                  <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#080809]/25 bg-gradient-to-br from-white/55 via-transparent to-[#292B30]/35" />
                </span>
              </span>
            </button>

            {/* Analog Filmstrip Filters Trigger */}
            <button
              type="button"
              onClick={() => {
                if (!activeReference) {
                  if (activeDrawer !== 'none') {
                    setActiveDrawer('none');
                    setShowQuickEffects(true);
                  } else {
                    setShowQuickEffects((v) => !v);
                  }
                } else {
                  setActiveDrawer((d) => (d === 'filters' ? 'none' : 'filters'));
                }
              }}
              className={`min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-full transition ${
                (!activeReference && activeDrawer === 'none' && showQuickEffects) ||
                activeDrawer === 'filters' ||
                filterId !== 'original'
                  ? 'text-white'
                  : 'text-[#858991] hover:text-[#E1E3E7]'
              }`}
              aria-label={t.camera.filters}
            >
              <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center font-mono text-[9px]">
                F
              </span>
              <span className="font-mono text-[9px] uppercase tracking-wider">
                {activeFilter.tag}
              </span>
            </button>

            {/* Flip Front / Back Camera */}
            <button
              type="button"
              onClick={() => {
                setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'));
                triggerHaptic(10, settings.haptics);
              }}
              className="w-12 h-12 rounded-full border poz-hairline bg-[#101012] flex items-center justify-center text-[#E1E3E7] hover:border-[#858991] active:scale-95 transition shrink-0"
              aria-label={t.camera.flip}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
