import { CameraQuality } from '../types';
import { getQualityResolution } from '../services/platformService';

export type CameraPermissionState = 'granted' | 'prompt' | 'denied' | 'unknown';

interface CachedCameraSession {
  stream: MediaStream;
  facingMode: 'user' | 'environment';
  quality: CameraQuality;
}

const STORAGE_PERM_KEY = 'poz_camera_permission_granted_v1';
const STORAGE_DEVICE_PREFIX = 'poz_camera_device_id_';
const IDLE_RELEASE_MS = 90_000;

let cachedSession: CachedCameraSession | null = null;
let inFlightPromise: Promise<MediaStream> | null = null;
let inFlightKey = '';
let idleReleaseTimer: number | null = null;
let lifecycleListenersBound = false;

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore private mode storage failures
  }
}

function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

function clearIdleTimer(): void {
  if (idleReleaseTimer !== null) {
    window.clearTimeout(idleReleaseTimer);
    idleReleaseTimer = null;
  }
}

function isStreamLive(stream: MediaStream | null): boolean {
  if (!stream) return false;
  const tracks = stream.getVideoTracks();
  return tracks.length > 0 && tracks.some((t) => t.readyState === 'live');
}

function bindGlobalLifecycle(): void {
  if (lifecycleListenersBound || typeof window === 'undefined') return;
  lifecycleListenersBound = true;

  // Release camera tracks cleanly when the user leaves/closes the browser page
  window.addEventListener('pagehide', () => {
    releaseCameraSession();
  });

  // When app goes to background, pause tracks immediately and release after idle grace period
  document.addEventListener('visibilitychange', () => {
    if (!cachedSession) return;
    if (document.visibilityState === 'hidden') {
      cachedSession.stream.getVideoTracks().forEach((t) => {
        t.enabled = false;
      });
      clearIdleTimer();
      idleReleaseTimer = window.setTimeout(() => {
        if (document.visibilityState === 'hidden') {
          releaseCameraSession();
        }
      }, 45_000);
    }
  });
}

/**
 * Checks whether camera permission has already been granted without triggering a browser prompt.
 */
export async function queryCameraPermission(): Promise<CameraPermissionState> {
  if (typeof navigator === 'undefined') return 'unknown';

  // 1. Standard Permissions API (Chrome, Android WebView, Edge, modern Safari/Firefox)
  if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
    try {
      const status = await navigator.permissions.query({
        name: 'camera' as PermissionName,
      });
      if (status.state === 'granted') {
        writeStorage(STORAGE_PERM_KEY, '1');
        return 'granted';
      }
      if (status.state === 'denied') {
        removeStorage(STORAGE_PERM_KEY);
        return 'denied';
      }
      if (status.state === 'prompt') {
        return 'prompt';
      }
    } catch {
      // Safari/WebKit may not support 'camera' in Permissions API; fall through
    }
  }

  // 2. Active warm stream check
  if (cachedSession && isStreamLive(cachedSession.stream)) {
    writeStorage(STORAGE_PERM_KEY, '1');
    return 'granted';
  }

  // 3. Device labels are only exposed after permission has been granted
  if (navigator.mediaDevices?.enumerateDevices) {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasLabeledCamera = devices.some(
        (d) => d.kind === 'videoinput' && Boolean(d.label && d.label.trim().length > 0)
      );
      if (hasLabeledCamera) {
        writeStorage(STORAGE_PERM_KEY, '1');
        return 'granted';
      }
    } catch {
      // Ignore
    }
  }

  return readStorage(STORAGE_PERM_KEY) === '1' ? 'granted' : 'unknown';
}

export function hasPreviouslyGrantedCamera(): boolean {
  return readStorage(STORAGE_PERM_KEY) === '1';
}

/**
 * Acquires or instantaneously resumes the persistent live camera stream.
 * - Reuses the already-warm stream across tab switches & photo editing (zero re-prompt, <16ms resume).
 * - Deduplicates concurrent calls (React StrictMode safe).
 * - Remembers the last granted deviceId per facingMode so returning sessions bind directly without friction.
 */
