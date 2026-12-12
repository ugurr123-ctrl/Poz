import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraCapabilitiesInfo, CameraQuality } from '../types';
import {
  acquireCameraStream,
  CameraPermissionState,
  pauseCameraSession,
  queryCameraPermission,
  releaseCameraSession,
} from './cameraSession';

export type CameraStatus = 'idle' | 'initializing' | 'ready' | 'denied' | 'unavailable';

interface UseCameraOptions {
  active: boolean;
  facingMode: 'user' | 'environment';
  quality: CameraQuality;
}

export function useCamera({ active, facingMode, quality }: UseCameraOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const runIdRef = useRef(0);

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [permissionState, setPermissionState] = useState<CameraPermissionState>('unknown');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [capabilities, setCapabilities] = useState<CameraCapabilitiesInfo>({
    torch: false,
    zoom: null,
    exposure: null,
    focus: false,
  });
  const [torchOn, setTorchOn] = useState(false);
  const [zoomValue, setZoomValue] = useState(1);
  const [exposureValue, setExposureValue] = useState(0);

  const detachVideo = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setTorchOn(false);
  }, []);

  const stopCamera = useCallback(() => {
    detachVideo();
    streamRef.current = null;
    releaseCameraSession();
  }, [detachVideo]);

  const startCamera = useCallback(
    async (forcePrompt = false) => {
      const currentRun = ++runIdRef.current;

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setStatus('unavailable');
        setErrorMessage('MediaDevices API unavailable');
        return;
      }

      // Check existing permission state first without prompting
      const perm = await queryCameraPermission();
      if (currentRun !== runIdRef.current) return;
      setPermissionState(perm);

      // Avoid repeatedly hammering getUserMedia when user explicitly denied permission
      if (perm === 'denied' && !forcePrompt) {
        setStatus('denied');
        return;
      }

      // Only show "initializing" state if we don't already have an attached ready stream
      if (!streamRef.current) {
        setStatus('initializing');
      }
      setErrorMessage('');

      try {
        const stream = await acquireCameraStream({ facingMode, quality });
        if (currentRun !== runIdRef.current) return;

        streamRef.current = stream;
        setPermissionState('granted');

        const track = stream.getVideoTracks()[0];
        if (track && typeof track.getCapabilities === 'function') {
          const caps = track.getCapabilities() as MediaTrackCapabilities & {
            torch?: boolean;
            zoom?: { min: number; max: number; step: number };
            exposureCompensation?: { min: number; max: number; step: number };
            focusMode?: string[];
          };

          setCapabilities({
            torch: Boolean(caps.torch),
            zoom: caps.zoom
              ? {
                  min: caps.zoom.min ?? 1,
                  max: Math.min(8, caps.zoom.max ?? 4),
                  step: caps.zoom.step ?? 0.1,
                }
              : null,
            exposure: caps.exposureCompensation
              ? {
                  min: caps.exposureCompensation.min ?? -2,
                  max: caps.exposureCompensation.max ?? 2,
                  step: caps.exposureCompensation.step ?? 0.25,
                }
              : null,
            focus: Array.isArray(caps.focusMode) && caps.focusMode.length > 0,
          });
          setZoomValue(caps.zoom?.min ?? 1);
          setExposureValue(0);
        } else {
          setCapabilities({ torch: false, zoom: null, exposure: null, focus: false });
        }

        const video = videoRef.current;
        if (video) {
          if (video.srcObject !== stream) {
            video.srcObject = stream;
          }
          await video.play().catch(() => {
            // Autoplay promise may abort if stream swapped mid-flight
          });
        }
        if (currentRun !== runIdRef.current) return;
        setStatus('ready');
      } catch (err) {
        if (currentRun !== runIdRef.current) return;
        streamRef.current = null;
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setStatus('unavailable');
        } else {
          setStatus('denied');
          setPermissionState('denied');
        }
        setErrorMessage(err instanceof Error ? err.message : 'Camera error');
      }
    },
    [facingMode, quality]
  );

  useEffect(() => {
    if (active) {
      void startCamera(false);
    } else {
      // Keep stream warm in standby so switching tabs never re-prompts for permission
      detachVideo();
      pauseCameraSession();
      setStatus('idle');
    }
    return () => {
      runIdRef.current += 1;
      detachVideo();
      pauseCameraSession();
    };
  }, [active, startCamera, detachVideo]);

  const retry = useCallback(() => {
    return startCamera(true);
  }, [startCamera]);

  const toggleTorch = useCallback(async () => {
    if (!capabilities.torch || !streamRef.current) return false;
    const track = streamRef.current.getVideoTracks()[0];
    if (!track) return false;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
      return true;
    } catch {
      return false;
    }
  }, [capabilities.torch, torchOn]);

  const applyZoom = useCallback(
    async (value: number) => {
      setZoomValue(value);
      if (!capabilities.zoom || !streamRef.current) return;
      const track = streamRef.current.getVideoTracks()[0];
      if (!track) return;
      try {
        await track.applyConstraints({
          advanced: [{ zoom: value } as MediaTrackConstraintSet],
        });
      } catch {
        // Ignore unsupported zoom constraint errors
      }
    },
    [capabilities.zoom]
  );

  const applyExposure = useCallback(
    async (value: number) => {
      setExposureValue(value);
      if (!capabilities.exposure || !streamRef.current) return;
      const track = streamRef.current.getVideoTracks()[0];
      if (!track) return;
      try {
        await track.applyConstraints({
          advanced: [{ exposureCompensation: value } as MediaTrackConstraintSet],
        });
      } catch {
        // Ignore unsupported exposure constraint errors
      }
    },
    [capabilities.exposure]
  );

  const triggerFocus = useCallback(
    async (normX: number, normY: number) => {
      if (!capabilities.focus || !streamRef.current) return false;
      const track = streamRef.current.getVideoTracks()[0];
      if (!track) return false;
      try {
        await track.applyConstraints({
          advanced: [
            {
              focusMode: 'single-shot',
              pointsOfInterest: [{ x: normX, y: normY }],
            } as unknown as MediaTrackConstraintSet,
          ],
        });
        return true;
      } catch {
        return false;
      }
    },
    [capabilities.focus]
  );

  return {
    videoRef,
    status,
    permissionState,
    errorMessage,
    capabilities,
    torchOn,
    zoomValue,
    exposureValue,
    retry,
    stopCamera,
    toggleTorch,
    applyZoom,
    applyExposure,
    triggerFocus,
  };
}

/**
 * Tracks live device roll angle for the camera horizon level.
 * Throttled via requestAnimationFrame + 0.4° deadband to preserve silky 60fps UI performance.
 */
export function useHorizonLevel(enabled: boolean) {
  const [angle, setAngle] = useState<number | null>(null);
  const lastAngleRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setAngle(null);
      lastAngleRef.current = null;
      return;
    }

    const flush = () => {
      rafRef.current = null;
      const next = pendingRef.current;
      if (next === null) return;
      const prev = lastAngleRef.current;
      if (prev === null || Math.abs(next - prev) >= 0.4) {
        lastAngleRef.current = next;
        setAngle(next);
      }
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma === 'number') {
        const clamped = Math.max(-45, Math.min(45, e.gamma));
        pendingRef.current = Math.round(clamped * 10) / 10;
        if (rafRef.current === null) {
          rafRef.current = window.requestAnimationFrame(flush);
        }
      }
    };

    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enabled]);

  return angle;
}
