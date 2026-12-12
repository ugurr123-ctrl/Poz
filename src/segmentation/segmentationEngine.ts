import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';

const WASM_ROOT = import.meta.env.DEV
  ? '/node_modules/@mediapipe/tasks-vision/wasm'
  : '/mediapipe/wasm';
const SELFIE_SEGMENTER_MODEL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';

let segmenterPromise: Promise<ImageSegmenter> | null = null;

async function getSegmenter(): Promise<ImageSegmenter> {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: SELFIE_SEGMENTER_MODEL,
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    })().catch(async () => {
      // Fallback to CPU delegate when GPU WebGL delegate is unavailable
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: SELFIE_SEGMENTER_MODEL,
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    }).catch((error) => {
      segmenterPromise = null;
      throw error;
    });
  }
  return segmenterPromise;
}

export interface SegmentationArtifacts {
  silhouetteDataUrl: string;
  outlineDataUrl: string;
  width: number;
  height: number;
}

/**
 * Runs real on-device MediaPipe Image Segmenter on a reference image to extract:
 * 1) Silhouette Mode: translucent person-only cutout with background removed
 * 2) Outline Mode: crisp thin silver anatomical contour lines via Sobel edge detection on the person mask
 */
export async function segmentReferencePerson(
  imageUrl: string
): Promise<SegmentationArtifacts> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load reference image for segmentation'));
    el.src = imageUrl;
  });

  // Optimize working resolution for smooth mobile performance
  const maxDim = 720;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(2, Math.round(img.naturalWidth * scale));
  const h = Math.max(2, Math.round(img.naturalHeight * scale));

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) throw new Error('2D context unavailable');
  srcCtx.drawImage(img, 0, 0, w, h);

  const segmenter = await getSegmenter();
  const result = segmenter.segment(srcCanvas);

  // The Selfie Segmenter outputs background at index 0 and person at index 1.
  // Copy the data before releasing the MediaPipe-owned mask resources.
  let maskData: Float32Array;
  let maskW: number;
  let maskH: number;
  try {
    const confidenceMask = result.confidenceMasks?.[1];
    if (!confidenceMask) throw new Error('No person confidence mask produced by segmenter');
    maskData = new Float32Array(confidenceMask.getAsFloat32Array());
    maskW = confidenceMask.width;
    maskH = confidenceMask.height;
  } finally {
    result.close();
  }

  const srcPixels = srcCtx.getImageData(0, 0, w, h);
  const silCanvas = document.createElement('canvas');
  silCanvas.width = w;
  silCanvas.height = h;
  const silCtx = silCanvas.getContext('2d')!;
  const silData = silCtx.createImageData(w, h);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const outData = outCtx.createImageData(w, h);

  // Sample mask value at (x, y) in source space
  const sampleMask = (x: number, y: number): number => {
    const mx = Math.min(maskW - 1, Math.max(0, Math.round((x / w) * maskW)));
    const my = Math.min(maskH - 1, Math.max(0, Math.round((y / h) * maskH)));
    return maskData[my * maskW + mx] ?? 0;
  };

  // Build Silhouette cutout (soft-feathered subject alpha)
  const alphaField = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const conf = sampleMask(x, y);
      // Smooth threshold around 0.45 for clean hairline edges
      const alpha = Math.max(0, Math.min(1, (conf - 0.36) / 0.24));
      const idx = y * w + x;
      alphaField[idx] = alpha;

      const p = idx * 4;
      silData.data[p] = srcPixels.data[p];
      silData.data[p + 1] = srcPixels.data[p + 1];
      silData.data[p + 2] = srcPixels.data[p + 2];
      silData.data[p + 3] = Math.round(alpha * 255);
    }
  }
  silCtx.putImageData(silData, 0, 0);

  // Build Outline contour (Sobel edge magnitude on person mask in crisp silver #E1E3E7)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const tl = alphaField[(y - 1) * w + (x - 1)];
      const t = alphaField[(y - 1) * w + x];
      const tr = alphaField[(y - 1) * w + (x + 1)];
      const l = alphaField[y * w + (x - 1)];
      const r = alphaField[y * w + (x + 1)];
      const bl = alphaField[(y + 1) * w + (x - 1)];
      const b = alphaField[(y + 1) * w + x];
      const br = alphaField[(y + 1) * w + (x + 1)];

      const gx = -tl + tr - 2 * l + 2 * r - bl + br;
      const gy = -tl - 2 * t - tr + bl + 2 * b + br;
      const mag = Math.hypot(gx, gy);

      if (mag > 0.35) {
        const edgeAlpha = Math.min(1, (mag - 0.35) * 1.45);
        const p = (y * w + x) * 4;
        outData.data[p] = 232;
        outData.data[p + 1] = 235;
        outData.data[p + 2] = 240;
        outData.data[p + 3] = Math.round(edgeAlpha * 245);
      }
    }
  }
  outCtx.putImageData(outData, 0, 0);


  return {
    silhouetteDataUrl: silCanvas.toDataURL('image/png'),
    outlineDataUrl: outCanvas.toDataURL('image/png'),
    width: w,
    height: h,
  };
}
