import { AutoSavePhotosToggle } from '../components/AutoSavePhotosToggle';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Columns2,
  Crop,
  Download,
  Lock,
  Redo2,
  RotateCcw,
  RotateCw,
  Share2,
  Sliders,
  Undo2,
} from 'lucide-react';
import {
  AspectRatio,
  CapturedPhoto,
  DEFAULT_EDITS,
  FilterId,
  PhotoEdits,
} from '../types';
import { TranslationSchema } from '../i18n/translations';
import {
  ANALOG_FILTERS,
  renderProcessedPhoto,
} from '../filters/analogFilters';
import { usePhotoExport } from '../services/usePhotoExport';
import { Capacitor } from '@capacitor/core';
import {
  isEditorToolPremium,
  isFilterPremium,
  PremiumFeatureKey,
} from '../services/premiumService';
import { ProtectedMediaGuard } from '../components/ProtectedMediaGuard';

interface PhotoEditorScreenProps {
  photo: CapturedPhoto;
  t: TranslationSchema;
  isPremiumActive: boolean;
  autoSaveToPhotos: boolean;
  onAutoSaveChange: (enabled: boolean) => void;
  onSaveUpdate: (updated: CapturedPhoto) => Promise<void>;
  onSaveCopy: (copy: CapturedPhoto) => Promise<void>;
  onOpenCompare: (photo: CapturedPhoto) => void;
  onRequirePremium: (feature: PremiumFeatureKey) => void;
  onClose: () => void;
}

type AdjustmentKey =
  | 'brightness'
  | 'contrast'
  | 'saturation'
  | 'temperature'
  | 'tint'
  | 'sharpness'
  | 'shadows'
  | 'highlights'
  | 'grain'
  | 'vignette'
  | 'fade'
  | 'lightLeak';

interface ToolDef {
  key: AdjustmentKey;
  min: number;
  max: number;
}

const ADJUSTMENT_TOOLS: ToolDef[] = [
  { key: 'brightness', min: -100, max: 100 },
  { key: 'contrast', min: -100, max: 100 },
  { key: 'saturation', min: -100, max: 100 },
  { key: 'temperature', min: -100, max: 100 },
  { key: 'tint', min: -100, max: 100 },
  { key: 'sharpness', min: 0, max: 100 },
  { key: 'shadows', min: -100, max: 100 },
  { key: 'highlights', min: -100, max: 100 },
  { key: 'grain', min: 0, max: 100 },
  { key: 'vignette', min: 0, max: 100 },
  { key: 'fade', min: 0, max: 100 },
  { key: 'lightLeak', min: 0, max: 100 },
];

const CROP_OPTIONS: Array<'free' | AspectRatio> = ['free', '3:4', '4:3', '1:1', '9:16'];

