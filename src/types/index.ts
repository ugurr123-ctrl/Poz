export type Language = 'tr' | 'en' | 'de' | 'fr' | 'es' | 'it';

export type AppTab = 'discover' | 'references' | 'camera' | 'albums' | 'settings';

export type AspectRatio = '3:4' | '9:16' | '4:3' | '1:1';

export type FocalLengthMm = 24 | 28 | 35 | 50 | 85;

export interface CameraPreset {
  focalMm: FocalLengthMm;
  filterId: FilterId;
  aspectRatio: AspectRatio;
  dateStamp?: boolean;
}

export interface ActiveReferenceState {
  dataUrl: string;
  name: string;
  preset?: CameraPreset;
}

export type GridMode = 'off' | 'thirds' | 'golden';

export type TimerOption = 0 | 3 | 5 | 10;

export type OverlayMode = 'ghost' | 'silhouette' | 'outline' | 'skeleton';

export type CameraQuality = 'standard' | 'high' | 'ultra';

export type CompareMode = 'side-by-side' | 'slider' | 'ghost';

export type FilterId =
  | 'original'
  | 'silver-01'
  | 'silver-02'
  | 'film-98'
  | 'noir'
  | 'classic'
  | 'soft-flash'
  | 'warm-film'
  | 'cold-film'
  | 'night-flash'
  | 'dream'
  | 'disposable'
  | 'grain'
  | 'cinema-vintage'
  | 'leica-mono'
  | 'kodak-portra'
  | 'cinestill-800'
  | 'fuji-pro'
  | 'polaroid-sx'
  | 'golden-hour';

export type DiscoverCategoryId =
  | 'for-you'
  | 'solo'
  | 'couple'
  | 'friends'
  | 'group'
  | 'cafe'
  | 'street'
  | 'vacation'
  | 'beach'
  | 'night'
  | 'mirror'
  | 'car'
  | 'seated'
  | 'standing'
  | 'closeup'
  | 'fashion'
  | 'natural'
  | 'sunset'
  | 'birthday'
  | 'special';

export interface DiscoverPose {
  id: string;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  imageUrl: string;
  categories: DiscoverCategoryId[];
  aspectClass: string;
  objectPosition?: string;
  focalNoteTr: string;
  focalNoteEn: string;
  recommendedFilter: FilterId;
  cameraSpec: string;
  preset: CameraPreset;
  isPremium?: boolean;
  collectionSlug?: string;
}

export interface ExclusivePoseCollection {
  slug: string;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  coverUrl: string;
  poseIds: string[];
  filmNote: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: number;
  favorite: boolean;
  collectionIds: string[];
  source: 'upload' | 'discover' | 'album';
  preset?: CameraPreset;
}

export interface ReferenceCollection {
  id: string;
  name: string;
  createdAt: number;
  isDefault?: boolean;
}

export interface GhostTransform {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  flipX: boolean;
  opacity: number;
  locked: boolean;
  hidden: boolean;
}

export interface PhotoEdits {
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  saturation: number; // -100 to 100
  temperature: number; // -100 to 100
  tint: number; // -100 to 100
  sharpness: number; // 0 to 100
  shadows: number; // -100 to 100
  highlights: number; // -100 to 100
  grain: number; // 0 to 100
  vignette: number; // 0 to 100
  fade: number; // 0 to 100
  lightLeak: number; // 0 to 100
  rotation: number; // 0, 90, 180, 270
  cropAspect: 'free' | AspectRatio;
  dateStamp: boolean;
  filterId: FilterId;
  filterIntensity?: number; // 0 to 100 (default 100)
}

export interface CapturedPhoto {
  id: string;
  originalDataUrl: string;
  editedDataUrl: string;
  createdAt: number;
  updatedAt: number;
  favorite: boolean;
  isEdited: boolean;
  filterId: FilterId;
  aspectRatio: AspectRatio;
  focalMm?: FocalLengthMm;
  edits: PhotoEdits;
  referenceDataUrl?: string;
  referenceName?: string;
  poseMatch?: number;
  collectionIds: string[];
}

export type PoseGuidanceKey =
  | 'turn_left'
  | 'turn_right'
  | 'raise_right_arm'
  | 'lower_right_arm'
  | 'raise_left_arm'
  | 'lower_left_arm'
  | 'tilt_head'
  | 'lower_shoulder'
  | 'step_back'
  | 'move_closer'
  | 'center_frame'
  | 'raise_camera'
  | 'lower_camera'
  | 'hold_pose'
  | 'low_confidence'
  | 'no_person';

export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface PoseMatchResult {
  overallScore: number; // 0-100
  poseScore: number; // 0-100
  framingScore: number; // 0-100
  confidence: number; // 0-1
  guidanceKey: PoseGuidanceKey;
  liveLandmarks: NormalizedLandmark[] | null;
}

export interface AppSettings {
  language: Language;
  cameraQuality: CameraQuality;
  defaultAspectRatio: AspectRatio;
  defaultGhostOpacity: number;
  shutterSound: boolean;
  haptics: boolean;
  autoCaptureThreshold: number;
  saveOriginalCopy: boolean;
  autoSaveToPhotos: boolean;
  defaultDateStamp: boolean;
  showAlbumMetadata: boolean;
  onboardingCompleted: boolean;
  premiumPreviewEnabled: boolean;
  notificationsEnabled: boolean;
  dailyPoseReminder: boolean;
  goldenHourReminder: boolean;
  reminderTime: string;
}

export interface CameraCapabilitiesInfo {
  torch: boolean;
  zoom: { min: number; max: number; step: number } | null;
  exposure: { min: number; max: number; step: number } | null;
  focus: boolean;
}

export const DEFAULT_EDITS: PhotoEdits = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  temperature: 0,
  tint: 0,
  sharpness: 0,
  shadows: 0,
  highlights: 0,
  grain: 0,
  vignette: 0,
  fade: 0,
  lightLeak: 0,
  rotation: 0,
  cropAspect: 'free',
  dateStamp: false,
  filterId: 'original',
  filterIntensity: 100,
};

export const DEFAULT_GHOST_TRANSFORM: GhostTransform = {
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  flipX: false,
  opacity: 40,
  locked: false,
  hidden: false,
};
