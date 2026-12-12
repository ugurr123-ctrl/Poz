import React, { useMemo, useState } from 'react';
import {
  Camera,
  Columns2,
  Download,
  Heart,
  Info,
  Lock,
  Share2,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { CapturedPhoto, Language, ReferenceCollection } from '../types';
import { getLocaleTag, TranslationSchema } from '../i18n/translations';
import { getFilterById } from '../filters/analogFilters';
import { usePhotoExport } from '../services/usePhotoExport';
import { isFilterPremium, PremiumFeatureKey } from '../services/premiumService';
import { ProtectedMediaGuard } from '../components/ProtectedMediaGuard';

interface AlbumsScreenProps {
  t: TranslationSchema;
  language: Language;
  isPremiumActive: boolean;
  photos: CapturedPhoto[];
  collections: ReferenceCollection[];
  showMetadata: boolean;
  onToggleMetadata: () => void;
  onToggleFavorite: (id: string) => Promise<void>;
  onDeletePhoto: (id: string) => Promise<void>;
  onEditPhoto: (photo: CapturedPhoto) => void;
  onComparePhoto: (photo: CapturedPhoto) => void;
  onUseAsReference: (photo: CapturedPhoto) => void;
  onRequirePremium: (feature: PremiumFeatureKey) => void;
  onOpenCamera: () => void;
}

type AlbumSection = 'all' | 'favorites' | 'recent' | 'edited' | 'collections';

export const AlbumsScreen: React.FC<AlbumsScreenProps> = React.memo(({
  t,
  language,
  isPremiumActive,
  photos,
  collections,
  showMetadata,
  onToggleMetadata,
  onToggleFavorite,
  onDeletePhoto,
  onEditPhoto,
  onComparePhoto,
  onUseAsReference,
  onRequirePremium,
  onOpenCamera,
}) => {
  const [section, setSection] = useState<AlbumSection>('all');
  const { exporting, exportMessage, runExport, clearExportMessage } = usePhotoExport(t);
  const [viewerPhoto, setViewerPhoto] = useState<CapturedPhoto | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isViewerLocked = Boolean(
    viewerPhoto &&
      !isPremiumActive &&
      (isFilterPremium(viewerPhoto.filterId) || viewerPhoto.edits?.dateStamp)
  );

  const filteredPhotos = useMemo(() => {
    const sorted = [...photos].sort((a, b) => b.createdAt - a.createdAt);
    switch (section) {
      case 'favorites':
        return sorted.filter((p) => p.favorite);
      case 'recent': {
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        return sorted.filter((p) => p.createdAt >= sevenDaysAgo).slice(0, 24);
      }
      case 'edited':
        return sorted.filter((p) => p.isEdited);
      case 'collections':
        return sorted.filter((p) => p.collectionIds.length > 0 || Boolean(p.referenceName));
      case 'all':
      default:
        return sorted;
    }
  }, [photos, section]);

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString(getLocaleTag(language), {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div className="min-h-full bg-[#080809] text-[#F3F4F6] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 pt-safe bg-[#080809]/92 backdrop-blur-lg border-b poz-hairline">
        <div className="max-w-2xl mx-auto h-14 px-4 flex items-center justify-between gap-2">
          <h1 className="text-base font-semibold tracking-tight truncate min-w-0">
            {t.albums.title}
          </h1>
          <button
            type="button"
            onClick={onToggleMetadata}
            className={`h-9 px-3 text-xs border flex items-center gap-1.5 shrink-0 transition ${
              showMetadata
                ? 'bg-[#292B30] text-white poz-hairline-strong'
                : 'bg-[#101012] text-[#858991] poz-hairline'
            }`}
          >
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>{t.albums.showInfo}</span>
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-5 space-y-5">
        {/* Archive Section Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
          {(['all', 'favorites', 'recent', 'edited', 'collections'] as AlbumSection[]).map(
            (sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSection(sec)}
                className={`h-9 px-3.5 text-xs whitespace-nowrap shrink-0 border transition ${
                  section === sec
                    ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                    : 'bg-[#101012] text-[#C9CDD3] poz-hairline'
                }`}
              >
                {t.albums.sections[sec]}
              </button>
            )
          )}
        </div>

        {/* Film Roll Grid */}
        {filteredPhotos.length === 0 ? (
          <div className="py-20 px-6 text-center border poz-hairline bg-[#101012]">
            <p className="text-sm font-medium text-[#E1E3E7]">{t.albums.emptyTitle}</p>
            <p className="text-xs text-[#858991] mt-1.5 max-w-xs mx-auto leading-relaxed">
              {t.albums.emptyBody}
            </p>
            {section === 'collections' && collections.length > 0 && (
              <p className="text-[11px] font-mono text-[#858991] mt-3">
                {collections.map((c) => c.name).join(' · ')}
              </p>
            )}
            <button
              type="button"
              onClick={onOpenCamera}
              className="mt-6 h-11 px-5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold inline-flex items-center gap-2"
            >
              <Camera className="w-4 h-4" />
              <span>{t.albums.openCamera}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredPhotos.map((photo) => {
              const filterName = getFilterById(photo.filterId).name;
              return (
                <article
                  key={photo.id}
                  onClick={() => { clearExportMessage(); setViewerPhoto(photo); }}
                  className="poz-card-perf group relative bg-[#101012] border poz-hairline overflow-hidden cursor-pointer"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#080809]">
                    <img
                      src={photo.editedDataUrl}
                      alt={formatDate(photo.createdAt)}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 will-change-transform group-hover:scale-[1.03]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void onToggleFavorite(photo.id);
                    }}
                    aria-label={t.common.favorites}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#080809]/65 backdrop-blur-sm flex items-center justify-center"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        photo.favorite ? 'fill-white text-white' : 'text-[#C9CDD3]'
                      }`}
                    />
                  </button>

                  {showMetadata && (
                    <div className="p-2.5 border-t poz-hairline bg-[#101012]">
                      <div className="flex items-center justify-between gap-1.5 font-mono text-[10px] text-[#C9CDD3] tabular-nums">
                        <span className="truncate">{formatDate(photo.createdAt)}</span>
                        <span className="truncate shrink-0 max-w-[54%] text-right">
                          {photo.focalMm ? `${photo.focalMm}mm · ` : ''}
                          {filterName}
                        </span>
                      </div>
                      {typeof photo.poseMatch === 'number' && (
                        <div className="font-mono text-[10px] text-[#858991] mt-0.5 tabular-nums truncate">
                          {t.albums.poseScoreLabel} · {photo.poseMatch}%
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* FULL PHOTO LIGHTBOX VIEWER */}
      {viewerPhoto && (
        <div className="fixed inset-0 z-50 bg-[#080809] flex flex-col overflow-hidden">
          <div className="pt-safe px-4 h-14 max-w-2xl mx-auto w-full flex items-center justify-between gap-2 border-b poz-hairline">
            <div className="font-mono text-xs text-[#C9CDD3] tabular-nums min-w-0 truncate">
              {formatDate(viewerPhoto.createdAt)}
              {viewerPhoto.focalMm ? ` · ${viewerPhoto.focalMm}mm` : ''} ·{' '}
              {getFilterById(viewerPhoto.filterId).name}
              {typeof viewerPhoto.poseMatch === 'number' ? ` · ${viewerPhoto.poseMatch}%` : ''}
            </div>
            <button
              type="button"
              onClick={() => { clearExportMessage(); setViewerPhoto(null); }}
              aria-label={t.common.close}
              className="w-10 h-10 flex items-center justify-center text-[#C9CDD3] hover:text-white shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <ProtectedMediaGuard
            active={isViewerLocked}
            showPatternOverlay={true}
            bannerText={t.premium.previewBanner}
            unlockLabel={t.premium.previewUnlockCta}
            shieldTitle={t.premium.shieldTitle}
            shieldBody={t.premium.shieldBody}
            onUnlock={() => onRequirePremium('advanced_filters')}
            className="flex-1 flex items-center justify-center p-4 overflow-hidden"
          >
            <img
              src={viewerPhoto.editedDataUrl}
              alt="Captured photograph"
              referrerPolicy="no-referrer"
              draggable={!isViewerLocked}
              onContextMenu={(e) => {
                if (isViewerLocked) e.preventDefault();
              }}
              className={`max-w-full max-h-full object-contain border poz-hairline ${
                isViewerLocked ? 'pointer-events-none select-none' : ''
              }`}
            />
          </ProtectedMediaGuard>

          {/* Action Bar */}
          <div className="border-t poz-hairline bg-[#101012] pb-safe">
            <div className="p-3.5 max-w-2xl mx-auto w-full space-y-2.5">
              {exportMessage && <p role="status" className="text-xs text-[#E1E3E7]">{exportMessage}</p>}
              <div className="grid grid-cols-5 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onEditPhoto(viewerPhoto);
                    clearExportMessage();
                    setViewerPhoto(null);
                  }}
                  className="h-12 px-0.5 bg-[#080809] border poz-hairline flex flex-col items-center justify-center gap-1 text-[#E1E3E7] min-w-0"
                >
                  <Sliders className="w-4 h-4 shrink-0" />
                  <span className="text-[9px] sm:text-[10px] max-w-full truncate">
                    {t.common.edit}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!viewerPhoto.referenceDataUrl || exporting}
                  onClick={() => {
                    if (isViewerLocked) {
                      onRequirePremium('advanced_filters');
                      return;
                    }
                    onComparePhoto(viewerPhoto);
                    clearExportMessage();
                    setViewerPhoto(null);
                  }}
                  className="h-12 px-0.5 bg-[#080809] border poz-hairline flex flex-col items-center justify-center gap-1 text-[#E1E3E7] disabled:text-[#414349] min-w-0"
                >
                  <Columns2 className="w-4 h-4 shrink-0" />
                  <span className="text-[9px] sm:text-[10px] max-w-full truncate">
                    {t.editor.compare}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await onToggleFavorite(viewerPhoto.id);
                    setViewerPhoto({ ...viewerPhoto, favorite: !viewerPhoto.favorite });
                  }}
                  className="h-12 px-0.5 bg-[#080809] border poz-hairline flex flex-col items-center justify-center gap-1 text-[#E1E3E7] min-w-0"
                >
                  <Heart
                    className={`w-4 h-4 shrink-0 ${viewerPhoto.favorite ? 'fill-white text-white' : ''}`}
                  />
                  <span className="text-[9px] sm:text-[10px] max-w-full truncate">
                    {t.common.favorites}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => {
                    if (isViewerLocked) {
                      onRequirePremium('advanced_filters');
                      return;
                    }
                    void runExport('share', () => viewerPhoto.editedDataUrl, `Pozora_${viewerPhoto.id}.jpg`);
                  }}
                  className="h-12 px-0.5 bg-[#080809] border poz-hairline flex flex-col items-center justify-center gap-1 text-[#E1E3E7] min-w-0"
                >
                  {isViewerLocked ? (
                    <Lock className="w-4 h-4 text-[#858991] shrink-0" />
                  ) : (
                    <Share2 className="w-4 h-4 shrink-0" />
                  )}
                  <span className="text-[9px] sm:text-[10px] max-w-full truncate">
                    {t.common.share}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(viewerPhoto.id)}
                  className="h-12 px-0.5 bg-[#080809] border poz-hairline flex flex-col items-center justify-center gap-1 text-[#858991] hover:text-white min-w-0"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span className="text-[9px] sm:text-[10px] max-w-full truncate">
                    {t.common.delete}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUseAsReference(viewerPhoto);
                    clearExportMessage();
                    setViewerPhoto(null);
                  }}
                  className="h-10 px-2 border poz-hairline bg-[#080809] text-xs text-[#E1E3E7] flex items-center justify-center gap-1.5 min-w-0"
                >
                  <Camera className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.albums.useAsReference}</span>
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => {
                    if (isViewerLocked) {
                      onRequirePremium('advanced_filters');
                      return;
                    }
                    void runExport('download', () => viewerPhoto.editedDataUrl, `Pozora_${viewerPhoto.id}.jpg`);
                  }}
                  className={`h-10 px-2 text-xs font-semibold flex items-center justify-center gap-1.5 min-w-0 ${
                    isViewerLocked
                      ? 'bg-[#292B30] text-[#E1E3E7] border poz-hairline-strong'
                      : 'bg-[#E1E3E7] text-[#080809]'
                  }`}
                >
                  {isViewerLocked ? (
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Download className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">
                    {isViewerLocked ? 'Pozora Premium' : t.albums.saveToDevice}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-[#080809]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#101012] border poz-hairline-strong p-5 space-y-4">
            <p className="text-sm text-[#E1E3E7]">{t.albums.deleteConfirm}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="h-10 px-4 text-xs text-[#858991]"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeletePhoto(confirmDeleteId);
                  setConfirmDeleteId(null);
                  clearExportMessage();
                  setViewerPhoto(null);
                }}
                className="h-10 px-5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold"
              >
                {t.common.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
