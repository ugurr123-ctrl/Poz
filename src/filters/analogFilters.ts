import { AspectRatio, FilterId, FocalLengthMm, PhotoEdits } from '../types';

export const FOCAL_LENGTH_OPTIONS: FocalLengthMm[] = [24, 28, 35, 50, 85];

/**
 * Maps 35mm-equivalent Leica focal lengths to optical/digital zoom factors
 * relative to a standard mobile main wide lens (~24mm equivalent).
 */
export function getFocalZoomFactor(mm: FocalLengthMm): number {
  switch (mm) {
    case 24:
      return 1.0;
    case 28:
      return 1.17;
    case 35:
      return 1.46;
    case 50:
      return 2.08;
    case 85:
      return 3.1;
    default:
      return 1.0;
  }
}

export interface AnalogFilterSpec {
  id: FilterId;
  name: string;
  tag: string;
  cssFilter: string;
  vignette: number; // 0..1
  grain: number; // 0..1
  fade: number; // 0..1
  lightLeak: 'none' | 'warm' | 'amber' | 'silver';
  lightLeakStrength: number; // 0..1
  softGlow: number; // 0..1
  overlayColor?: string;
  overlayBlend?: GlobalCompositeOperation;
  isMonochrome?: boolean;
  /** RGB channel multipliers & shadow lift for canvas pixel grading */
  rMul: number;
  gMul: number;
  bMul: number;
  contrast: number; // -0.5..0.5
  brightness: number; // -0.5..0.5
  saturation: number; // -1..1
}

