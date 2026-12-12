import React, { useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Camera,
  Check,
  Heart,
  ImagePlus,
  Lock,
  Search,
  X,
} from 'lucide-react';
import {
  CameraPreset,
  DiscoverCategoryId,
  DiscoverPose,
  Language,
  ReferenceCollection,
} from '../types';
import { LANGUAGE_OPTIONS, TranslationSchema } from '../i18n/translations';
import { getCollectionCopy, getPoseCopy } from '../i18n/poseTranslations';
import {
  DISCOVER_CATEGORIES,
  DISCOVER_POSES,
  EXCLUSIVE_POSE_COLLECTIONS,
} from '../assets/discoverPoses';
import { getFilterById } from '../filters/analogFilters';
import { PozLogo } from '../components/PozLogo';
import { readImageFileOptimized } from '../services/platformService';
import { PremiumFeatureKey } from '../services/premiumService';

interface DiscoverScreenProps {
  t: TranslationSchema;
  language: Language;
  isPremiumActive: boolean;
  favoriteIds: string[];
  collections: ReferenceCollection[];
  onChangeLanguage: (language: Language) => void;
  onToggleFavorite: (poseId: string) => void;
  onUsePoseInCamera: (dataUrl: string, name: string, preset?: CameraPreset) => void;
  onSavePoseToCollection: (
    pose: { dataUrl: string; name: string; preset?: CameraPreset },
    collectionId: string
  ) => Promise<void>;
  onQuickUploadReference: (dataUrl: string, name: string) => Promise<void>;
  onOpenPremium: () => void;
  onRequirePremium: (feature: PremiumFeatureKey) => void;
}

