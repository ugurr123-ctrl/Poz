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

let cachedSession: CachedCameraSession | null = null;
let inFlight: { key: string; promise: Promise<MediaStream>; signal?: AbortSignal } | null = null;
let generation = 0;
let suspended = false;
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

function stopStream(stream: MediaStream): void {
  stream.getTracks().forEach((track) => {
    try { track.stop(); } catch { /* Hardware already unavailable */ }
  });
}

function requestAborted(): DOMException {
  return new DOMException('Camera request no longer active', 'AbortError');
}

function isStreamLive(stream: MediaStream | null): boolean {
  if (!stream) return false;
  const tracks = stream.getVideoTracks();
  return tracks.length > 0 && tracks.some((t) => t.readyState === 'live');
}

function bindGlobalLifecycle(): void {
  if (lifecycleListenersBound || typeof window === 'undefined') return;
  lifecycleListenersBound = true;

  window.addEventListener('pagehide', () => {
    suspended = true;
    releaseCameraSession();
  });
  window.addEventListener('pageshow', () => {
    suspended = false;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') releaseCameraSession();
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

  // 2. Current hardware stream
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

/** Only a current, foreground camera request may keep a hardware stream active. */
export async function acquireCameraStream(options: {
  facingMode: 'user' | 'environment';
  quality: CameraQuality;
  signal?: AbortSignal;
}): Promise<MediaStream> {
  bindGlobalLifecycle();
  const { facingMode, quality, signal } = options;
  if (suspended || document.visibilityState === 'hidden' || signal?.aborted) throw requestAborted();

  if (cachedSession?.facingMode === facingMode && cachedSession.quality === quality &&
      isStreamLive(cachedSession.stream) && !signal) {
    return cachedSession.stream;
  }

  const key = `${facingMode}:${quality}`;
  if (inFlight?.key === key && inFlight.signal === signal) return inFlight.promise;

  releaseCameraSession();
  const requestGeneration = generation;
  const assertCurrent = () => {
    if (generation !== requestGeneration || suspended ||
        document.visibilityState === 'hidden' || signal?.aborted) throw requestAborted();
  };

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
      frameRate: { ideal: 30 },
      ...(validDeviceId ? { deviceId: { ideal: validDeviceId } } : {}),
    };

    assertCurrent();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: baseVideo,
      });
    } catch (err) {
      // If saved deviceId became stale, retry once cleanly with facingMode only
      assertCurrent();
      if (validDeviceId && err instanceof Error &&
          ['NotFoundError', 'OverconstrainedError'].includes(err.name)) {
        removeStorage(`${STORAGE_DEVICE_PREFIX}${facingMode}`);
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: width },
            height: { ideal: height },
            frameRate: { ideal: 30 },
          },
        });
      } else {
        throw err;
      }
    }

    try {
      assertCurrent();
      if (!isStreamLive(stream)) throw new DOMException('No active camera track', 'NotReadableError');
    } catch (error) {
      stopStream(stream);
      throw error;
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
          releaseCameraSession();
        }
      });
    }

    cachedSession = { stream, facingMode, quality };
    return stream;
  };

  const promise = runRequest().finally(() => {
    if (generation === requestGeneration) inFlight = null;
  });
  inFlight = { key, promise, signal };
  return promise;
}

/** Stop active hardware and invalidate unfinished requests, even when no stream exists yet. */
export function releaseCameraSession(): void {
  generation += 1;
  inFlight = null;
  const current = cachedSession;
  cachedSession = null;
  if (current) stopStream(current.stream);
}

/** Close a temporary Settings preview without releasing another screen's stream. */
export function releaseCameraStream(stream: MediaStream): void {
  if (cachedSession?.stream === stream) releaseCameraSession();
  else stopStream(stream);
}
