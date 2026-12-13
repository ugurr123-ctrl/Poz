import { Capacitor, registerPlugin } from '@capacitor/core';
import { CameraQuality, Language } from '../types';
import { getLocaleTag } from '../i18n/translations';

/**
 * Capacitor-ready platform abstraction layer.
 * Uses Web APIs in browser previews and cleanly maps to native Capacitor plugins
 * (Haptics, Filesystem, Share, In-App Purchases) when compiled for iOS & Android.
 */

export function triggerHaptic(pattern: number | number[] = 14, enabled = true): void {
  if (!enabled || typeof navigator === 'undefined') return;
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore when haptics are unavailable
  }
}

let audioCtx: AudioContext | null = null;

/**
 * Synthesizes a subtle, crisp mechanical camera leaf-shutter click via Web Audio API.
 */
export function playShutterSound(enabled = true): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioContextCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;
    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    // Short filtered noise burst resembling a Leica mechanical shutter
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.045);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp(-i / (bufferSize * 0.22));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    source.start(now);
  } catch {
    // Audio playback blocked or unavailable
  }
}

export function getQualityResolution(quality: CameraQuality): { width: number; height: number } {
  switch (quality) {
    case 'standard':
      return { width: 1280, height: 960 };
    case 'ultra':
      return { width: 3840, height: 2160 };
    case 'high':
    default:
      return { width: 1920, height: 1440 };
  }
}

function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function dataUrlToFile(dataUrl: string, filename: string): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: blob.type || 'image/jpeg' });
}

interface NativePhotoExport {
  requestAddPermission(): Promise<{ granted: boolean }>;
  save(options: { dataUrl: string; allowPrompt?: boolean }): Promise<void>;
  share(options: { dataUrl: string; filename: string }): Promise<{ completed?: boolean; opened?: boolean }>;
}

const photoExport = registerPlugin<NativePhotoExport>('PozPhotoExport');

export function supportsDevicePhotoLibrary(): boolean {
  return Capacitor.getPlatform() === 'ios' ||
    (Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('PozPhotoExport'));
}

export async function requestDevicePhotoPermission(): Promise<boolean> {
  if (!supportsDevicePhotoLibrary()) return false;
  const { granted } = await photoExport.requestAddPermission();
  return granted;
}

export async function autoSaveShotToPhotos(enabled: boolean, dataUrl: string): Promise<boolean> {
  if (!enabled || !supportsDevicePhotoLibrary()) return false;
  if (!dataUrl.startsWith('data:image/jpeg;base64,')) throw new Error('Invalid image');
  await photoExport.save({ dataUrl, allowPrompt: false });
  return true;
}

export type PhotoExportResult = 'saved' | 'shared' | 'downloaded' | 'cancelled' | 'share-opened';

export async function exportPhoto(
  mode: 'download' | 'share',
  dataUrl: string,
  filename: string
): Promise<PhotoExportResult> {
  if (!dataUrl.startsWith('data:image/')) throw new Error('Invalid image');
  if (supportsDevicePhotoLibrary()) {
    if (mode === 'download') {
      await photoExport.save({ dataUrl });
      return 'saved';
    }
    const { completed, opened } = await photoExport.share({ dataUrl, filename });
    return opened ? 'share-opened' : completed ? 'shared' : 'cancelled';
  }

  if (mode === 'share' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
    const file = await dataUrlToFile(dataUrl, filename);
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ title: 'Pozora', files: [file] });
        return 'shared';
      } catch (error) {
        if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError') {
          return 'cancelled';
        }
        throw error;
      }
    }
  }
  downloadDataUrl(dataUrl, filename);
  return 'downloaded';
}

export function readImageFileOptimized(file: File, maxDimension = 1800): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let { naturalWidth: w, naturalHeight: h } = img;
        if (w > maxDimension || h > maxDimension) {
          const scale = maxDimension / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (e) {
        URL.revokeObjectURL(objectUrl);
        reject(e);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };
    img.src = objectUrl;
  });
}

// Speech Synthesis helper for Solo Hands-Free Voice Guidance
export class VoiceGuidanceEngine {
  private lastSpokenText = '';
  private lastSpokenAt = 0;

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  speak(text: string, language: Language, force = false): void {
    if (!this.isSupported() || !text) return;
    const now = Date.now();
    const minCooldown = force ? 750 : 3400;

    if (!force && text === this.lastSpokenText && now - this.lastSpokenAt < 5200) {
      return;
    }
    if (!force && now - this.lastSpokenAt < minCooldown) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getLocaleTag(language);
      utterance.rate = 1.02;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
      this.lastSpokenText = text;
      this.lastSpokenAt = now;
    } catch {
      // Ignore synthesis failure on restricted devices
    }
  }

  stop(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}

// Capacitor-ready IAP service stub (honest web behavior — never fakes a purchase)
export interface IAPStatus {
  storeConnected: boolean;
  isPremiumActive: boolean;
  platform: 'web' | 'ios' | 'android';
}

export function getIAPStatus(): IAPStatus {
  return {
    storeConnected: false,
    isPremiumActive: false,
    platform: 'web',
  };
}

export async function requestStorePurchase(): Promise<{ ok: false; reason: 'store_unavailable' }> {
  return { ok: false, reason: 'store_unavailable' };
}

export async function restoreStorePurchases(): Promise<{ ok: false; reason: 'store_unavailable' }> {
  return { ok: false, reason: 'store_unavailable' };
}