export const DiscoverScreen: React.FC<DiscoverScreenProps> = React.memo(({
  t,
  language,
  isPremiumActive,
  favoriteIds,
  collections,
  onChangeLanguage,
  onToggleFavorite,
  onUsePoseInCamera,
  onSavePoseToCollection,
  onQuickUploadReference,
  onOpenPremium,
  onRequirePremium,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<DiscoverCategoryId>('for-you');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [activeCollectionSlug, setActiveCollectionSlug] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [previewPose, setPreviewPose] = useState<DiscoverPose | null>(null);
  const [showCollectionPicker, setShowCollectionPicker] = useState(false);
  const [savedCollectionMsg, setSavedCollectionMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredPoses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISCOVER_POSES.filter((pose) => {
      if (favoritesOnly && !favoriteIds.includes(pose.id)) return false;
      if (activeCollectionSlug) {
        const col = EXCLUSIVE_POSE_COLLECTIONS.find((c) => c.slug === activeCollectionSlug);
        if (col && !col.poseIds.includes(pose.id)) return false;
      }
      // When typing a live search query, search across all categories so matches are never hidden
      if (!q && !favoritesOnly && !activeCollectionSlug) {
        const catMatch =
          selectedCategory === 'for-you' || pose.categories.includes(selectedCategory);
        if (!catMatch) return false;
      }
      if (!q) return true;
      const localized = getPoseCopy(pose, language);
      const haystack = [
        localized.title,
        localized.subtitle,
        localized.focalNote,
        pose.titleTr,
        pose.titleEn,
        pose.cameraSpec,
        ...pose.categories.map((c) => t.discover.categories[c]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    selectedCategory,
    favoritesOnly,
    favoriteIds,
    activeCollectionSlug,
    query,
    language,
    t.discover.categories,
  ]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readImageFileOptimized(file, 1600);
      const name = file.name.replace(/\.[^.]+$/, '') || t.compare.reference;
      await onQuickUploadReference(dataUrl, name);
      onUsePoseInCamera(dataUrl, name);
    } catch {
      // Ignore invalid image
    }
  };

  return (
    <div className="min-h-full bg-[#080809] text-[#F3F4F6] pb-24">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Sticky Compact Top App Bar */}
      <header className="sticky top-0 z-20 pt-safe bg-[#080809]/92 backdrop-blur-lg border-b poz-hairline">
        <div className="max-w-2xl mx-auto h-14 px-3.5 sm:px-4 flex items-center justify-between gap-2">
          <PozLogo variant="wordmark" size="md" className="shrink-0" />

          <div className="flex items-center gap-1.5 min-w-0">
            <select
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as Language)}
              aria-label={t.settings.language}
              className="h-9 px-2 bg-[#101012] border poz-hairline font-mono text-[10px] uppercase text-[#E1E3E7] focus:outline-none focus:border-[#C9CDD3] shrink-0"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-[#101012] text-[#F3F4F6]">
                  {opt.shortLabel}
                </option>
              ))}
            </select>

            {!isPremiumActive && (
              <button
                type="button"
                onClick={onOpenPremium}
                className="h-9 px-2.5 border poz-hairline-strong bg-[#101012] font-mono text-[10px] tracking-[0.16em] uppercase poz-metal-text hover:border-[#C9CDD3] transition whitespace-nowrap shrink-0"
              >
                PRO
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                if (searchOpen) setQuery('');
              }}
              aria-label={t.common.search}
              className="w-9 h-9 flex items-center justify-center text-[#C9CDD3] hover:text-white transition shrink-0"
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-2.5 sm:px-3.5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition whitespace-nowrap shrink-0 max-w-[144px] sm:max-w-none"
            >
              <ImagePlus className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.discover.uploadRef}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Live Search Input */}
        {searchOpen && (
          <div className="max-w-2xl mx-auto px-4 pb-3">
            <div className="flex items-center gap-2 px-3 h-10 bg-[#101012] border poz-hairline">
              <Search className="w-3.5 h-3.5 text-[#858991] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.common.searchPlaceholder}
                autoFocus
                className="w-full bg-transparent text-xs text-[#F3F4F6] placeholder-[#858991] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-[#858991] hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6">
        {/* Editorial Heading */}
        <section className="mb-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-[#F3F4F6] text-balance">
              {t.discover.title}
            </h1>
            <p className="text-sm text-[#858991] mt-1">{t.discover.subtitle}</p>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#858991] shrink-0 pb-0.5">
            {filteredPoses.length}/{DISCOVER_POSES.length}
          </span>
        </section>

        {/* Exclusive Premium Editorial Pose Collections */}
        <section className="mb-6">
          <div className="flex items-baseline justify-between mb-2.5">
            <div>
              <h2 className="text-xs font-mono uppercase tracking-[0.16em] text-[#C9CDD3]">
                {t.premium.exclusiveCollectionsTitle}
              </h2>
              {!isPremiumActive && (
                <p className="text-[11px] text-[#858991] mt-0.5">
                  {t.premium.exclusiveCollectionsSubtitle}
                </p>
              )}
            </div>
            {activeCollectionSlug && (
              <button
                type="button"
                onClick={() => setActiveCollectionSlug(null)}
                className="text-[11px] font-mono text-[#E1E3E7] hover:underline"
              >
                {t.common.all}
              </button>
            )}
          </div>

          <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
            {EXCLUSIVE_POSE_COLLECTIONS.map((col) => {
              const isSelected = activeCollectionSlug === col.slug;
              const colCopy = getCollectionCopy(col, language);
              const colTitle = colCopy.title;
              const colSub = colCopy.subtitle;
              return (
                <button
                  key={col.slug}
                  type="button"
                  onClick={() => {
                    if (!isPremiumActive) {
                      onRequirePremium('exclusive_collections');
                      return;
                    }
                    setFavoritesOnly(false);
                    setActiveCollectionSlug((prev) => (prev === col.slug ? null : col.slug));
                  }}
                  className={`relative shrink-0 w-56 h-28 overflow-hidden border text-left transition ${
                    isSelected ? 'border-white' : 'poz-hairline hover:border-[#858991]'
                  }`}
                >
                  <img
                    src={col.coverUrl}
                    alt={colTitle}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top brightness-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080809]/92 via-[#080809]/45 to-transparent" />
                  {!isPremiumActive ? (
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 bg-[#080809]/80 border poz-hairline font-mono text-[9px] text-[#E1E3E7]">
                      <Lock className="w-2.5 h-2.5" />
                      <span>PRO</span>
                    </div>
                  ) : (
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-[#080809]/75 border poz-hairline font-mono text-[9px] tabular-nums text-[#E1E3E7]">
                      {col.poseIds.length}
                    </div>
                  )}
                  <div className="absolute bottom-2.5 left-3 right-3">
                    <div className="text-xs font-semibold text-white truncate">{colTitle}</div>
                    <div className="text-[10px] text-[#C9CDD3]/80 truncate mt-0.5">{colSub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Horizontal Scrollable Categories + Favorites */}
        <div
          role="tablist"
          aria-label="Pose categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={favoritesOnly}
            onClick={() => {
              setFavoritesOnly((v) => !v);
              setActiveCollectionSlug(null);
            }}
            className={`h-9 px-3 text-xs whitespace-nowrap shrink-0 border inline-flex items-center gap-1.5 transition ${
              favoritesOnly
                ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                : 'bg-[#101012] text-[#C9CDD3] poz-hairline hover:border-[#858991]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 shrink-0 ${favoritesOnly ? 'fill-[#080809]' : ''}`}
            />
            <span>{t.common.favorites}</span>
            {favoriteIds.length > 0 && (
              <span className="font-mono text-[10px] tabular-nums opacity-80">
                {favoriteIds.length}
              </span>
            )}
          </button>

          {DISCOVER_CATEGORIES.map((cat) => {
            const active = !favoritesOnly && !activeCollectionSlug && selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFavoritesOnly(false);
                  setSelectedCategory(cat);
                  setActiveCollectionSlug(null);
                }}
                className={`h-9 px-3.5 text-xs whitespace-nowrap shrink-0 border transition ${
                  active
                    ? 'bg-[#E1E3E7] text-[#080809] border-white font-semibold'
                    : 'bg-[#101012] text-[#C9CDD3] poz-hairline hover:border-[#858991]'
                }`}
              >
                {t.discover.categories[cat]}
              </button>
            );
          })}
        </div>

        {/* Pinterest-Style Asymmetric Masonry Grid */}
        {filteredPoses.length === 0 ? (
          <div className="py-16 text-center border poz-hairline bg-[#101012] px-6 space-y-4">
            <p className="text-sm text-[#858991]">{t.discover.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFavoritesOnly(false);
                setActiveCollectionSlug(null);
                setSelectedCategory('for-you');
              }}
              className="h-9 px-4 border poz-hairline-strong bg-[#080809] text-xs text-[#E1E3E7] hover:border-white transition"
            >
              {t.common.all}
            </button>
          </div>
        ) : (
          <div className="columns-2 sm:columns-3 gap-3 space-y-3">
            {filteredPoses.map((pose) => {
              const title = getPoseCopy(pose, language).title;
              const isFav = favoriteIds.includes(pose.id);
              return (
                <article
                  key={pose.id}
                  className="break-inside-avoid poz-card-perf group relative overflow-hidden bg-[#101012] border poz-hairline cursor-pointer"
                  onClick={() => {
                    setPreviewPose(pose);
                    setShowCollectionPicker(false);
                    setSavedCollectionMsg(null);
                  }}
                >
                  <div className={`relative w-full ${pose.aspectClass} overflow-hidden bg-[#101012]`}>
                    <img
                      src={pose.imageUrl}
                      alt={title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: pose.objectPosition ?? 'center top' }}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out will-change-transform group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#080809]/85 via-[#080809]/30 to-transparent" />

                    {pose.isPremium && !isPremiumActive && (
                      <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-[#080809]/80 border poz-hairline flex items-center gap-1 font-mono text-[9px] text-[#E1E3E7]">
                        <Lock className="w-2.5 h-2.5" />
                        <span>PRO</span>
                      </div>
                    )}

                    {/* Favorite button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(pose.id);
                      }}
                      aria-label={t.discover.addFavorite}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#080809]/65 backdrop-blur-sm flex items-center justify-center text-[#E1E3E7] hover:bg-[#080809]/90 transition"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${isFav ? 'fill-white text-white' : 'text-[#C9CDD3]'}`}
                      />
                    </button>

                    {/* Clean Minimal Caption */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5">
                      <h2 className="text-xs font-medium text-[#F3F4F6] truncate">{title}</h2>
                      <p className="font-mono text-[10px] text-[#C9CDD3]/75 mt-0.5">
                        {pose.cameraSpec}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* FULL-SCREEN POSE PREVIEW MODAL */}
      {previewPose && (() => {
        const previewCopy = getPoseCopy(previewPose, language);
        return (
          <div className="fixed inset-0 z-50 bg-[#080809] flex flex-col overflow-hidden">
            <div className="pt-safe px-4 h-14 max-w-2xl mx-auto w-full flex items-center justify-between gap-2 border-b poz-hairline shrink-0">
              <span className="text-sm font-medium truncate min-w-0">
                {previewCopy.title}
              </span>
              <button
                type="button"
                onClick={() => setPreviewPose(null)}
                aria-label={t.common.close}
                className="w-10 h-10 flex items-center justify-center text-[#C9CDD3] hover:text-white shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto max-w-2xl mx-auto w-full">
              <div className="min-h-full flex flex-col items-center justify-center p-4">
                <div className="relative w-full max-w-sm aspect-[3/4] max-h-[50vh] overflow-hidden border poz-hairline bg-[#101012]">
                  <img
                    src={previewPose.imageUrl}
                    alt={previewCopy.title}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: previewPose.objectPosition ?? 'center top' }}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="w-full max-w-sm mt-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-[#E1E3E7] font-mono bg-[#101012] border poz-hairline px-3 py-2">
                    <span className="text-[#858991]">{t.discover.autoCameraPreset}</span>
                    <span className="tabular-nums">
                      {previewPose.preset.focalMm}mm · {getFilterById(previewPose.preset.filterId).name} ·{' '}
                      {previewPose.preset.aspectRatio}
                    </span>
                  </div>
                  <p className="text-xs text-[#C9CDD3] leading-relaxed">
                    {previewCopy.focalNote}
                  </p>
                </div>

                {/* Inline Collection Picker */}
                {showCollectionPicker && (
                  <div className="w-full max-w-sm mt-4 p-3 bg-[#101012] border poz-hairline space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#C9CDD3]">
                      <span>{t.discover.saveToCollection}</span>
                      <button
                        type="button"
                        onClick={() => setShowCollectionPicker(false)}
                        className="text-[#858991]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {collections.map((col) => (
                        <button
                          key={col.id}
                          type="button"
                          onClick={async () => {
                            await onSavePoseToCollection(
                              {
                                dataUrl: previewPose.imageUrl,
                                name: previewCopy.title,
                                preset: previewPose.preset,
                              },
                              col.id
                            );
                            setSavedCollectionMsg(col.name);
                            setShowCollectionPicker(false);
                          }}
                          className="h-8 px-3 text-xs bg-[#080809] border poz-hairline text-[#E1E3E7] hover:border-white max-w-full truncate"
                        >
                          {col.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {savedCollectionMsg && (
                  <div className="w-full max-w-sm mt-3 flex items-center gap-1.5 text-xs text-[#E1E3E7]">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {t.common.saved}: {savedCollectionMsg}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Preview Bottom Action Bar */}
            <div className="border-t poz-hairline bg-[#101012] pb-safe shrink-0">
              <div className="p-4 max-w-2xl mx-auto w-full flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (previewPose.isPremium && !isPremiumActive) {
                      setPreviewPose(null);
                      onRequirePremium('exclusive_collections');
                      return;
                    }
                    onUsePoseInCamera(previewPose.imageUrl, previewCopy.title, previewPose.preset);
                    setPreviewPose(null);
                  }}
                  className="w-full h-12 bg-[#E1E3E7] text-[#080809] text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  {previewPose.isPremium && !isPremiumActive ? (
                    <Lock className="w-4 h-4 shrink-0" />
                  ) : (
                    <Camera className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">
                    {previewPose.isPremium && !isPremiumActive
                      ? t.premium.title
                      : t.discover.usePose}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(previewPose.id)}
                    className="h-11 px-2 border poz-hairline bg-[#080809] text-xs font-medium text-[#E1E3E7] flex items-center justify-center gap-1.5 min-w-0"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 shrink-0 ${
                        favoriteIds.includes(previewPose.id) ? 'fill-white text-white' : ''
                      }`}
                    />
                    <span className="truncate">
                      {favoriteIds.includes(previewPose.id)
                        ? t.discover.favorited
                        : t.discover.addFavorite}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCollectionPicker((v) => !v)}
                    className="h-11 px-2 border poz-hairline bg-[#080809] text-xs font-medium text-[#E1E3E7] flex items-center justify-center gap-1.5 min-w-0"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.discover.saveToCollection}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
});
