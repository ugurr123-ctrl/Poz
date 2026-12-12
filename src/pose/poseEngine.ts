import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { GhostTransform, NormalizedLandmark, PoseGuidanceKey, PoseMatchResult } from '../types';

const WASM_ROOT = import.meta.env.DEV
  ? '/node_modules/@mediapipe/tasks-vision/wasm'
  : '/mediapipe/wasm';
const POSE_MODEL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let imageLandmarkerPromise: Promise<PoseLandmarker> | null = null;
let videoLandmarkerPromise: Promise<PoseLandmarker> | null = null;
let videoRetryAfter = 0;
const VIDEO_MODEL_RETRY_MS = 15_000;

async function createLandmarker(runningMode: 'IMAGE' | 'VIDEO'): Promise<PoseLandmarker> {
  const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
  try {
    return await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: POSE_MODEL,
        delegate: 'GPU',
      },
      runningMode,
      numPoses: 1,
      minPoseDetectionConfidence: 0.45,
      minPosePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    });
  } catch {
    return await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: POSE_MODEL,
        delegate: 'CPU',
      },
      runningMode,
      numPoses: 1,
      minPoseDetectionConfidence: 0.45,
      minPosePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    });
  }
}

export async function getImagePoseLandmarker(): Promise<PoseLandmarker> {
  if (!imageLandmarkerPromise) {
    imageLandmarkerPromise = createLandmarker('IMAGE').catch((error) => {
      imageLandmarkerPromise = null;
      throw error;
    });
  }
  return imageLandmarkerPromise;
}

export async function getVideoPoseLandmarker(): Promise<PoseLandmarker> {
  if (!videoLandmarkerPromise) {
    if (Date.now() < videoRetryAfter) throw new Error('Pose video model is temporarily unavailable');
    videoLandmarkerPromise = createLandmarker('VIDEO').catch((error) => {
      videoLandmarkerPromise = null;
      // A live camera schedules inference several times per second; avoid a download storm.
      videoRetryAfter = Date.now() + VIDEO_MODEL_RETRY_MS;
      throw error;
    });
  }
  return videoLandmarkerPromise;
}

/**
 * Clean anatomical joint connections for Skeleton Mode
 * (Head, shoulders, elbows, wrists, torso, hips, knees, ankles)
 */
export const SKELETON_CONNECTIONS: Array<[number, number]> = [
  [11, 12], // shoulders
  [11, 13], // left upper arm
  [13, 15], // left forearm
  [12, 14], // right upper arm
  [14, 16], // right forearm
  [11, 23], // left torso
  [12, 24], // right torso
  [23, 24], // hips
  [23, 25], // left thigh
  [25, 27], // left shin
  [24, 26], // right thigh
  [26, 28], // right shin
];

export const KEY_JOINT_INDICES = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

export async function detectReferencePose(
  imageUrl: string
): Promise<NormalizedLandmark[] | null> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load image for pose detection'));
    el.src = imageUrl;
  });

  const landmarker = await getImagePoseLandmarker();
  const result = landmarker.detect(img);
  const first = result.landmarks?.[0];
  if (!first || first.length === 0) return null;
  return first.map((lm) => ({
    x: lm.x,
    y: lm.y,
    z: lm.z,
    visibility: lm.visibility ?? 1,
  }));
}

export async function detectLiveVideoPose(
  video: HTMLVideoElement,
  timestampMs: number
): Promise<NormalizedLandmark[] | null> {
  if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) return null;
  const stream = video.srcObject;
  const landmarker = await getVideoPoseLandmarker();
  if (!stream || video.srcObject !== stream || video.readyState < 2) return null;
  const result = landmarker.detectForVideo(video, timestampMs);
  const first = result.landmarks?.[0];
  if (!first || first.length === 0) return null;
  return first.map((lm) => ({
    x: lm.x,
    y: lm.y,
    z: lm.z,
    visibility: lm.visibility ?? 1,
  }));
}