export const PhotoEditorScreen: React.FC<PhotoEditorScreenProps> = ({
  photo,
  t,
  isPremiumActive,
  autoSaveToPhotos,
  onAutoSaveChange,
  onSaveUpdate,
  onSaveCopy,
  onOpenCompare,
  onRequirePremium,
  onClose,
}) => {
  const [history, setHistory] = useState<PhotoEdits[]>([photo.edits ?? { ...DEFAULT_EDITS }]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'filters' | 'adjust' | 'crop'>('filters');
  const [selectedTool, setSelectedTool] = useState<AdjustmentKey>('brightness');
  const [previewUrl, setPreviewUrl] = useState<string>(photo.editedDataUrl);
  const [rendering, setRendering] = useState(false);
  const { exporting, exportMessage, runExport, clearExportMessage } = usePhotoExport(t);
  const isIOS = Capacitor.getPlatform() === 'ios';
  const deviceSaveLabel = isIOS ? t.albums.saveToDevice : t.common.download;
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const sourceImgRef = useRef<HTMLImageElement | null>(null);
  const edits = history[historyIdx];

  const hasLockedPremiumEdits = useMemo(() => {
    if (isPremiumActive) return false;
    if (isFilterPremium(edits.filterId)) return true;
    if (edits.dateStamp) return true;
    return ADJUSTMENT_TOOLS.some(
      (tool) => isEditorToolPremium(tool.key) && edits[tool.key] !== 0
    );
  }, [isPremiumActive, edits]);

  const lockedFeatureKey: PremiumFeatureKey = useMemo(() => {
    if (isFilterPremium(edits.filterId)) return 'advanced_filters';
    return 'advanced_editor';
  }, [edits.filterId]);

  const pushEdits = (next: PhotoEdits) => {
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIdx + 1);
      return [...sliced, next];
    });
    setHistoryIdx((i) => i + 1);
  };

  const clearLockedPremiumEdits = () => {
    const cleaned: PhotoEdits = {
      ...edits,
      filterId: isFilterPremium(edits.filterId) ? 'original' : edits.filterId,
      dateStamp: false,
      temperature: 0,
      tint: 0,
      sharpness: 0,
      shadows: 0,
      highlights: 0,
      grain: 0,
      vignette: 0,
      fade: 0,
      lightLeak: 0,
    };
    pushEdits(cleaned);
  };

  // Load original image once for non-destructive studio re-rendering
  useEffect(() => {
    sourceImgRef.current = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      sourceImgRef.current = img;
      try {
        const rendered = renderProcessedPhoto(img, edits, {
          maxDimension: 1200,
          date: new Date(photo.createdAt),
          protectedPreviewLabel: hasLockedPremiumEdits ? 'Pozora PRO · PREVIEW' : undefined,
        });
        setPreviewUrl(rendered);
      } catch {
        setPreviewUrl(photo.editedDataUrl);
      }
    };
    img.src = photo.originalDataUrl;
    return () => { img.onload = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo.originalDataUrl]);

  // Debounced preview render on adjustment or entitlement changes
  useEffect(() => {
    const img = sourceImgRef.current;
    if (!img) return;
    setRendering(true);
    const id = window.setTimeout(() => {
      try {
        const rendered = renderProcessedPhoto(img, edits, {
          maxDimension: 1200,
          date: new Date(photo.createdAt),
          protectedPreviewLabel: hasLockedPremiumEdits ? 'Pozora PRO · PREVIEW' : undefined,
        });
        setPreviewUrl(rendered);
      } catch {
        // Retain previous preview
      } finally {
        setRendering(false);
      }
    }, 65);
    return () => window.clearTimeout(id);
  }, [edits, photo.createdAt, hasLockedPremiumEdits]);

  const activeToolDef = useMemo(
    () => ADJUSTMENT_TOOLS.find((tool) => tool.key === selectedTool) ?? ADJUSTMENT_TOOLS[0],
    [selectedTool]
  );

  const renderFullResolution = (): string => {
    const img = sourceImgRef.current;
    if (!img) return previewUrl;
    return renderProcessedPhoto(img, edits, {
      maxDimension: 2048,
      date: new Date(photo.createdAt),
    });
  };

  const handleSave = async (asCopy: boolean) => {
    if (hasLockedPremiumEdits) {
      onRequirePremium(lockedFeatureKey);
      return;
    }
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    clearExportMessage();
    setSavedToast(null);
    try {
      const fullUrl = renderFullResolution();
      const now = Date.now();
      if (asCopy) {
        const copy: CapturedPhoto = {
          ...photo,
          id: `poz-copy-${now}-${Math.random().toString(36).slice(2, 6)}`,
          editedDataUrl: fullUrl,
          updatedAt: now,
          createdAt: now,
          isEdited: true,
          filterId: edits.filterId,
          edits: { ...edits },
        };
        await onSaveCopy(copy);
      } else {
        const updated: CapturedPhoto = {
          ...photo,
          editedDataUrl: fullUrl,
          updatedAt: now,
          isEdited: true,
          filterId: edits.filterId,
          edits: { ...edits },
        };
        await onSaveUpdate(updated);
      }
      setSavedToast(t.common.saved);
    } catch {
      setSavedToast(t.common.localPhotoSaveFailed);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const handleExport = async (mode: 'download' | 'share') => {
    if (hasLockedPremiumEdits) {
      onRequirePremium(lockedFeatureKey);
      return;
    }
    const filename = `Pozora_${new Date(photo.createdAt).toISOString().slice(0, 10)}.jpg`;
    setSavedToast(null);
    await runExport(mode, renderFullResolution, filename);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#080809] text-[#F3F4F6] flex flex-col overflow-hidden">
      {/* Studio Top Bar */}
      <header className="pt-safe border-b poz-hairline bg-[#080809]/95 backdrop-blur-md">
        <div className="h-14 px-2.5 sm:px-3 max-w-2xl mx-auto w-full flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={onClose}
            className="min-w-[38px] sm:min-w-[44px] min-h-[44px] flex items-center justify-center text-[#C9CDD3] hover:text-white shrink-0"
            aria-label={t.common.back}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              type="button"
              disabled={historyIdx <= 0}
              onClick={() => setHistoryIdx((i) => Math.max(0, i - 1))}
              className="min-w-[36px] sm:min-w-[40px] min-h-[40px] flex items-center justify-center text-[#C9CDD3] disabled:text-[#414349]"
              aria-label={t.editor.undo}
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={historyIdx >= history.length - 1}
              onClick={() => setHistoryIdx((i) => Math.min(history.length - 1, i + 1))}
              className="min-w-[36px] sm:min-w-[40px] min-h-[40px] flex items-center justify-center text-[#C9CDD3] disabled:text-[#414349]"
              aria-label={t.editor.redo}
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => pushEdits({ ...DEFAULT_EDITS })}
              className="min-w-[36px] sm:min-w-[40px] min-h-[40px] flex items-center justify-center text-[#858991] hover:text-white"
              aria-label={t.editor.resetAll}
              title={t.editor.resetAll}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {photo.referenceDataUrl && (
              <button
                type="button"
                onClick={() => {
                  if (hasLockedPremiumEdits) {
                    onRequirePremium(lockedFeatureKey);
                    return;
                  }
                  onOpenCompare({
                    ...photo,
                    editedDataUrl: previewUrl,
                    edits,
                  });
                }}
                aria-label={t.editor.compare}
                className={`h-9 px-2.5 border poz-hairline text-xs flex items-center gap-1.5 transition shrink-0 ${
                  hasLockedPremiumEdits
                    ? 'text-[#858991] hover:text-[#C9CDD3]'
                    : 'text-[#E1E3E7] hover:border-[#858991]'
                }`}
              >
                {hasLockedPremiumEdits ? (
                  <Lock className="w-3 h-3 shrink-0" />
                ) : (
                  <Columns2 className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="hidden sm:inline">{t.editor.compare}</span>
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(false)}
              className={`h-9 px-3 sm:px-3.5 text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition shrink-0 ${
                hasLockedPremiumEdits
                  ? 'bg-[#292B30] text-[#E1E3E7] border poz-hairline-strong'
                  : 'bg-[#E1E3E7] text-[#080809]'
              }`}
            >
              {hasLockedPremiumEdits ? (
                <Lock className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Check className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="max-w-[96px] truncate">
                {hasLockedPremiumEdits ? 'PRO' : t.common.save}
              </span>
            </button>
          </div>
        </div>
      </header>

      {isIOS && <div className="shrink-0 border-b poz-hairline bg-[#101012]">
        <div className="mx-auto max-w-2xl">
          <button type="button" disabled={exporting} onClick={() => void handleExport('download')}
            className="mx-4 mt-2 flex min-h-11 w-[calc(100%-2rem)] items-center justify-center gap-2 bg-[#E1E3E7] px-3 text-sm font-semibold text-[#080809] disabled:opacity-50">
            {hasLockedPremiumEdits ? <Lock size={16} /> : <Download size={16} />}
            {deviceSaveLabel}
          </button>
          <AutoSavePhotosToggle t={t} enabled={autoSaveToPhotos} onChange={onAutoSaveChange} />
        </div>
      </div>}

      {/* Main Photo Canvas with Anti-Screenshot & Anti-Save Protection for Locked Premium Effects */}
      <ProtectedMediaGuard
        active={hasLockedPremiumEdits}
        showPatternOverlay={false}
        bannerText={t.premium.previewBanner}
        unlockLabel={t.premium.previewUnlockCta}
        clearLabel={t.premium.previewClearCta}
        shieldTitle={t.premium.shieldTitle}
        shieldBody={t.premium.shieldBody}
        onUnlock={() => onRequirePremium(lockedFeatureKey)}
        onClearEffect={clearLockedPremiumEdits}
        className="flex-1 flex items-center justify-center p-4 overflow-hidden bg-[#080809]"
      >
        <img
          src={previewUrl}
          alt="Editing preview"
          referrerPolicy="no-referrer"
          draggable={!hasLockedPremiumEdits}
          onContextMenu={(e) => {
            if (hasLockedPremiumEdits) e.preventDefault();
          }}
          className={`max-w-full max-h-full object-contain border poz-hairline transition-opacity duration-150 ${
            rendering ? 'opacity-85' : 'opacity-100'
          } ${hasLockedPremiumEdits ? 'pointer-events-none select-none' : ''}`}
        />

        {(exportMessage || savedToast) && (
          <div role="status" className="absolute top-5 max-w-[90%] left-1/2 -translate-x-1/2 px-4 py-2 bg-[#E1E3E7] text-[#080809] text-xs font-semibold">
            {exportMessage || savedToast}
          </div>
        )}
      </ProtectedMediaGuard>

      {/* Studio Bottom Controls */}
      <div className="border-t poz-hairline bg-[#101012] pb-safe">
        <div className="max-w-2xl mx-auto w-full">
          {/* Active Tool Panel */}
          <div className="px-4 py-3.5 min-h-[124px] flex flex-col justify-center">
            {activeTab === 'filters' && (
              <div className="space-y-2.5">
                {edits.filterId !== 'original' && (
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[10px] tracking-wider uppercase text-[#858991] shrink-0">
                      {ANALOG_FILTERS.find((f) => f.id === edits.filterId)?.name}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={edits.filterIntensity ?? 100}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setHistory((prev) => {
                          const copy = [...prev];
                          copy[historyIdx] = { ...copy[historyIdx], filterIntensity: val };
                          return copy;
                        });
                      }}
                      onPointerUp={() => pushEdits({ ...edits })}
                      className="poz-slider flex-1"
                    />
                    <span className="font-mono text-[11px] tabular-nums text-[#E1E3E7] w-9 text-right shrink-0">
                      {edits.filterIntensity ?? 100}%
                    </span>
                  </div>
                )}
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
                  {ANALOG_FILTERS.map((f) => {
                    const selected = edits.filterId === f.id;
                    const locked = isFilterPremium(f.id) && !isPremiumActive;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          pushEdits({
                            ...edits,
                            filterId: f.id as FilterId,
                            filterIntensity:
                              edits.filterId === f.id ? (edits.filterIntensity ?? 100) : 100,
                          });
                        }}
                        className="shrink-0 flex flex-col items-center gap-1.5"
                      >
                        <div
                          className={`relative w-14 h-16 overflow-hidden border ${
                            selected ? 'border-white' : 'poz-hairline opacity-70'
                          }`}
                        >
                          <img
                            src={photo.originalDataUrl}
                            alt={f.name}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            className="w-full h-full object-cover"
                            style={{ filter: f.cssFilter }}
                          />
                          {locked && (
                            <span className="absolute top-1 right-1 w-4 h-4 bg-[#080809]/85 flex items-center justify-center">
                              <Lock className="w-2.5 h-2.5 text-[#E1E3E7]" />
                            </span>
                          )}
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

            {activeTab === 'adjust' && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#C9CDD3] w-24 truncate">
                    {t.editor.tools[selectedTool]}
                  </span>
                  <input
                    type="range"
                    min={activeToolDef.min}
                    max={activeToolDef.max}
                    value={edits[selectedTool]}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      // Update current tip smoothly without flooding history on every tick
                      setHistory((prev) => {
                        const copy = [...prev];
                        copy[historyIdx] = { ...copy[historyIdx], [selectedTool]: val };
                        return copy;
                      });
                    }}
                    onPointerUp={() => pushEdits({ ...edits })}
                    className="poz-slider flex-1"
                  />
                  <span className="font-mono text-xs tabular-nums text-[#E1E3E7] w-10 text-right">
                    {edits[selectedTool]}
                  </span>
                </div>

                <div className="flex gap-2 overflow-x-auto no-scrollbar pt-1">
                  {ADJUSTMENT_TOOLS.map((tool) => {
                    const active = selectedTool === tool.key;
                    const nonZero = edits[tool.key] !== 0;
                    const locked = isEditorToolPremium(tool.key) && !isPremiumActive;
                    return (
                      <button
                        key={tool.key}
                        type="button"
                        onClick={() => {
                          setSelectedTool(tool.key);
                        }}
                        className={`px-3 py-2 text-xs whitespace-nowrap border inline-flex items-center gap-1.5 transition ${
                          active
                            ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                            : nonZero
                              ? 'bg-[#292B30] text-white poz-hairline-strong'
                              : 'bg-[#080809] text-[#858991] poz-hairline'
                        }`}
                      >
                        <span>{t.editor.tools[tool.key]}</span>
                        {locked && <Lock className="w-2.5 h-2.5 text-[#858991]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'crop' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {CROP_OPTIONS.map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => pushEdits({ ...edits, cropAspect: ratio })}
                      className={`h-9 px-3.5 font-mono text-xs border whitespace-nowrap ${
                        edits.cropAspect === ratio
                          ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                          : 'bg-[#080809] text-[#C9CDD3] poz-hairline'
                      }`}
                    >
                      {ratio === 'free' ? t.common.all : ratio}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      pushEdits({ ...edits, rotation: (edits.rotation + 90) % 360 })
                    }
                    className="h-10 px-3 border poz-hairline bg-[#080809] text-xs text-[#E1E3E7] flex items-center gap-1.5"
                  >
                    <RotateCw className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.editor.tools.rotate}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      pushEdits({ ...edits, dateStamp: !edits.dateStamp });
                    }}
                    className={`h-10 px-3 border text-xs font-mono inline-flex items-center gap-1.5 ${
                      edits.dateStamp
                        ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                        : 'bg-[#080809] text-[#C9CDD3] poz-hairline'
                    }`}
                  >
                    <span>{t.editor.dateStamp}</span>
                    {!isPremiumActive && <Lock className="w-3 h-3 text-[#858991] shrink-0" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Studio Mode Tabs + Copy/Export Row (2-row mobile-safe dock) */}
          <div className="border-t poz-hairline px-3 py-2 space-y-2">
            <div className="grid grid-cols-3 gap-1 bg-[#080809] border poz-hairline p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab('filters')}
                className={`h-9 px-2 text-xs font-medium flex items-center justify-center min-w-0 transition ${
                  activeTab === 'filters' ? 'text-white bg-[#292B30]' : 'text-[#858991]'
                }`}
              >
                <span className="truncate">{t.editor.filters}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('adjust')}
                className={`h-9 px-2 text-xs font-medium flex items-center justify-center gap-1.5 min-w-0 transition ${
                  activeTab === 'adjust' ? 'text-white bg-[#292B30]' : 'text-[#858991]'
                }`}
              >
                <Sliders className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.editor.adjust}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('crop')}
                className={`h-9 px-2 text-xs font-medium flex items-center justify-center gap-1.5 min-w-0 transition ${
                  activeTab === 'crop' ? 'text-white bg-[#292B30]' : 'text-[#858991]'
                }`}
              >
                <Crop className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.editor.crop}</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave(true)}
                className={`flex-1 h-9 px-3 text-[11px] border poz-hairline bg-[#080809] inline-flex items-center justify-center gap-1.5 min-w-0 transition ${
                  hasLockedPremiumEdits
                    ? 'text-[#858991] hover:text-[#C9CDD3]'
                    : 'text-[#C9CDD3] hover:text-white'
                }`}
              >
                {hasLockedPremiumEdits && <Lock className="w-3 h-3 shrink-0" />}
                <span className="truncate">{t.editor.saveCopy}</span>
              </button>
              {!isIOS && (
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport('download')}
                aria-label={deviceSaveLabel}
                className={`h-9 px-3 border poz-hairline bg-[#080809] flex items-center justify-center gap-1.5 text-[11px] shrink-0 transition ${
                  hasLockedPremiumEdits
                    ? 'text-[#858991] hover:text-[#C9CDD3]'
                    : 'text-[#C9CDD3] hover:text-white'
                }`}
              >
                {hasLockedPremiumEdits ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">{deviceSaveLabel}</span>
              </button>
              )}
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport('share')}
                aria-label={t.common.share}
                className={`h-9 px-3 border poz-hairline bg-[#080809] flex items-center justify-center gap-1.5 text-[11px] shrink-0 transition ${
                  hasLockedPremiumEdits
                    ? 'text-[#858991] hover:text-[#C9CDD3]'
                    : 'text-[#C9CDD3] hover:text-white'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.common.share}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