export const ANALOG_FILTERS: AnalogFilterSpec[] = [
  {
    id: 'original',
    name: 'Original',
    tag: 'RAW',
    cssFilter: 'none',
    vignette: 0,
    grain: 0,
    fade: 0,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0,
    rMul: 1,
    gMul: 1,
    bMul: 1,
    contrast: 0,
    brightness: 0,
    saturation: 0,
  },
  {
    id: 'silver-01',
    name: 'Silver 01',
    tag: 'B&W',
    cssFilter: 'grayscale(1) contrast(1.14) brightness(1.02)',
    vignette: 0.24,
    grain: 0.22,
    fade: 0.06,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0,
    isMonochrome: true,
    rMul: 1,
    gMul: 1,
    bMul: 1,
    contrast: 0.14,
    brightness: 0.02,
    saturation: -1,
  },
  {
    id: 'silver-02',
    name: 'Silver 02',
    tag: 'HALIDE',
    cssFilter: 'grayscale(1) contrast(1.26) brightness(0.96)',
    vignette: 0.34,
    grain: 0.32,
    fade: 0.12,
    lightLeak: 'silver',
    lightLeakStrength: 0.14,
    softGlow: 0.08,
    isMonochrome: true,
    rMul: 1,
    gMul: 1,
    bMul: 1,
    contrast: 0.24,
    brightness: -0.04,
    saturation: -1,
  },
  {
    id: 'film-98',
    name: 'Film 98',
    tag: '98',
    cssFilter: 'contrast(1.08) saturate(1.12) sepia(0.14) brightness(1.01)',
    vignette: 0.26,
    grain: 0.28,
    fade: 0.1,
    lightLeak: 'warm',
    lightLeakStrength: 0.22,
    softGlow: 0.06,
    overlayColor: 'rgba(218, 170, 118, 0.08)',
    rMul: 1.06,
    gMul: 1.01,
    bMul: 0.92,
    contrast: 0.08,
    brightness: 0.01,
    saturation: 0.1,
  },
  {
    id: 'noir',
    name: 'Noir',
    tag: '400',
    cssFilter: 'grayscale(1) contrast(1.38) brightness(0.92)',
    vignette: 0.44,
    grain: 0.36,
    fade: 0.03,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0,
    isMonochrome: true,
    rMul: 1,
    gMul: 1,
    bMul: 1,
    contrast: 0.34,
    brightness: -0.07,
    saturation: -1,
  },
  {
    id: 'classic',
    name: 'Classic',
    tag: '35MM',
    cssFilter: 'contrast(1.06) saturate(0.92) sepia(0.08)',
    vignette: 0.18,
    grain: 0.16,
    fade: 0.08,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0,
    rMul: 1.02,
    gMul: 1.0,
    bMul: 0.96,
    contrast: 0.06,
    brightness: 0,
    saturation: -0.08,
  },
  {
    id: 'soft-flash',
    name: 'Soft Flash',
    tag: 'FLS',
    cssFilter: 'contrast(1.04) brightness(1.08) saturate(0.95)',
    vignette: 0.32,
    grain: 0.14,
    fade: 0.07,
    lightLeak: 'silver',
    lightLeakStrength: 0.12,
    softGlow: 0.18,
    rMul: 1.03,
    gMul: 1.02,
    bMul: 1.01,
    contrast: 0.04,
    brightness: 0.07,
    saturation: -0.05,
  },
  {
    id: 'warm-film',
    name: 'Warm Film',
    tag: 'GOLD',
    cssFilter: 'contrast(1.05) saturate(1.1) sepia(0.18) brightness(1.02)',
    vignette: 0.2,
    grain: 0.2,
    fade: 0.09,
    lightLeak: 'amber',
    lightLeakStrength: 0.16,
    softGlow: 0.05,
    overlayColor: 'rgba(232, 184, 128, 0.08)',
    rMul: 1.08,
    gMul: 1.02,
    bMul: 0.9,
    contrast: 0.05,
    brightness: 0.02,
    saturation: 0.08,
  },
  {
    id: 'cold-film',
    name: 'Cold Film',
    tag: 'TUNG',
    cssFilter: 'contrast(1.08) saturate(0.88) hue-rotate(-8deg) brightness(0.99)',
    vignette: 0.22,
    grain: 0.2,
    fade: 0.08,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0,
    overlayColor: 'rgba(130, 165, 200, 0.08)',
    rMul: 0.93,
    gMul: 0.99,
    bMul: 1.08,
    contrast: 0.07,
    brightness: -0.01,
    saturation: -0.1,
  },
  {
    id: 'night-flash',
    name: 'Night Flash',
    tag: 'T2',
    cssFilter: 'contrast(1.18) brightness(1.05) saturate(1.06)',
    vignette: 0.48,
    grain: 0.3,
    fade: 0.05,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0.1,
    rMul: 1.04,
    gMul: 1.02,
    bMul: 0.98,
    contrast: 0.18,
    brightness: 0.04,
    saturation: 0.05,
  },
  {
    id: 'dream',
    name: 'Dream',
    tag: 'HALO',
    cssFilter: 'contrast(0.95) brightness(1.06) saturate(0.92) sepia(0.08)',
    vignette: 0.18,
    grain: 0.14,
    fade: 0.16,
    lightLeak: 'warm',
    lightLeakStrength: 0.15,
    softGlow: 0.28,
    rMul: 1.03,
    gMul: 1.01,
    bMul: 0.97,
    contrast: -0.05,
    brightness: 0.06,
    saturation: -0.08,
  },
  {
    id: 'disposable',
    name: 'Disposable',
    tag: 'DSP',
    cssFilter: 'contrast(1.14) saturate(1.08) sepia(0.12) hue-rotate(4deg)',
    vignette: 0.34,
    grain: 0.34,
    fade: 0.14,
    lightLeak: 'warm',
    lightLeakStrength: 0.24,
    softGlow: 0.06,
    overlayColor: 'rgba(180, 200, 170, 0.06)',
    rMul: 1.03,
    gMul: 1.04,
    bMul: 0.93,
    contrast: 0.12,
    brightness: 0.01,
    saturation: 0.06,
  },
  {
    id: 'grain',
    name: 'Grain',
    tag: '1600',
    cssFilter: 'contrast(1.12) saturate(0.84) brightness(0.98)',
    vignette: 0.24,
    grain: 0.45,
    fade: 0.1,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0,
    rMul: 1.0,
    gMul: 1.0,
    bMul: 0.98,
    contrast: 0.1,
    brightness: -0.02,
    saturation: -0.15,
  },
  {
    id: 'cinema-vintage',
    name: 'Cinema Vintage',
    tag: 'CINE',
    cssFilter: 'contrast(1.1) saturate(0.94) sepia(0.16) brightness(0.97)',
    vignette: 0.36,
    grain: 0.24,
    fade: 0.15,
    lightLeak: 'amber',
    lightLeakStrength: 0.18,
    softGlow: 0.1,
    overlayColor: 'rgba(170, 145, 115, 0.08)',
    rMul: 1.06,
    gMul: 1.0,
    bMul: 0.91,
    contrast: 0.1,
    brightness: -0.03,
    saturation: -0.06,
  },
  {
    id: 'leica-mono',
    name: 'Monochrom M',
    tag: 'M11',
    cssFilter: 'grayscale(1) contrast(1.32) brightness(1.01)',
    vignette: 0.28,
    grain: 0.18,
    fade: 0.04,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0.04,
    isMonochrome: true,
    rMul: 1.02,
    gMul: 1.0,
    bMul: 0.96,
    contrast: 0.3,
    brightness: 0.01,
    saturation: -1,
  },
  {
    id: 'kodak-portra',
    name: 'Portra 400',
    tag: 'P400',
    cssFilter: 'contrast(1.03) saturate(1.06) sepia(0.11) brightness(1.04)',
    vignette: 0.14,
    grain: 0.17,
    fade: 0.11,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0.08,
    overlayColor: 'rgba(244, 214, 184, 0.06)',
    rMul: 1.05,
    gMul: 1.02,
    bMul: 0.95,
    contrast: 0.03,
    brightness: 0.04,
    saturation: 0.05,
  },
  {
    id: 'cinestill-800',
    name: 'Cine 800T',
    tag: '800T',
    cssFilter: 'contrast(1.16) saturate(1.08) hue-rotate(-10deg) brightness(0.97)',
    vignette: 0.38,
    grain: 0.28,
    fade: 0.07,
    lightLeak: 'warm',
    lightLeakStrength: 0.2,
    softGlow: 0.16,
    overlayColor: 'rgba(92, 146, 188, 0.1)',
    rMul: 0.94,
    gMul: 1.01,
    bMul: 1.1,
    contrast: 0.15,
    brightness: -0.02,
    saturation: 0.08,
  },
  {
    id: 'fuji-pro',
    name: 'Velvia Crisp',
    tag: 'PRO',
    cssFilter: 'contrast(1.14) saturate(1.18) brightness(0.99)',
    vignette: 0.2,
    grain: 0.12,
    fade: 0.04,
    lightLeak: 'none',
    lightLeakStrength: 0,
    softGlow: 0,
    overlayColor: 'rgba(130, 190, 175, 0.05)',
    rMul: 0.98,
    gMul: 1.04,
    bMul: 1.02,
    contrast: 0.14,
    brightness: -0.01,
    saturation: 0.18,
  },
  {
    id: 'polaroid-sx',
    name: 'Instant SX',
    tag: 'SX70',
    cssFilter: 'contrast(0.96) saturate(0.88) sepia(0.16) brightness(1.05)',
    vignette: 0.36,
    grain: 0.26,
    fade: 0.22,
    lightLeak: 'amber',
    lightLeakStrength: 0.16,
    softGlow: 0.14,
    overlayColor: 'rgba(230, 222, 198, 0.09)',
    rMul: 1.04,
    gMul: 1.02,
    bMul: 0.94,
    contrast: -0.04,
    brightness: 0.05,
    saturation: -0.12,
  },
  {
    id: 'golden-hour',
    name: 'Golden 35',
    tag: 'SUN',
    cssFilter: 'contrast(1.07) saturate(1.14) sepia(0.22) brightness(1.03)',
    vignette: 0.24,
    grain: 0.18,
    fade: 0.09,
    lightLeak: 'amber',
    lightLeakStrength: 0.24,
    softGlow: 0.12,
    overlayColor: 'rgba(244, 178, 108, 0.1)',
    rMul: 1.1,
    gMul: 1.02,
    bMul: 0.87,
    contrast: 0.07,
    brightness: 0.03,
    saturation: 0.12,
  },
];

