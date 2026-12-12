import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  FolderPlus,
  Heart,
  ImagePlus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { CameraPreset, ReferenceCollection, ReferenceItem } from '../types';
import { TranslationSchema } from '../i18n/translations';
import { getFilterById } from '../filters/analogFilters';
import { readImageFileOptimized } from '../services/platformService';

interface ReferencesScreenProps {
  t: TranslationSchema;
  references: ReferenceItem[];
  collections: ReferenceCollection[];
  onAddReferences: (
    items: Array<{ dataUrl: string; name: string; preset?: CameraPreset }>,
    collectionId?: string
  ) => Promise<void>;
  onToggleFavorite: (id: string) => Promise<void>;
  onDeleteReference: (id: string) => Promise<void>;
  onAssignCollections: (refId: string, collectionIds: string[]) => Promise<void>;
  onCreateCollection: (name: string) => Promise<void>;
  onRenameCollection: (id: string, name: string) => Promise<void>;
  onDeleteCollection: (id: string) => Promise<void>;
  onOpenInCamera: (dataUrl: string, name: string, preset?: CameraPreset) => void;
}

export const ReferencesScreen: React.FC<ReferencesScreenProps> = React.memo(({
  t,
  references,
  collections,
  onAddReferences,
  onToggleFavorite,
  onDeleteReference,
  onAssignCollections,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onOpenInCamera,
}) => {
  const [filter, setFilter] = useState<'all' | 'favorites' | string>('all');
  const [selectedRef, setSelectedRef] = useState<ReferenceItem | null>(null);
  const [creatingCol, setCreatingCol] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [renamingCol, setRenamingCol] = useState<ReferenceCollection | null>(null);
  const [renameText, setRenameText] = useState('');
  const [deletingRefId, setDeletingRefId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredRefs = useMemo(() => {
    if (filter === 'all') return references;
    if (filter === 'favorites') return references.filter((r) => r.favorite);
    return references.filter((r) => r.collectionIds.includes(filter));
  }, [references, filter]);

  const activeCollection = useMemo(
    () => collections.find((c) => c.id === filter) ?? null,
    [collections, filter]
  );

  const handleMultiFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    try {
      const processed: Array<{ dataUrl: string; name: string }> = [];
      for (const file of files) {
        const dataUrl = await readImageFileOptimized(file, 1600);
        processed.push({
          dataUrl,
          name: file.name.replace(/\.[^.]+$/, '') || t.compare.reference,
        });
      }
      const targetCol =
        filter !== 'all' && filter !== 'favorites' ? filter : undefined;
      await onAddReferences(processed, targetCol);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-full bg-[#080809] text-[#F3F4F6] pb-24">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleMultiFileUpload}
      />

      {/* Sticky Header */}
      <header className="sticky top-0 z-20 pt-safe bg-[#080809]/92 backdrop-blur-lg border-b poz-hairline">
        <div className="max-w-2xl mx-auto h-14 px-4 flex items-center justify-between gap-2">
          <h1 className="text-base font-semibold tracking-tight truncate min-w-0">
            {t.references.title}
          </h1>
          <button
            type="button"
            onClick={() => setCreatingCol(true)}
            className="h-9 px-3 border poz-hairline bg-[#101012] text-xs text-[#E1E3E7] flex items-center gap-1.5 hover:border-[#858991] shrink-0 whitespace-nowrap"
          >
            <FolderPlus className="w-3.5 h-3.5 shrink-0" />
            <span>{t.references.newCollection}</span>
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-5 space-y-5">
        {/* Large Dedicated Reference Upload Zone */}
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="w-full p-6 border border-dashed poz-hairline-strong bg-[#101012] hover:border-[#C9CDD3] transition flex flex-col items-center justify-center text-center active:scale-[0.99]"
        >
          <div className="w-12 h-12 rounded-full border poz-hairline bg-[#080809] flex items-center justify-center mb-3">
            <ImagePlus className="w-5 h-5 text-[#E1E3E7]" />
          </div>
          <span className="text-sm font-semibold text-[#F3F4F6]">
            {uploading ? t.common.loading : t.references.uploadTitle}
          </span>
          <span className="text-xs text-[#858991] mt-1">{t.references.uploadSubtitle}</span>
          <span className="mt-4 h-9 px-4 bg-[#E1E3E7] text-[#080809] text-xs font-semibold inline-flex items-center">
            {t.references.selectFromGallery}
          </span>
        </button>

        {/* Collections Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`h-9 px-3.5 text-xs whitespace-nowrap shrink-0 border transition ${
              filter === 'all'
                ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                : 'bg-[#101012] text-[#C9CDD3] poz-hairline'
            }`}
          >
            {t.common.all} ({references.length})
          </button>

          <button
            type="button"
            onClick={() => setFilter('favorites')}
            className={`h-9 px-3.5 text-xs whitespace-nowrap shrink-0 border transition ${
              filter === 'favorites'
                ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                : 'bg-[#101012] text-[#C9CDD3] poz-hairline'
            }`}
          >
            {t.common.favorites}
          </button>

          {collections.map((col) => {
            const count = references.filter((r) => r.collectionIds.includes(col.id)).length;
            const active = filter === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setFilter(col.id)}
                className={`h-9 px-3.5 text-xs whitespace-nowrap shrink-0 border transition ${
                  active
                    ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                    : 'bg-[#101012] text-[#C9CDD3] poz-hairline'
                }`}
              >
                {col.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Active Collection Management Strip */}
        {activeCollection && (
          <div className="flex items-center justify-between gap-2 py-2 px-3 bg-[#101012] border poz-hairline text-xs">
            <span className="font-medium text-[#E1E3E7] truncate min-w-0">
              {activeCollection.name}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setRenamingCol(activeCollection);
                  setRenameText(activeCollection.name);
                }}
                className="inline-flex items-center gap-1 text-[#C9CDD3] hover:text-white px-2 py-1 whitespace-nowrap"
              >
                <Pencil className="w-3 h-3 shrink-0" />
                <span>{t.common.rename}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteCollection(activeCollection.id);
                  setFilter('all');
                }}
                className="inline-flex items-center gap-1 text-[#858991] hover:text-white px-2 py-1 whitespace-nowrap"
              >
                <Trash2 className="w-3 h-3 shrink-0" />
                <span>{t.common.delete}</span>
              </button>
            </div>
          </div>
        )}

        {/* References Grid */}
        {filteredRefs.length === 0 ? (
          <div className="py-16 px-6 text-center border poz-hairline bg-[#101012]">
            <p className="text-sm font-medium text-[#E1E3E7]">{t.references.emptyTitle}</p>
            <p className="text-xs text-[#858991] mt-1.5 max-w-xs mx-auto leading-relaxed">
              {t.references.emptyBody}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredRefs.map((ref) => (
              <div
                key={ref.id}
                className="poz-card-perf group relative aspect-[3/4] overflow-hidden border poz-hairline bg-[#101012] cursor-pointer"
                onClick={() => setSelectedRef(ref)}
              >
                <img
                  src={ref.dataUrl}
                  alt={ref.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#080809]/85 via-[#080809]/30 to-transparent" />

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void onToggleFavorite(ref.id);
                  }}
                  aria-label={t.common.favorites}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#080809]/65 backdrop-blur-sm flex items-center justify-center"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      ref.favorite ? 'fill-white text-white' : 'text-[#C9CDD3]'
                    }`}
                  />
                </button>

                <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between gap-1.5">
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#F3F4F6] truncate">{ref.name}</span>
                    {ref.preset && (
                      <span className="block font-mono text-[9px] text-[#C9CDD3]/80 truncate">
                        {ref.preset.focalMm}mm · {getFilterById(ref.preset.filterId).name}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenInCamera(ref.dataUrl, ref.name, ref.preset);
                    }}
                    aria-label={t.references.openInCamera}
                    className="w-8 h-8 shrink-0 bg-[#E1E3E7] text-[#080809] flex items-center justify-center active:scale-95"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Reference Detail Modal */}
      {selectedRef && (
        <div className="fixed inset-0 z-50 bg-[#080809] flex flex-col overflow-hidden">
          <div className="pt-safe px-4 h-14 max-w-2xl mx-auto w-full flex items-center justify-between gap-2 border-b poz-hairline shrink-0">
            <span className="text-sm font-medium truncate min-w-0">{selectedRef.name}</span>
            <button
              type="button"
              onClick={() => setSelectedRef(null)}
              aria-label={t.common.close}
              className="w-10 h-10 flex items-center justify-center text-[#C9CDD3] shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto max-w-2xl mx-auto w-full">
            <div className="min-h-full flex flex-col items-center justify-center p-4">
              <img
                src={selectedRef.dataUrl}
                alt={selectedRef.name}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[50vh] object-contain border poz-hairline"
              />

              {selectedRef.preset && (
                <div className="w-full max-w-sm mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono bg-[#101012] border poz-hairline px-3 py-2 text-[#E1E3E7]">
                  <span className="text-[#858991]">{t.discover.autoCameraPreset}</span>
                  <span className="tabular-nums">
                    {selectedRef.preset.focalMm}mm · {getFilterById(selectedRef.preset.filterId).name} ·{' '}
                    {selectedRef.preset.aspectRatio}
                  </span>
                </div>
              )}

              {/* Assign Collections */}
              <div className="w-full max-w-sm mt-5 space-y-2">
                <p className="text-xs text-[#858991]">{t.references.assignCollections}</p>
                <div className="flex flex-wrap gap-1.5">
                  {collections.map((col) => {
                    const has = selectedRef.collectionIds.includes(col.id);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={async () => {
                          const next = has
                            ? selectedRef.collectionIds.filter((id) => id !== col.id)
                            : [...selectedRef.collectionIds, col.id];
                          await onAssignCollections(selectedRef.id, next);
                          setSelectedRef({ ...selectedRef, collectionIds: next });
                        }}
                        className={`h-8 px-3 text-xs border transition max-w-full truncate ${
                          has
                            ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                            : 'bg-[#101012] text-[#C9CDD3] poz-hairline'
                        }`}
                      >
                        {col.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t poz-hairline bg-[#101012] pb-safe">
            <div className="p-4 max-w-2xl mx-auto w-full flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onOpenInCamera(selectedRef.dataUrl, selectedRef.name, selectedRef.preset);
                  setSelectedRef(null);
                }}
                className="flex-1 h-12 bg-[#E1E3E7] text-[#080809] text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.references.openInCamera}</span>
              </button>
              <button
                type="button"
                onClick={() => setDeletingRefId(selectedRef.id)}
                className="w-12 h-12 border poz-hairline bg-[#080809] flex items-center justify-center text-[#C9CDD3] hover:text-white"
                aria-label={t.common.delete}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Collection Modal */}
      {creatingCol && (
        <div className="fixed inset-0 z-50 bg-[#080809]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#101012] border poz-hairline-strong p-5 space-y-4">
            <h2 className="text-sm font-semibold">{t.references.newCollection}</h2>
            <input
              type="text"
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder={t.references.collectionNamePlaceholder}
              autoFocus
              className="w-full h-11 px-3 bg-[#080809] border poz-hairline text-sm text-white focus:outline-none focus:border-[#C9CDD3]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCreatingCol(false);
                  setNewColName('');
                }}
                className="h-10 px-4 text-xs text-[#858991]"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={!newColName.trim()}
                onClick={async () => {
                  await onCreateCollection(newColName.trim());
                  setCreatingCol(false);
                  setNewColName('');
                }}
                className="h-10 px-5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold disabled:opacity-40"
              >
                {t.common.create}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Collection Modal */}
      {renamingCol && (
        <div className="fixed inset-0 z-50 bg-[#080809]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#101012] border poz-hairline-strong p-5 space-y-4">
            <h2 className="text-sm font-semibold">{t.references.renameCollection}</h2>
            <input
              type="text"
              value={renameText}
              onChange={(e) => setRenameText(e.target.value)}
              autoFocus
              className="w-full h-11 px-3 bg-[#080809] border poz-hairline text-sm text-white focus:outline-none focus:border-[#C9CDD3]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenamingCol(null)}
                className="h-10 px-4 text-xs text-[#858991]"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={!renameText.trim()}
                onClick={async () => {
                  await onRenameCollection(renamingCol.id, renameText.trim());
                  setRenamingCol(null);
                }}
                className="h-10 px-5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold disabled:opacity-40"
              >
                {t.common.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Reference */}
      {deletingRefId && (
        <div className="fixed inset-0 z-50 bg-[#080809]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#101012] border poz-hairline-strong p-5 space-y-4">
            <h2 className="text-sm font-semibold">{t.references.deleteConfirmTitle}</h2>
            <p className="text-xs text-[#858991] leading-relaxed">
              {t.references.deleteConfirmBody}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingRefId(null)}
                className="h-10 px-4 text-xs text-[#858991]"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteReference(deletingRefId);
                  setDeletingRefId(null);
                  setSelectedRef(null);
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