function unitVec(a: NormalizedLandmark, b: NormalizedLandmark): [number, number] | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) return null;
  return [dx / len, dy / len];
}

function isVis(lm?: NormalizedLandmark, min = 0.45): lm is NormalizedLandmark {
  return Boolean(lm && (lm.visibility ?? 1) >= min);
}

/**
 * Mirrors landmarks horizontally when user mirrors the ghost reference or uses front camera.
 */
function mirrorLandmarks(lms: NormalizedLandmark[]): NormalizedLandmark[] {
  return lms.map((lm) => ({ ...lm, x: 1 - lm.x }));
}

function getPoseBounds(lms: NormalizedLandmark[]) {
  const visible = KEY_JOINT_INDICES.map((idx) => lms[idx]).filter((lm) => isVis(lm, 0.4));
  if (visible.length < 3) return null;
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (const p of visible) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    span: Math.max(maxX - minX, maxY - minY),
  };
}

/**
 * Body-proportion-independent pose and framing matcher.
 * Compares normalized bone direction vectors (cosine similarity) for posture
 * and relative center/scale for framing—never evaluates body shape or aesthetics.
 */
export function comparePoses(
  refRaw: NormalizedLandmark[],
  liveRaw: NormalizedLandmark[] | null,
  ghostTransform: GhostTransform,
  isFrontCamera: boolean
): PoseMatchResult {
  if (!liveRaw || liveRaw.length < 25) {
    return {
      overallScore: 0,
      poseScore: 0,
      framingScore: 0,
      confidence: 0,
      guidanceKey: 'no_person',
      liveLandmarks: null,
    };
  }

  const ref = ghostTransform.flipX ? mirrorLandmarks(refRaw) : refRaw;
  const live = isFrontCamera ? mirrorLandmarks(liveRaw) : liveRaw;

  // Check average visibility on core upper-body joints
  const coreIndices = [0, 11, 12, 13, 14, 23, 24];
  const avgConfidence =
    coreIndices.reduce((acc, idx) => acc + (live[idx]?.visibility ?? 0), 0) / coreIndices.length;

  if (avgConfidence < 0.42) {
    return {
      overallScore: 0,
      poseScore: 0,
      framingScore: 0,
      confidence: avgConfidence,
      guidanceKey: 'low_confidence',
      liveLandmarks: live,
    };
  }

  // Weighted limb vector pairs for scale/proportion-invariant cosine similarity
  const segments: Array<{ pair: [number, number]; weight: number }> = [
    { pair: [11, 12], weight: 1.5 }, // shoulder angle
    { pair: [11, 13], weight: 1.3 }, // left upper arm
    { pair: [13, 15], weight: 1.1 }, // left forearm
    { pair: [12, 14], weight: 1.3 }, // right upper arm
    { pair: [14, 16], weight: 1.1 }, // right forearm
    { pair: [11, 23], weight: 1.2 }, // left torso
    { pair: [12, 24], weight: 1.2 }, // right torso
    { pair: [23, 25], weight: 0.9 }, // left thigh
    { pair: [24, 26], weight: 0.9 }, // right thigh
    { pair: [0, 11], weight: 0.8 }, // head-left shoulder
    { pair: [0, 12], weight: 0.8 }, // head-right shoulder
  ];

  let weightedSim = 0;
  let totalWeight = 0;

  for (const { pair: [a, b], weight } of segments) {
    if (isVis(ref[a]) && isVis(ref[b]) && isVis(live[a]) && isVis(live[b])) {
      const vRef = unitVec(ref[a], ref[b]);
      const vLive = unitVec(live[a], live[b]);
      if (vRef && vLive) {
        const dot = Math.max(-1, Math.min(1, vRef[0] * vLive[0] + vRef[1] * vLive[1]));
        // Map cosine similarity [-1, 1] -> [0, 1] with smooth human tolerance
        const segScore = Math.pow((dot + 1) / 2, 1.35);
        weightedSim += segScore * weight;
        totalWeight += weight;
      }
    }
  }

  const poseScore = totalWeight > 0 ? Math.round((weightedSim / totalWeight) * 100) : 0;

  // Framing alignment score (center & distance match)
  const refBounds = getPoseBounds(ref);
  const liveBounds = getPoseBounds(live);
  let framingScore = 75;
  let dxCenter = 0;
  let dyCenter = 0;
  let scaleRatio = 1;

  if (refBounds && liveBounds && refBounds.span > 0.05) {
    dxCenter = liveBounds.cx - refBounds.cx;
    dyCenter = liveBounds.cy - refBounds.cy;
    scaleRatio = liveBounds.span / (refBounds.span * Math.max(0.5, Math.min(2, ghostTransform.scale)));

    const centerPenalty = Math.min(1, Math.hypot(dxCenter, dyCenter) * 2.1);
    const scalePenalty = Math.min(1, Math.abs(1 - scaleRatio) * 1.15);
    framingScore = Math.round(Math.max(0, (1 - centerPenalty * 0.55 - scalePenalty * 0.45) * 100));
  }

  const overallScore = Math.round(poseScore * 0.68 + framingScore * 0.32);

  // Derive deterministic, confidence-gated human directional guidance
  let guidanceKey: PoseGuidanceKey = 'hold_pose';

  if (overallScore < 88) {
    if (scaleRatio > 1.28) {
      guidanceKey = 'step_back';
    } else if (scaleRatio < 0.74) {
      guidanceKey = 'move_closer';
    } else if (Math.abs(dxCenter) > 0.14) {
      guidanceKey = 'center_frame';
    } else if (dyCenter > 0.14) {
      guidanceKey = 'lower_camera';
    } else if (dyCenter < -0.14) {
      guidanceKey = 'raise_camera';
    } else {
      // Check arm height discrepancies when elbows/wrists are clearly visible
      const rightWristDiff =
        isVis(ref[16], 0.55) && isVis(live[16], 0.55) ? live[16].y - ref[16].y : 0;
      const leftWristDiff =
        isVis(ref[15], 0.55) && isVis(live[15], 0.55) ? live[15].y - ref[15].y : 0;

      // Shoulder slope & head alignment
      const refShoulderTilt =
        isVis(ref[11]) && isVis(ref[12]) ? ref[12].y - ref[11].y : 0;
      const liveShoulderTilt =
        isVis(live[11]) && isVis(live[12]) ? live[12].y - live[11].y : 0;

      const refHeadOffset =
        isVis(ref[0]) && isVis(ref[11]) && isVis(ref[12])
          ? ref[0].x - (ref[11].x + ref[12].x) / 2
          : 0;
      const liveHeadOffset =
        isVis(live[0]) && isVis(live[11]) && isVis(live[12])
          ? live[0].x - (live[11].x + live[12].x) / 2
          : 0;

      if (rightWristDiff > 0.12) {
        guidanceKey = 'raise_right_arm';
      } else if (rightWristDiff < -0.12) {
        guidanceKey = 'lower_right_arm';
      } else if (leftWristDiff > 0.12) {
        guidanceKey = 'raise_left_arm';
      } else if (leftWristDiff < -0.12) {
        guidanceKey = 'lower_left_arm';
      } else if (Math.abs(liveShoulderTilt - refShoulderTilt) > 0.065) {
        guidanceKey = 'lower_shoulder';
      } else if (Math.abs(liveHeadOffset - refHeadOffset) > 0.055) {
        guidanceKey = 'tilt_head';
      } else if (liveHeadOffset - refHeadOffset > 0.03) {
        guidanceKey = 'turn_left';
      } else if (liveHeadOffset - refHeadOffset < -0.03) {
        guidanceKey = 'turn_right';
      } else {
        guidanceKey = 'hold_pose';
      }
    }
  }

  return {
    overallScore,
    poseScore,
    framingScore,
    confidence: avgConfidence,
    guidanceKey,
    liveLandmarks: live,
  };
}