export function getFilterById(id: FilterId): AnalogFilterSpec {
  return ANALOG_FILTERS.find((f) => f.id === id) ?? ANALOG_FILTERS[0];
}

/**
 * Builds a live hardware-accelerated CSS filter string that smoothly scales
 * filter strength (0..100%) and applies live EV exposure bias (-2..+2).
 */
export function buildLiveCssFilter(
  filter: AnalogFilterSpec,
  intensityPct = 100,
  evBias = 0
): string {
  const k = filter.id === 'original' ? 0 : Math.max(0, Math.min(1, intensityPct / 100));
  const parts: string[] = [];

  const evBrightness = 1 + evBias * 0.22;
  const fBrightness = 1 + filter.brightness * k;
  const totalBrightness = Math.max(0.45, Math.min(1.85, fBrightness * evBrightness));

  const totalContrast = 1 + filter.contrast * k;
  const totalSaturate = filter.isMonochrome
    ? 1 - k
    : Math.max(0, 1 + filter.saturation * k);

  if (Math.abs(totalBrightness - 1) > 0.005) {
    parts.push(`brightness(${totalBrightness.toFixed(3)})`);
  }
  if (Math.abs(totalContrast - 1) > 0.005) {
    parts.push(`contrast(${totalContrast.toFixed(3)})`);
  }
  if (Math.abs(totalSaturate - 1) > 0.005) {
    parts.push(`saturate(${totalSaturate.toFixed(3)})`);
  }

  // Warmth / tungsten tint approximation for live preview matching pixel grading
  if (k > 0.02 && !filter.isMonochrome) {
    const warmth = (filter.rMul - filter.bMul) * k;
    if (warmth > 0.03) {
      parts.push(`sepia(${Math.min(0.42, warmth * 1.15).toFixed(3)})`);
    } else if (warmth < -0.03) {
      parts.push(`hue-rotate(${Math.max(-16, warmth * 65).toFixed(1)}deg)`);
    }
  }

  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function getAspectNumeric(ratio: AspectRatio): number {
  switch (ratio) {
    case '1:1':
      return 1;
    case '4:3':
      return 4 / 3;
    case '9:16':
      return 9 / 16;
    case '3:4':
    default:
      return 3 / 4;
  }
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

export function formatAnalogDateStamp(date = new Date()): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `'${yy} ${mm} ${dd}`;
}

export interface RenderOptions {
  mirrorHorizontal?: boolean;
  aspectRatio?: AspectRatio | 'free';
  maxDimension?: number;
  date?: Date;
  /** Additional center-crop zoom factor for 24/28/35/50/85mm framing when hardware zoom is unavailable or maxed out */
  digitalZoom?: number;
  /** When set, bakes a monochrome anti-screenshot protection pattern into preview pixels and caps resolution */
  protectedPreviewLabel?: string;
}

/**
 * Applies real pixel-level analog film grading, manual studio adjustments,
 * organic film grain, vignette, soft halation, light leaks, crop/rotation,
 * and optional analog date stamp onto an offscreen Canvas.
 * Never includes Ghost Mode overlays or camera HUD elements.
 */
export function renderProcessedPhoto(
  source: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
  edits: PhotoEdits,
  options: RenderOptions = {}
): string {
  const srcW =
    source instanceof HTMLVideoElement
      ? source.videoWidth
      : source instanceof HTMLImageElement
        ? source.naturalWidth
        : source.width;
  const srcH =
    source instanceof HTMLVideoElement
      ? source.videoHeight
      : source instanceof HTMLImageElement
        ? source.naturalHeight
        : source.height;

  if (!srcW || !srcH) {
    throw new Error('Source image or video dimensions unavailable');
  }

  const maxDim = options.protectedPreviewLabel
    ? Math.min(options.maxDimension ?? 960, 960)
    : (options.maxDimension ?? 1800);
  const rotation = ((edits.rotation % 360) + 360) % 360;
  const rotatedSwapped = rotation === 90 || rotation === 270;

  // Step 1: Rotate & mirror source onto intermediate canvas
  const rotW = rotatedSwapped ? srcH : srcW;
  const rotH = rotatedSwapped ? srcW : srcH;

  // Determine crop rectangle on rotated dimensions
  const targetRatioMode = options.aspectRatio ?? edits.cropAspect;
  let cropW = rotW;
  let cropH = rotH;
  if (targetRatioMode !== 'free') {
    const desired = getAspectNumeric(targetRatioMode);
    const current = rotW / rotH;
    if (current > desired) {
      cropW = Math.round(rotH * desired);
      cropH = rotH;
    } else {
      cropW = rotW;
      cropH = Math.round(rotW / desired);
    }
  }

  const digitalZoom = Math.max(1, Math.min(4, options.digitalZoom ?? 1));
  const scaleDown = Math.min(1, maxDim / Math.max(cropW, cropH));
  const outW = Math.max(2, Math.round(cropW * scaleDown));
  const outH = Math.max(2, Math.round(cropH * scaleDown));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Could not initialize 2D context');

  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  if (options.mirrorHorizontal) {
    ctx.scale(-1, 1);
  }
  if (rotation !== 0) {
    ctx.rotate((rotation * Math.PI) / 180);
  }
  const drawW = srcW * scaleDown * digitalZoom;
  const drawH = srcH * scaleDown * digitalZoom;
  ctx.drawImage(source, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  const filter = getFilterById(edits.filterId);
  const fWeight =
    edits.filterId === 'original'
      ? 0
      : Math.max(0, Math.min(1, (edits.filterIntensity ?? 100) / 100));

  // Combine intensity-weighted filter + studio slider parameters
  const brightness = filter.brightness * fWeight + edits.brightness / 220;
  const contrast = filter.contrast * fWeight + edits.contrast / 140;
  const saturation = filter.isMonochrome
    ? Math.max(-1, Math.min(1.2, -fWeight + edits.saturation / 100))
    : Math.max(-1, Math.min(1.2, filter.saturation * fWeight + edits.saturation / 100));
  const temp = edits.temperature / 100; // -1..1
  const tint = edits.tint / 100; // -1..1
  const shadows = edits.shadows / 100;
  const highlights = edits.highlights / 100;
  const fade = Math.min(0.42, filter.fade * fWeight + (edits.fade / 100) * 0.28);
  const grain = Math.min(0.65, filter.grain * fWeight + (edits.grain / 100) * 0.45);
  const vignette = Math.min(0.82, filter.vignette * fWeight + (edits.vignette / 100) * 0.55);
  const lightLeakStrength = Math.min(
    0.55,
    filter.lightLeakStrength * fWeight + (edits.lightLeak / 100) * 0.35
  );
  const sharpness = edits.sharpness / 100;

  const needsPixelPass =
    (edits.filterId !== 'original' && fWeight > 0.005) ||
    edits.brightness !== 0 ||
    edits.contrast !== 0 ||
    edits.saturation !== 0 ||
    edits.temperature !== 0 ||
    edits.tint !== 0 ||
    edits.shadows !== 0 ||
    edits.highlights !== 0 ||
    fade > 0 ||
    grain > 0;

  if (needsPixelPass) {
    const imgData = ctx.getImageData(0, 0, outW, outH);
    const data = imgData.data;

    const rMul = 1 + (filter.rMul - 1) * fWeight;
    const gMul = 1 + (filter.gMul - 1) * fWeight;
    const bMul = 1 + (filter.bMul - 1) * fWeight;
    const cFactor = (1 + contrast) / (1 - Math.min(0.85, contrast * 0.45));
    const rScale = rMul * (1 + temp * 0.14 + tint * 0.05);
    const gScale = gMul * (1 - Math.abs(temp) * 0.02 - tint * 0.08);
    const bScale = bMul * (1 - temp * 0.15 + tint * 0.06);
    const satMul = 1 + saturation;
    const brightOffset = brightness * 255;
    const fadeLift = fade * 42;
    const grainAmp = grain * 34;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i] * rScale;
      let g = data[i + 1] * gScale;
      let b = data[i + 2] * bScale;

      // Shadows & highlights tonal shaping
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (shadows !== 0 && lum < 0.5) {
        const w = (0.5 - lum) * 2;
        const delta = shadows * 48 * w;
        r += delta;
        g += delta;
        b += delta;
      }
      if (highlights !== 0 && lum > 0.5) {
        const w = (lum - 0.5) * 2;
        const delta = highlights * 48 * w;
        r += delta;
        g += delta;
        b += delta;
      }

      // Brightness & Contrast
      r = (r - 128) * cFactor + 128 + brightOffset;
      g = (g - 128) * cFactor + 128 + brightOffset;
      b = (b - 128) * cFactor + 128 + brightOffset;

      // Saturation / Monochrome silver curve
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      r = gray + (r - gray) * satMul;
      g = gray + (g - gray) * satMul;
      b = gray + (b - gray) * satMul;

      // Analog lifted blacks (fade)
      if (fadeLift > 0) {
        r = fadeLift + r * (1 - fadeLift / 255);
        g = fadeLift + g * (1 - fadeLift / 255);
        b = fadeLift + b * (1 - fadeLift / 255);
      }

      // Subtle organic monochromatic luminance grain
      if (grainAmp > 0) {
        const noise = (Math.random() - 0.5) * grainAmp;
        r += noise;
        g += noise;
        b += noise;
      }

      data[i] = clampByte(r);
      data[i + 1] = clampByte(g);
      data[i + 2] = clampByte(b);
    }

    ctx.putImageData(imgData, 0, 0);
  }

  // Optional unsharp clarity pass when sharpness > 0
  if (sharpness > 0.05) {
    ctx.save();
    ctx.globalAlpha = sharpness * 0.24;
    ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(canvas, 0, 0);
    ctx.restore();
  }

  // Subtle soft glow / Dream halation bloom
  if (filter.softGlow * fWeight > 0.01) {
    ctx.save();
    ctx.filter = `blur(${Math.round(Math.max(outW, outH) * 0.012)}px)`;
    ctx.globalAlpha = filter.softGlow * fWeight * 0.45;
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(canvas, 0, 0);
    ctx.restore();
  }

  // Filter color wash
  if (filter.overlayColor && fWeight > 0.01) {
    ctx.save();
    ctx.globalAlpha = fWeight;
    ctx.fillStyle = filter.overlayColor;
    ctx.fillRect(0, 0, outW, outH);
    ctx.restore();
  }

  // Controlled analog light leak
  if (lightLeakStrength > 0.01) {
    const leakType = filter.lightLeak === 'none' ? 'warm' : filter.lightLeak;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const grad = ctx.createRadialGradient(
      outW * 0.08,
      outH * 0.16,
      outW * 0.02,
      outW * 0.12,
      outH * 0.22,
      outW * 0.72
    );
    if (leakType === 'silver') {
      grad.addColorStop(0, `rgba(235, 238, 244, ${lightLeakStrength * 0.55})`);
      grad.addColorStop(0.5, `rgba(190, 195, 205, ${lightLeakStrength * 0.18})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (leakType === 'amber') {
      grad.addColorStop(0, `rgba(255, 165, 92, ${lightLeakStrength * 0.6})`);
      grad.addColorStop(0.45, `rgba(220, 118, 66, ${lightLeakStrength * 0.22})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      grad.addColorStop(0, `rgba(255, 130, 74, ${lightLeakStrength * 0.55})`);
      grad.addColorStop(0.45, `rgba(240, 175, 110, ${lightLeakStrength * 0.2})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, outW, outH);
    ctx.restore();
  }

  // Soft optical lens vignette
  if (vignette > 0.01) {
    ctx.save();
    const cx = outW / 2;
    const cy = outH / 2;
    const outerR = Math.hypot(cx, cy);
    const vigGrad = ctx.createRadialGradient(cx, cy, outerR * 0.42, cx, cy, outerR);
    vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vigGrad.addColorStop(1, `rgba(8,8,9,${vignette * 0.82})`);
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, outW, outH);
    ctx.restore();
  }

  // Optional authentic analog date stamp (Huji style, subtle warm quartz print)
  if (edits.dateStamp) {
    const stampText = formatAnalogDateStamp(options.date ?? new Date());
    const fontSize = Math.max(18, Math.round(outW * 0.036));
    ctx.save();
    ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = 'rgba(255, 128, 42, 0.72)';
    ctx.shadowBlur = Math.round(fontSize * 0.35);
    ctx.fillStyle = 'rgba(255, 176, 98, 0.92)';
    ctx.fillText(stampText, outW - Math.round(outW * 0.055), outH - Math.round(outH * 0.045));
    ctx.restore();
  }

  // Bake anti-screenshot monochrome protection pattern directly into preview pixels when locked
  if (options.protectedPreviewLabel) {
    const label = options.protectedPreviewLabel;
    const stepX = Math.max(150, Math.round(outW * 0.28));
    const stepY = Math.max(96, Math.round(outH * 0.16));
    const fontSize = Math.max(11, Math.round(Math.min(outW, outH) * 0.022));

    ctx.save();
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate((-28 * Math.PI) / 180);
    const diag = Math.hypot(outW, outH);

    ctx.strokeStyle = 'rgba(243, 244, 246, 0.14)';
    ctx.lineWidth = 1;
    for (let y = -diag; y <= diag; y += stepY) {
      ctx.beginPath();
      ctx.moveTo(-diag, y);
      ctx.lineTo(diag, y);
      ctx.stroke();
    }

    ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let rowIndex = 0;
    for (let y = -diag; y <= diag; y += stepY) {
      const offsetX = rowIndex % 2 === 0 ? 0 : stepX / 2;
      for (let x = -diag; x <= diag; x += stepX) {
        ctx.fillStyle = 'rgba(8, 8, 9, 0.42)';
        ctx.fillText(label, x + offsetX + 1, y + stepY * 0.45 + 1);
        ctx.fillStyle = 'rgba(243, 244, 246, 0.34)';
        ctx.fillText(label, x + offsetX, y + stepY * 0.45);
      }
      rowIndex += 1;
    }
    ctx.restore();
  }

  return canvas.toDataURL('image/jpeg', options.protectedPreviewLabel ? 0.82 : 0.92);
}

/**
 * Generates an aesthetic before-after comparison image for social sharing.
 * Brand mark is strictly opt-in via includeBrandMark.
 */
export async function renderComparisonTemplate(
  referenceUrl: string,
  capturedUrl: string,
  labels: { refLabel: string; capLabel: string },
  includeBrandMark: boolean
): Promise<string> {
  const loadImg = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });

  const [refImg, capImg] = await Promise.all([loadImg(referenceUrl), loadImg(capturedUrl)]);

  const width = 1440;
  const height = 1080;
  const pad = 48;
  const gap = 24;
  const topHeader = 72;
  const bottomFooter = includeBrandMark ? 84 : 48;
  const cardW = (width - pad * 2 - gap) / 2;
  const cardH = height - topHeader - bottomFooter;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Deep obsidian editorial background
  ctx.fillStyle = '#080809';
  ctx.fillRect(0, 0, width, height);

  const drawCover = (img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = 'rgba(201, 205, 211, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.stroke();
  };

  drawCover(refImg, pad, topHeader, cardW, cardH);
  drawCover(capImg, pad + cardW + gap, topHeader, cardW, cardH);

  // Subtle editorial labels above each frame
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#858991';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(labels.refLabel, pad, topHeader / 2 + 4);
  ctx.fillText(labels.capLabel, pad + cardW + gap, topHeader / 2 + 4);

  // Optional Pozora metallic mark
  if (includeBrandMark) {
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#C9CDD3';
    ctx.textAlign = 'center';
    ctx.fillText('P O Z O R A', width / 2, height - bottomFooter / 2);
  }

  return canvas.toDataURL('image/jpeg', 0.93);
}
