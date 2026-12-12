import React, { useState } from 'react';
import { ChevronLeft, Download, Share2 } from 'lucide-react';
import { CapturedPhoto, CompareMode } from '../types';
import { TranslationSchema } from '../i18n/translations';
import { renderComparisonTemplate } from '../filters/analogFilters';
import { downloadDataUrl, shareImageDataUrl } from '../services/platformService';

interface PhotoCompareModalProps {
  photo: CapturedPhoto;
  t: TranslationSchema;
  onClose: () => void;
}

export const PhotoCompareModal: React.FC<PhotoCompareModalProps> = ({
  photo,
  t,
  onClose,
}) => {
  const [mode, setMode] = useState<CompareMode>('slider');
  const [sliderPos, setSliderPos] = useState(50);
  const [ghostOpacity, setGhostOpacity] = useState(45);
  const [includeBrandMark, setIncludeBrandMark] = useState(false);
  const [exporting, setExporting] = useState(false);

  const refUrl = photo.referenceDataUrl;

  const handleExport = async (action: 'download' | 'share') => {
    if (!refUrl) return;
    setExporting(true);
    try {
      const compositeUrl = await renderComparisonTemplate(
        refUrl,
        photo.editedDataUrl,
        { refLabel: t.compare.reference, capLabel: t.compare.captured },
        includeBrandMark
      );
      const filename = `POZ_Compare_${Date.now()}.jpg`;
      if (action === 'download') {
        downloadDataUrl(compositeUrl, filename);
      } else {
        await shareImageDataUrl(compositeUrl, filename, 'POZ');
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#080809] text-[#F3F4F6] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="pt-safe border-b poz-hairline bg-[#080809]">
        <div className="h-14 px-3 max-w-2xl mx-auto w-full flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#C9CDD3] hover:text-white"
            aria-label={t.common.back}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-semibold tracking-wide">{t.compare.title}</span>
          <div className="w-11" />
        </div>
      </header>

      {/* Main Comparison Stage */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 overflow-hidden max-w-2xl mx-auto w-full">
        {!refUrl ? (
          <p className="text-sm text-[#858991]">{t.compare.noReference}</p>
        ) : (
          <>
            {/* Mode Switcher */}
            <div className="w-full grid grid-cols-3 border poz-hairline bg-[#101012] p-1 mb-4">
              {(['side-by-side', 'slider', 'ghost'] as CompareMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`h-9 px-1.5 text-xs font-medium min-w-0 truncate transition ${
                    mode === m ? 'bg-[#E1E3E7] text-[#080809] font-semibold' : 'text-[#858991]'
                  }`}
                >
                  {m === 'side-by-side'
                    ? t.compare.sideBySide
                    : m === 'slider'
                      ? t.compare.slider
                      : t.compare.ghost}
                </button>
              ))}
            </div>

            {/* Mode 1: Side by Side */}
            {mode === 'side-by-side' && (
              <div className="w-full flex-1 grid grid-cols-2 gap-2.5 min-h-0">
                <div className="flex flex-col min-h-0">
                  <span className="text-[11px] font-mono text-[#858991] mb-1.5">
                    {t.compare.reference}
                  </span>
                  <div className="flex-1 overflow-hidden border poz-hairline bg-[#101012]">
                    <img
                      src={refUrl}
                      alt={t.compare.reference}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="flex flex-col min-h-0">
                  <span className="text-[11px] font-mono text-[#858991] mb-1.5">
                    {t.compare.captured}
                  </span>
                  <div className="flex-1 overflow-hidden border poz-hairline bg-[#101012]">
                    <img
                      src={photo.editedDataUrl}
                      alt={t.compare.captured}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Mode 2: Interactive Swipe Slider */}
            {mode === 'slider' && (
              <div className="relative w-full flex-1 min-h-0 max-h-[60vh] border poz-hairline bg-[#101012] overflow-hidden select-none">
                <img
                  src={photo.editedDataUrl}
                  alt={t.compare.captured}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-contain"
                />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src={refUrl}
                    alt={t.compare.reference}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                {/* Thin Silver Divider Line */}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-px bg-white shadow-[0_0_8px_rgba(0,0,0,0.9)]"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full poz-metal-bg border border-[#080809] flex items-center justify-center">
                    <span className="text-[10px] font-mono text-[#080809]">⇄</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label={t.compare.slider}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                />
                <div className="pointer-events-none absolute top-2.5 left-3 font-mono text-[10px] bg-[#080809]/75 px-2 py-0.5 text-[#E1E3E7]">
                  {t.compare.reference}
                </div>
                <div className="pointer-events-none absolute top-2.5 right-3 font-mono text-[10px] bg-[#080809]/75 px-2 py-0.5 text-[#E1E3E7]">
                  {t.compare.captured}
                </div>
              </div>
            )}

            {/* Mode 3: Ghost Overlay Comparison */}
            {mode === 'ghost' && (
              <div className="w-full flex-1 flex flex-col min-h-0">
                <div className="relative flex-1 min-h-0 max-h-[54vh] border poz-hairline bg-[#101012] overflow-hidden">
                  <img
                    src={photo.editedDataUrl}
                    alt={t.compare.captured}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                  <img
                    src={refUrl}
                    alt={t.compare.reference}
                    referrerPolicy="no-referrer"
                    style={{ opacity: ghostOpacity / 100 }}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <span className="font-mono text-[11px] text-[#858991] uppercase">
                    {t.camera.opacity}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={ghostOpacity}
                    onChange={(e) => setGhostOpacity(Number(e.target.value))}
                    className="poz-slider flex-1"
                  />
                  <span className="font-mono text-xs tabular-nums text-[#E1E3E7] w-10 text-right">
                    {ghostOpacity}%
                  </span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Share & Optional POZ Brand Mark Footer */}
      {refUrl && (
        <div className="border-t poz-hairline bg-[#101012] pb-safe">
          <div className="p-4 max-w-2xl mx-auto w-full space-y-3">
            <label className="flex items-center justify-between gap-3 text-xs text-[#C9CDD3] cursor-pointer">
              <span className="min-w-0 leading-snug">{t.compare.includeBrandMark}</span>
              <input
                type="checkbox"
                checked={includeBrandMark}
                onChange={(e) => setIncludeBrandMark(e.target.checked)}
                className="accent-[#E1E3E7] w-4 h-4 shrink-0"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport('download')}
                className="h-11 px-2 border poz-hairline bg-[#080809] text-xs font-medium text-[#E1E3E7] flex items-center justify-center gap-1.5 min-w-0 active:scale-[0.98]"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.compare.exportTemplate}</span>
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport('share')}
                className="h-11 px-2 bg-[#E1E3E7] text-[#080809] text-xs font-semibold flex items-center justify-center gap-1.5 min-w-0 active:scale-[0.98]"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.compare.shareComparison}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