export async function acquireCameraStream(options: {
  facingMode: 'user' | 'environment';
  quality: CameraQuality;
}): Promise<MediaStream> {
  bindGlobalLifecycle();
  clearIdleTimer();

  const { facingMode, quality } = options;

  // Fast path: reuse warm stream for the exact facingMode & quality with ZERO getUserMedia calls
  if (
    cachedSession &&
    cachedSession.facingMode === facingMode &&
    cachedSession.quality === quality &&
    isStreamLive(cachedSession.stream)
  ) {
    cachedSession.stream.getVideoTracks().forEach((track) => {
      track.enabled = true;
    });
    return cachedSession.stream;
  }

  const requestKey = `${facingMode}:${quality}`;
  if (inFlightPromise && inFlightKey === requestKey) {
    return inFlightPromise;
  }

  // Release previous lens/quality stream before opening the new lens
  if (cachedSession) {
    releaseCameraSession();
  }

  const { width, height } = getQualityResolution(quality);

  const runRequest = async (): Promise<MediaStream> => {
    const savedDeviceId = readStorage(`${STORAGE_DEVICE_PREFIX}${facingMode}`);
    let validDeviceId: string | undefined;

    if (savedDeviceId && navigator.mediaDevices?.enumerateDevices) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (devices.some((d) => d.kind === 'videoinput' && d.deviceId === savedDeviceId)) {
          validDeviceId = savedDeviceId;
        }
      } catch {
        // Ignore enumeration error
      }
    }

    const baseVideo: MediaTrackConstraints = {
      facingMode: { ideal: facingMode },
      width: { ideal: width },
      height: { ideal: height },
      frameRate: { ideal: 30, min: 24 },
      ...(validDeviceId ? { deviceId: { ideal: validDeviceId } } : {}),
    };

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: baseVideo,
      });
    } catch (err) {
      // If saved deviceId became stale, retry once cleanly with facingMode only
      if (validDeviceId) {
        removeStorage(`${STORAGE_DEVICE_PREFIX}${facingMode}`);
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: width },
            height: { ideal: height },
            frameRate: { ideal: 30, min: 24 },
          },
        });
      } else {
        throw err;
      }
    }

    // Persist granted permission + chosen deviceId so future launches never ask unnecessarily
    writeStorage(STORAGE_PERM_KEY, '1');
    const track = stream.getVideoTracks()[0];
    const settings = track?.getSettings?.();
    if (settings?.deviceId) {
      writeStorage(`${STORAGE_DEVICE_PREFIX}${facingMode}`, settings.deviceId);
    }

    // Clean up cache if OS revokes or ends the track
    if (track) {
      track.addEventListener('ended', () => {
        if (cachedSession?.stream === stream) {
          cachedSession = null;
        }
      });
    }

    cachedSession = { stream, facingMode, quality };
    return stream;
  };

  inFlightKey = requestKey;
  inFlightPromise = runRequest().finally(() => {
    if (inFlightKey === requestKey) {
      inFlightPromise = null;
      inFlightKey = '';
    }
  });

  return inFlightPromise;
}

/**
 * Suspends the live stream smoothly when switching tabs inside POZ without releasing permission.
 * Automatically releases hardware tracks after 90s of staying outside the Camera view.
 */
export function pauseCameraSession(): void {
  if (!cachedSession) return;
  cachedSession.stream.getVideoTracks().forEach((track) => {
    track.enabled = false;
  });
  clearIdleTimer();
  idleReleaseTimer = window.setTimeout(() => {
    releaseCameraSession();
  }, IDLE_RELEASE_MS);
}

/**
 * Stops all active camera tracks and clears the cached warm session.
 */
export function releaseCameraSession(): void {
  clearIdleTimer();
  if (!cachedSession) return;
  cachedSession.stream.getTracks().forEach((track) => {
    try {
      track.stop();
    } catch {
      // Ignore track stop errors
    }
  });
  cachedSession = null;
}
