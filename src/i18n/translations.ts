import { DiscoverCategoryId, Language, PoseGuidanceKey } from '../types';
import { EXTRA_TRANSLATIONS } from './localesExtra';

export interface LanguageOption {
  code: Language;
  shortLabel: string;
  nativeName: string;
  locale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'tr', shortLabel: 'TR', nativeName: 'Türkçe', locale: 'tr-TR' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', locale: 'en-US' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', locale: 'de-DE' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', locale: 'fr-FR' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', locale: 'es-ES' },
  { code: 'it', shortLabel: 'IT', nativeName: 'Italiano', locale: 'it-IT' },
];

export function getLocaleTag(language: Language): string {
  return LANGUAGE_OPTIONS.find((opt) => opt.code === language)?.locale ?? 'en-US';
}

export interface TranslationSchema {
  slogan: string;
  common: {
    skip: string;
    next: string;
    start: string;
    back: string;
    close: string;
    cancel: string;
    confirm: string;
    delete: string;
    save: string;
    saved: string;
    savedToPhotos: string;
    photoPermission: string;
    photoExportFailed: string;
    downloadStarted: string;
    localPhotoSaveFailed: string;
    localStorageLoadFailed: string;
    reset: string;
    done: string;
    edit: string;
    share: string;
    download: string;
    search: string;
    searchPlaceholder: string;
    loading: string;
    empty: string;
    retry: string;
    all: string;
    favorites: string;
    collections: string;
    create: string;
    rename: string;
    add: string;
    on: string;
    off: string;
    unsupported: string;
    previewMode: string;
  };
  nav: {
    discover: string;
    references: string;
    camera: string;
    albums: string;
    settings: string;
  };
  onboarding: {
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
  };
  discover: {
    title: string;
    subtitle: string;
    uploadRef: string;
    usePose: string;
    addFavorite: string;
    favorited: string;
    saveToCollection: string;
    noResults: string;
    poseNotes: string;
    recommendedFilm: string;
    autoCameraPreset: string;
    categories: Record<DiscoverCategoryId, string>;
  };
  references: {
    title: string;
    subtitle: string;
    uploadTitle: string;
    uploadSubtitle: string;
    selectFromGallery: string;
    newCollection: string;
    collectionNamePlaceholder: string;
    renameCollection: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: string;
    openInCamera: string;
    emptyTitle: string;
    emptyBody: string;
    itemCount: string;
    assignCollections: string;
    defaultCollections: {
      vacation: string;
      instagram: string;
      couple: string;
      cafe: string;
      night: string;
    };
  };
  camera: {
    permissionTitle: string;
    permissionDenied: string;
    permissionHttpsHint: string;
    requestPermission: string;
    noCameraFound: string;
    initializing: string;
    flash: string;
    timer: string;
    ratio: string;
    grid: string;
    horizon: string;
    exposure: string;
    zoom: string;
    flip: string;
    filters: string;
    overlayModes: string;
    selectReference: string;
    changeReference: string;
    removeReference: string;
    fromGallery: string;
    fromLibrary: string;
    opacity: string;
    lock: string;
    unlock: string;
    hide: string;
    show: string;
    mirror: string;
    resetTransform: string;
    transformHint: string;
    poseAssistant: string;
    poseMatch: string;
    bodyMatch: string;
    frameMatch: string;
    autoCapture: string;
    autoCaptureReady: string;
    autoThreshold: string;
    soloVoice: string;
    voiceUnsupported: string;
    analyzingRef: string;
    modelLoading: string;
    modelUnavailable: string;
    modes: {
      ghost: string;
      silhouette: string;
      outline: string;
      skeleton: string;
    };
    modeDesc: {
      ghost: string;
      silhouette: string;
      outline: string;
      skeleton: string;
    };
    guidance: Record<PoseGuidanceKey, string>;
    voice: {
      countdown3: string;
      countdown2: string;
      countdown1: string;
      captured: string;
      matched: string;
    };
    cleanCaptureNote: string;
    autoPresetApplied: string;
    lensFocal: string;
  };
  editor: {
    title: string;
    saveCopy: string;
    saveChanges: string;
    compare: string;
    undo: string;
    redo: string;
    resetAll: string;
    filters: string;
    adjust: string;
    crop: string;
    dateStamp: string;
    tools: {
      brightness: string;
      contrast: string;
      saturation: string;
      temperature: string;
      tint: string;
      sharpness: string;
      shadows: string;
      highlights: string;
      grain: string;
      vignette: string;
      fade: string;
      lightLeak: string;
      rotate: string;
    };
    originalPreserved: string;
  };
  compare: {
    title: string;
    reference: string;
    captured: string;
    sideBySide: string;
    slider: string;
    ghost: string;
    includeBrandMark: string;
    exportTemplate: string;
    shareComparison: string;
    noReference: string;
  };
  albums: {
    title: string;
    subtitle: string;
    sections: {
      all: string;
      favorites: string;
      recent: string;
      edited: string;
      collections: string;
    };
    emptyTitle: string;
    emptyBody: string;
    openCamera: string;
    useAsReference: string;
    saveToDevice: string;
    showInfo: string;
    deleteConfirm: string;
    compareWithRef: string;
    poseScoreLabel: string;
  };
  premium: {
    title: string;
    subtitle: string;
    freeTier: string;
    premiumTier: string;
    pricingNotice: string;
    storeNotice: string;
    subscribeCta: string;
    restoreCta: string;
    restoreNotice: string;
    monthlyPlan: string;
    yearlyPlan: string;
    priceTba: string;
    statusStandard: string;
    statusPreviewActive: string;
    unlockPrompt: string;
    exclusiveCollectionsTitle: string;
    exclusiveCollectionsSubtitle: string;
    previewToggleTitle: string;
    previewToggleDesc: string;
    previewBanner: string;
    previewUnlockCta: string;
    previewClearCta: string;
    shieldTitle: string;
    shieldBody: string;
    cameraBlockTitle: string;
    cameraBlockBody: string;
    shootWithoutEffect: string;
    upgradeToSave: string;
    featureLabels: {
      silhouette_mode: string;
      outline_mode: string;
      skeleton_mode: string;
      pose_assistant: string;
      auto_capture: string;
      voice_guidance: string;
      advanced_filters: string;
      advanced_editor: string;
      exclusive_collections: string;
    };
    freeFeatures: string[];
    premiumFeatures: string[];
  };
  settings: {
    title: string;
    sections: {
      general: string;
      camera: string;
      capture: string;
      membership: string;
      legal: string;
      data: string;
    };
    language: string;
    cameraQuality: string;
    qualityOptions: {
      standard: string;
      high: string;
      ultra: string;
    };
    defaultRatio: string;
    defaultOpacity: string;
    shutterSound: string;
    haptics: string;
    autoThreshold: string;
    saveOriginal: string;
    autoSaveToPhotos: string;
    autoSaveToPhotosDesc: string;
    autoSavePermissionLost: string;
    autoSaveFailed: string;
    dateStamp: string;
    showAlbumInfo: string;
    premium: string;
    restorePurchases: string;
    privacyPolicy: string;
    termsOfUse: string;
    support: string;
    about: string;
    clearData: string;
    clearDataTitle: string;
    clearDataDesc: string;
    clearDataDone: string;
    replayOnboarding: string;
    privacyContent: string;
    termsContent: string;
    supportContent: string;
    aboutDesc: string;
  };
}

export const translations: Record<Language, TranslationSchema> = {
  tr: {
    slogan: 'Hayalindeki kareyi yakala.',
    common: {
      skip: 'Atla',
      next: 'Devam',
      start: 'Başla',
      back: 'Geri',
      close: 'Kapat',
      cancel: 'Vazgeç',
      confirm: 'Onayla',
      delete: 'Sil',
      save: 'Kaydet',
      saved: 'Kaydedildi',
      savedToPhotos: 'Fotoğraflar’a kaydedildi.',
      photoPermission: 'Kaydetmek için Ayarlar’dan Pozora’yın Fotoğraflar’a ekleme iznini aç.',
      photoExportFailed: 'Fotoğraf dışa aktarılamadı. Tekrar dene.',
      downloadStarted: 'İndirme başlatıldı.',
      localPhotoSaveFailed: 'Fotoğraf uygulama albümüne kaydedilemedi. Tekrar dene.',
      localStorageLoadFailed: 'Uygulamadaki kayıtlar açılamadı. Tekrar dene.',
      reset: 'Sıfırla',
      done: 'Tamam',
      edit: 'Düzenle',
      share: 'Paylaş',
      download: 'İndir',
      search: 'Ara',
      searchPlaceholder: 'Poz, mekan veya stil ara...',
      loading: 'Yükleniyor...',
      empty: 'Henüz öğe yok',
      retry: 'Tekrar Dene',
      all: 'Tümü',
      favorites: 'Favoriler',
      collections: 'Koleksiyonlar',
      create: 'Oluştur',
      rename: 'Yeniden Adlandır',
      add: 'Ekle',
      on: 'Açık',
      off: 'Kapalı',
      unsupported: 'Bu cihazda desteklenmiyor',
      previewMode: 'Ön İzleme',
    },
    nav: {
      discover: 'Keşfet',
      references: 'Referans',
      camera: 'Kamera',
      albums: 'Albümler',
      settings: 'Ayarlar',
    },
    onboarding: {
      step1Title: 'Beğendiğin pozu seç.',
      step1Desc: 'İlham aldığın herhangi bir fotoğrafı galerinden yükle.',
      step2Title: 'Hayalet görüntüyü hizala.',
      step2Desc: 'Referans fotoğrafı canlı kameranın üzerinde gör ve kadrajını ayarla.',
      step3Title: 'Hayalindeki kareyi yakala.',
      step3Desc: 'Doğru poz, doğru açı ve estetik fotoğraflar.',
    },
    discover: {
      title: 'İlhamını bul.',
      subtitle: 'Beğendiğin pozu seç, kendi kareni oluştur.',
      uploadRef: 'Referans Yükle',
      usePose: 'Pozu kullan',
      addFavorite: 'Favorilere ekle',
      favorited: 'Favorilerde',
      saveToCollection: 'Koleksiyona kaydet',
      noResults: 'Bu kategoride eşleşen poz bulunamadı.',
      poseNotes: 'Kadraj Notu',
      recommendedFilm: 'Önerilen Film',
      autoCameraPreset: 'Otomatik kamera ayarı',
      categories: {
        'for-you': 'Senin için',
        solo: 'Tek kişilik',
        couple: 'Sevgili',
        friends: 'Arkadaş',
        group: 'Grup',
        cafe: 'Kafe',
        street: 'Sokak',
        vacation: 'Tatil',
        beach: 'Plaj',
        night: 'Gece',
        mirror: 'Ayna',
        car: 'Araba',
        seated: 'Oturarak',
        standing: 'Ayakta',
        closeup: 'Yakın çekim',
        fashion: 'Moda',
        natural: 'Doğal pozlar',
        sunset: 'Gün batımı',
        birthday: 'Doğum günü',
        special: 'Özel günler',
      },
    },
    references: {
      title: 'Referanslarım',
      subtitle: 'Kendi poz arşivin, tamamen cihazında saklanır.',
      uploadTitle: 'Referans fotoğraf ekle',
      uploadSubtitle: 'Galerinden tek veya birden fazla fotoğraf seç',
      selectFromGallery: 'Galeriden Seç',
      newCollection: 'Yeni Koleksiyon',
      collectionNamePlaceholder: 'Koleksiyon adı...',
      renameCollection: 'Koleksiyonu Yeniden Adlandır',
      deleteConfirmTitle: 'Referansı sil',
      deleteConfirmBody: 'Bu referans fotoğraf cihazından kalıcı olarak silinecek.',
      openInCamera: 'Kamerada Aç',
      emptyTitle: 'Henüz referans yüklemedin',
      emptyBody: 'Beğendiğin pozları galerinden ekleyerek canlı kamera üzerinde rehber olarak kullan.',
      itemCount: 'fotoğraf',
      assignCollections: 'Koleksiyonlara Ekle',
      defaultCollections: {
        vacation: 'Tatil pozlarım',
        instagram: 'Instagram fikirlerim',
        couple: 'Sevgilimle',
        cafe: 'Kafe çekimleri',
        night: 'Gece fotoğrafları',
      },
    },
    camera: {
      permissionTitle: 'Kamera erişimi gerekli',
      permissionDenied:
        'Canlı kamera görüntüsünü başlatmak için tarayıcı veya cihaz ayarlarından kamera iznine onay vermelisin.',
      permissionHttpsHint:
        'Not: Kamera erişimi güvenli HTTPS bağlantısı veya fiziksel mobil cihaz gerektirir.',
      requestPermission: 'Kamera İzni Ver',
      noCameraFound: 'Cihazda kullanılabilir bir kamera bulunamadı.',
      initializing: 'Kamera hazırlanıyor...',
      flash: 'Flaş',
      timer: 'Zamanlayıcı',
      ratio: 'Oran',
      grid: 'Izgara',
      horizon: 'Ufuk',
      exposure: 'Pozlama',
      zoom: 'Yakınlaştırma',
      flip: 'Kamera Değiştir',
      filters: 'Filtreler',
      overlayModes: 'Rehber Modu',
      selectReference: 'Referans Seç',
      changeReference: 'Değiştir',
      removeReference: 'Kaldır',
      fromGallery: 'Galeriden Yükle',
      fromLibrary: 'Referanslarımdan Seç',
      opacity: 'Şeffaflık',
      lock: 'Kilitle',
      unlock: 'Kilidi Aç',
      hide: 'Gizle',
      show: 'Göster',
      mirror: 'Aynala',
      resetTransform: 'Konumu Sıfırla',
      transformHint: 'Sürükle, iki parmakla yakınlaştır ve döndür',
      poseAssistant: 'Poz Asistanı',
      poseMatch: 'POZ UYUMU',
      bodyMatch: 'Vücut',
      frameMatch: 'Kadraj',
      autoCapture: 'Otomatik Çekim',
      autoCaptureReady: 'Poz eşleşti',
      autoThreshold: 'Eşik',
      soloVoice: 'Sesli Yönlendirme',
      voiceUnsupported: 'Bu tarayıcıda seslendirme desteklenmiyor; görsel yönlendirme aktif.',
      analyzingRef: 'Referans analiz ediliyor...',
      modelLoading: 'Cihaz içi poz modeli yükleniyor...',
      modelUnavailable: 'Poz analizi modeli şu an yüklenemedi. Ghost Mode aktif.',
      modes: {
        ghost: 'Ghost Mode',
        silhouette: 'Silhouette Mode',
        outline: 'Outline Mode',
        skeleton: 'Skeleton Mode',
      },
      modeDesc: {
        ghost: 'Tam referans fotoğrafı yarı saydam katman olarak gösterir.',
        silhouette: 'Referanstaki kişiyi arka plandan ayırarak yarı saydam gösterir.',
        outline: 'Kişinin dış hatlarını ince gümüş çizgilerle çizer.',
        skeleton: 'Vücut eklem noktalarını ve duruş çizgilerini gösterir.',
      },
      guidance: {
        turn_left: 'Biraz sola dön.',
        turn_right: 'Biraz sağa dön.',
        raise_right_arm: 'Sağ kolunu kaldır.',
        lower_right_arm: 'Sağ kolunu indir.',
        raise_left_arm: 'Sol kolunu kaldır.',
        lower_left_arm: 'Sol kolunu indir.',
        tilt_head: 'Başını hafifçe eğ.',
        lower_shoulder: 'Omzunu biraz indir.',
        step_back: 'Biraz geriye git.',
        move_closer: 'Kameraya yaklaş.',
        center_frame: 'Kadrajın ortasına geç.',
        raise_camera: 'Telefonu biraz yukarı kaldır.',
        lower_camera: 'Kamerayı hafifçe aşağı indir.',
        hold_pose: 'Harika, pozunu koru.',
        low_confidence: 'Kişi net algılanmıyor, ışığı veya açıyı ayarla.',
        no_person: 'Kadrajda kişi bekleniyor.',
      },
      voice: {
        countdown3: 'Üç.',
        countdown2: 'İki.',
        countdown1: 'Bir.',
        captured: 'Fotoğraf çekildi.',
        matched: 'Harika, pozunu koru.',
      },
      cleanCaptureNote: 'Hayalet rehber ve çizgiler çekilen fotoğrafa dahil edilmez.',
      autoPresetApplied: 'Poz kamera ayarları otomatik uygulandı',
      lensFocal: 'Odak',
    },
    editor: {
      title: 'Stüdyo',
      saveCopy: 'Kopya Olarak Kaydet',
      saveChanges: 'Güncelle',
      compare: 'Karşılaştır',
      undo: 'Geri Al',
      redo: 'İleri Al',
      resetAll: 'Sıfırla',
      filters: 'Filtreler',
      adjust: 'Ayarlar',
      crop: 'Kırp & Döndür',
      dateStamp: 'Tarih Damgası',
      tools: {
        brightness: 'Parlaklık',
        contrast: 'Kontrast',
        saturation: 'Doygunluk',
        temperature: 'Sıcaklık',
        tint: 'Renk Tonu',
        sharpness: 'Keskinlik',
        shadows: 'Gölgeler',
        highlights: 'Parlak Alanlar',
        grain: 'Gren',
        vignette: 'Vinyet',
        fade: 'Solukluk',
        lightLeak: 'Işık Sızıntısı',
        rotate: '90° Döndür',
      },
      originalPreserved: 'Orijinal kare albümünde korunur.',
    },
    compare: {
      title: 'Karşılaştırma',
      reference: 'Referans',
      captured: 'Çekilen Kare',
      sideBySide: 'Yan Yana',
      slider: 'Kaydırmalı',
      ghost: 'Hayalet',
      includeBrandMark: 'Pozora imzasını ekle',
      exportTemplate: 'Şablonu İndir',
      shareComparison: 'Karşılaştırmayı Paylaş',
      noReference: 'Bu fotoğraf referans olmadan çekildi.',
    },
    albums: {
      title: 'Albümler',
      subtitle: 'Analog film arşivin.',
      sections: {
        all: 'Tüm fotoğraflar',
        favorites: 'Favoriler',
        recent: 'Son çekilenler',
        edited: 'Düzenlenenler',
        collections: 'Koleksiyonlar',
      },
      emptyTitle: 'Film rulon henüz boş',
      emptyBody: 'İlk kareni çektiğinde tüm fotoğrafların burada tarih sırasıyla arşivlenir.',
      openCamera: 'Kamerayı Aç',
      useAsReference: 'Referans Olarak Kullan',
      saveToDevice: 'Cihaza Kaydet',
      showInfo: 'Teknik Bilgiler',
      deleteConfirm: 'Bu fotoğraf albümden kalıcı olarak silinsin mi?',
      compareWithRef: 'Referansla Karşılaştır',
      poseScoreLabel: 'Poz Uyumu',
    },
    premium: {
      title: 'Pozora Premium',
      subtitle: 'Hassas poz analizi, akıllı rehber modları ve gelişmiş analog film stüdyosu.',
      freeTier: 'Standart',
      premiumTier: 'Pozora Premium',
      pricingNotice: 'Fiyatlandırma App Store ve Google Play yayınıyla birlikte belirlenecektir.',
      storeNotice:
        'Gerçek mağaza bağlantısı şu an aktif değil. iOS ve Android derlemelerinde App Store / Google Play uygulama içi satın alma altyapısı otomatik olarak devreye girer.',
      subscribeCta: 'Mağaza Bağlantısı Bekleniyor',
      restoreCta: 'Satın Alımları Geri Yükle',
      restoreNotice:
        'Web ön izleme ortamında doğrulanabilir bir App Store veya Google Play makbuzu bulunamadı.',
      monthlyPlan: 'Aylık Plan',
      yearlyPlan: 'Yıllık Plan',
      priceTba: 'Fiyat yayında belirlenecek',
      statusStandard: 'Standart Sürüm',
      statusPreviewActive: 'Ön İzleme Erişimi Açık',
      unlockPrompt: 'Bu özellik Pozora Premium kapsamındadır.',
      exclusiveCollectionsTitle: 'Özel Poz Koleksiyonları',
      exclusiveCollectionsSubtitle: 'Pozora Premium için küratörlü editoryal seriler.',
      previewToggleTitle: 'Ön İzleme Test Erişimi',
      previewToggleDesc:
        'Mağaza bağlantısı olmayan bu test ortamında Premium özellikleri incelemek için kilidi geçici olarak aç. Gerçek satın alma yapılmaz.',
      previewBanner: 'Premium ön izleme · Kaydetme ve ekran görüntüsü kapalı',
      previewUnlockCta: 'Kilidi Aç',
      previewClearCta: 'Orijinal',
      shieldTitle: 'Ekran görüntüsü ve kaydetme korumalı',
      shieldBody:
        'Bu efekt Pozora Premium kapsamındadır. Fotoğrafı temiz kaydetmek, paylaşmak veya indirmek için Pozora Premium’a geç.',
      cameraBlockTitle: 'Premium efekt kaydedilemez',
      cameraBlockBody:
        'Bu efekti fotoğraf üzerinde ön izleyebilirsin; ancak kaydetmek veya indirmek için Pozora Premium gerekir. Dilersen aynı mm lens ayarıyla efektsiz çekebilirsin.',
      shootWithoutEffect: 'Efektsiz Çek',
      upgradeToSave: 'Pozora Premium’u Aç',
      featureLabels: {
        silhouette_mode: 'Silhouette Mode',
        outline_mode: 'Outline Mode',
        skeleton_mode: 'Skeleton Mode',
        pose_assistant: 'Akıllı Poz Asistanı',
        auto_capture: 'Otomatik Çekim',
        voice_guidance: 'Sesli Yönlendirme',
        advanced_filters: 'Gelişmiş Analog Filtreler',
        advanced_editor: 'Gelişmiş Fotoğraf Düzenleme',
        exclusive_collections: 'Özel Poz Koleksiyonları',
      },
      freeFeatures: [
        'Profesyonel canlı kamera',
        'Referans fotoğraf yükleme',
        'Ghost Mode ve şeffaflık kontrolü',
        'Temel filtreler (Original, Silver 01, Noir, Classic)',
        'Cihaz içi fotoğraf kaydetme',
        'Temel albüm arşivi',
      ],
      premiumFeatures: [
        'Silhouette Mode — kişiyi arka plandan ayırma',
        'Outline Mode — ince dış hat rehberi',
        'Skeleton Mode — eklem ve duruş analizi',
        'Akıllı Poz Asistanı ve canlı uyum yüzdesi',
        'Otomatik fotoğraf çekimi',
        'Tek başına çekim için sesli yönlendirme',
        'Gelişmiş analog film filtreleri (10 özel film)',
        'Gelişmiş fotoğraf düzenleme araçları',
        'Özel editoryal poz koleksiyonları',
      ],
    },
    settings: {
      title: 'Ayarlar',
      sections: {
        general: 'Genel',
        camera: 'Kamera',
        capture: 'Çekim & Kayıt',
        membership: 'Üyelik',
        legal: 'Bilgi & Gizlilik',
        data: 'Depolama',
      },
      language: 'Dil',
      cameraQuality: 'Kamera Kalitesi',
      qualityOptions: {
        standard: 'Standart (1080p)',
        high: 'Yüksek (1440p)',
        ultra: 'Ultra (4K destekliyse)',
      },
      defaultRatio: 'Varsayılan Kadraj Oranı',
      defaultOpacity: 'Varsayılan Hayalet Şeffaflığı',
      shutterSound: 'Deklanşör Sesi',
      haptics: 'Titreşim Geri Bildirimi',
      autoThreshold: 'Otomatik Çekim Eşiği',
      saveOriginal: 'Orijinal Fotoğrafı Koru',
      autoSaveToPhotos: 'Çekince Fotoğraflar’a kaydet',
      autoSaveToPhotosDesc: 'Yeni çekimler, Poz albümünün yanı sıra iPhone galerisine de eklenir.',
      autoSavePermissionLost: 'Galeri izni kapalı. Fotoğraf Poz albümünde duruyor.',
      autoSaveFailed: 'Galeriye eklenemedi. Fotoğraf Poz albümünde duruyor.',
      dateStamp: 'Varsayılan Tarih Damgası',
      showAlbumInfo: 'Albümde Teknik Bilgi Göster',
      premium: 'Pozora Premium',
      restorePurchases: 'Satın Alımları Geri Yükle',
      privacyPolicy: 'Gizlilik Politikası',
      termsOfUse: 'Kullanım Koşulları',
      support: 'Destek',
      about: 'Uygulama Hakkında',
      clearData: 'Yerel Verileri Temizle',
      clearDataTitle: 'Tüm yerel verileri temizle',
      clearDataDesc:
        'Cihazında saklanan tüm çekilmiş fotoğraflar, yüklediğin referanslar ve özel koleksiyonlar kalıcı olarak silinecek.',
      clearDataDone: 'Tüm yerel veriler temizlendi.',
      replayOnboarding: 'Tanıtımı Tekrar İzle',
      privacyContent:
        'Pozora, gizliliği temel ilke olarak benimser. Çektiğin fotoğraflar, yüklediğin referans görseller ve canlı kamera akışından elde edilen poz analizleri hiçbir sunucuya gönderilmez; tamamı cihazın üzerinde işlenir ve tarayıcı içi IndexedDB deposunda saklanır. Kamera erişimi yalnızca Kamera ekranı aktifken başlatılır ve ekrandan ayrıldığında derhal sonlandırılır. Kullanıcı hesabı zorunlu değildir ve üçüncü taraf reklam takibi bulunmaz.',
      termsContent:
        'Pozora kişisel yaratıcılık ve fotoğraf kompozisyonu için geliştirilmiştir. Uygulamaya yüklediğin referans görsellerin kullanım sorumluluğu kullanıcıya aittir. Çekilen fotoğraflar cihazında saklanır; cihaz verilerini silmen durumunda yedeklenmemiş fotoğraflar kurtarılamaz. Mobil mağaza sürümlerinde abonelik işlemleri ilgili platformun (App Store / Google Play) koşullarına tabidir.',
      supportContent:
        'Kamera erişimi, cihaz uyumluluğu veya geri bildirimlerin için: support@pozcamera.app — Tüm görüntü işleme cihaz üzerinde çalıştığından, kamera izni sorunlarında tarayıcı veya sistem gizlilik ayarlarından kamera yetkisini kontrol etmen önerilir.',
      aboutDesc:
        'Pozora — Hayalindeki kareyi yakala. Analog film hissini, profesyonel kamera ergonomi ve cihaz içi poz rehberiyle birleştiren monokrom mobil kamera.',
    },
  },
  en: {
    slogan: 'Capture your vision.',
    common: {
      skip: 'Skip',
      next: 'Continue',
      start: 'Get Started',
      back: 'Back',
      close: 'Close',
      cancel: 'Cancel',
      confirm: 'Confirm',
      delete: 'Delete',
      save: 'Save',
      saved: 'Saved',
      savedToPhotos: 'Saved to Photos.',
      photoPermission: 'To save the photo, allow Pozora to add photos in Settings.',
      photoExportFailed: 'Could not export the photo. Try again.',
      downloadStarted: 'Download started.',
      localPhotoSaveFailed: 'Could not save the photo in the app. Try again.',
      localStorageLoadFailed: 'Could not open the data stored in the app. Try again.',
      reset: 'Reset',
      done: 'Done',
      edit: 'Edit',
      share: 'Share',
      download: 'Download',
      search: 'Search',
      searchPlaceholder: 'Search poses, scenes, or styles...',
      loading: 'Loading...',
      empty: 'Nothing here yet',
      retry: 'Try Again',
      all: 'All',
      favorites: 'Favorites',
      collections: 'Collections',
      create: 'Create',
      rename: 'Rename',
      add: 'Add',
      on: 'On',
      off: 'Off',
      unsupported: 'Not supported on this device',
      previewMode: 'Preview',
    },
    nav: {
      discover: 'Discover',
      references: 'References',
      camera: 'Camera',
      albums: 'Albums',
      settings: 'Settings',
    },
    onboarding: {
      step1Title: 'Choose a pose you love.',
      step1Desc: 'Import any reference photo that inspires you straight from your gallery.',
      step2Title: 'Align the ghost overlay.',
      step2Desc: 'See your reference translucently over the live camera and refine your frame.',
      step3Title: 'Capture your vision.',
      step3Desc: 'Effortless posture, precise angles, and timeless photographs.',
    },
    discover: {
      title: 'Find your frame.',
      subtitle: 'Pick a pose you love, shoot your own version.',
      uploadRef: 'Upload Reference',
      usePose: 'Use pose',
      addFavorite: 'Add to favorites',
      favorited: 'Favorited',
      saveToCollection: 'Save to collection',
      noResults: 'No poses match this filter.',
      poseNotes: 'Framing Note',
      recommendedFilm: 'Suggested Film',
      autoCameraPreset: 'Auto camera preset',
      categories: {
        'for-you': 'For You',
        solo: 'Solo',
        couple: 'Couple',
        friends: 'Friends',
        group: 'Group',
        cafe: 'Cafe',
        street: 'Street',
        vacation: 'Vacation',
        beach: 'Beach',
        night: 'Night',
        mirror: 'Mirror',
        car: 'Car',
        seated: 'Seated',
        standing: 'Standing',
        closeup: 'Close-up',
        fashion: 'Fashion',
        natural: 'Candid',
        sunset: 'Sunset',
        birthday: 'Birthday',
        special: 'Occasions',
      },
    },
    references: {
      title: 'My References',
      subtitle: 'Your personal pose library, stored strictly on-device.',
      uploadTitle: 'Add reference photos',
      uploadSubtitle: 'Import one or multiple images from your gallery',
      selectFromGallery: 'Choose from Gallery',
      newCollection: 'New Collection',
      collectionNamePlaceholder: 'Collection name...',
      renameCollection: 'Rename Collection',
      deleteConfirmTitle: 'Delete reference',
      deleteConfirmBody: 'This reference photo will be permanently removed from this device.',
      openInCamera: 'Open in Camera',
      emptyTitle: 'No references yet',
      emptyBody: 'Upload inspiring photos from your gallery to overlay them on the live viewfinder.',
      itemCount: 'photos',
      assignCollections: 'Save to Collections',
      defaultCollections: {
        vacation: 'Vacation Poses',
        instagram: 'Editorial Ideas',
        couple: 'Couple Frames',
        cafe: 'Cafe Shots',
        night: 'Night Portraits',
      },
    },
    camera: {
      permissionTitle: 'Camera access required',
      permissionDenied:
        'Grant camera permission in your browser or system settings to start the live viewfinder.',
      permissionHttpsHint:
        'Note: Live camera access requires a secure HTTPS context or a physical mobile device.',
      requestPermission: 'Enable Camera',
      noCameraFound: 'No compatible camera was detected on this device.',
      initializing: 'Starting camera...',
      flash: 'Flash',
      timer: 'Timer',
      ratio: 'Ratio',
      grid: 'Grid',
      horizon: 'Level',
      exposure: 'Exposure',
      zoom: 'Zoom',
      flip: 'Switch Camera',
      filters: 'Filters',
      overlayModes: 'Guide Mode',
      selectReference: 'Select Reference',
      changeReference: 'Change',
      removeReference: 'Clear',
      fromGallery: 'Upload from Gallery',
      fromLibrary: 'Pick from My References',
      opacity: 'Opacity',
      lock: 'Lock',
      unlock: 'Unlock',
      hide: 'Hide',
      show: 'Show',
      mirror: 'Mirror',
      resetTransform: 'Reset Position',
      transformHint: 'Drag, pinch to zoom, and rotate with two fingers',
      poseAssistant: 'Pose Assistant',
      poseMatch: 'POSE MATCH',
      bodyMatch: 'Posture',
      frameMatch: 'Frame',
      autoCapture: 'Auto Capture',
      autoCaptureReady: 'Pose matched',
      autoThreshold: 'Threshold',
      soloVoice: 'Voice Guidance',
      voiceUnsupported: 'Speech synthesis is unavailable here; visual guidance remains active.',
      analyzingRef: 'Analyzing reference...',
      modelLoading: 'Loading on-device pose model...',
      modelUnavailable: 'On-device pose model could not load. Ghost Mode remains active.',
      modes: {
        ghost: 'Ghost Mode',
        silhouette: 'Silhouette Mode',
        outline: 'Outline Mode',
        skeleton: 'Skeleton Mode',
      },
      modeDesc: {
        ghost: 'Overlays the complete reference photo translucently.',
        silhouette: 'Isolates the subject from the background as a clean translucent cutout.',
        outline: 'Draws razor-thin silver contour lines around the subject.',
        skeleton: 'Maps normalized body joints and posture lines.',
      },
      guidance: {
        turn_left: 'Turn slightly left.',
        turn_right: 'Turn slightly right.',
        raise_right_arm: 'Raise your right arm.',
        lower_right_arm: 'Lower your right arm.',
        raise_left_arm: 'Raise your left arm.',
        lower_left_arm: 'Lower your left arm.',
        tilt_head: 'Tilt your head slightly.',
        lower_shoulder: 'Relax your shoulder slightly.',
        step_back: 'Step back slightly.',
        move_closer: 'Move closer to the camera.',
        center_frame: 'Move toward the center of the frame.',
        raise_camera: 'Raise the camera slightly.',
        lower_camera: 'Lower the camera slightly.',
        hold_pose: 'Great, hold your pose.',
        low_confidence: 'Subject unclear—adjust lighting or framing.',
        no_person: 'Waiting for subject in frame.',
      },
      voice: {
        countdown3: 'Three.',
        countdown2: 'Two.',
        countdown1: 'One.',
        captured: 'Photo captured.',
        matched: 'Great, hold your pose.',
      },
      cleanCaptureNote: 'Ghost overlays and guide lines are never included in saved photos.',
      autoPresetApplied: 'Pose camera preset applied automatically',
      lensFocal: 'Lens',
    },
    editor: {
      title: 'Studio',
      saveCopy: 'Save as Copy',
      saveChanges: 'Update',
      compare: 'Compare',
      undo: 'Undo',
      redo: 'Redo',
      resetAll: 'Reset',
      filters: 'Filters',
      adjust: 'Adjust',
      crop: 'Crop & Rotate',
      dateStamp: 'Date Stamp',
      tools: {
        brightness: 'Brightness',
        contrast: 'Contrast',
        saturation: 'Saturation',
        temperature: 'Temperature',
        tint: 'Tint',
        sharpness: 'Sharpness',
        shadows: 'Shadows',
        highlights: 'Highlights',
        grain: 'Grain',
        vignette: 'Vignette',
        fade: 'Fade',
        lightLeak: 'Light Leak',
        rotate: 'Rotate 90°',
      },
      originalPreserved: 'Original frame stays preserved in your archive.',
    },
    compare: {
      title: 'Compare',
      reference: 'Reference',
      captured: 'Captured',
      sideBySide: 'Side by Side',
      slider: 'Swipe Slider',
      ghost: 'Ghost Overlay',
      includeBrandMark: 'Add Pozora signature',
      exportTemplate: 'Export Template',
      shareComparison: 'Share Comparison',
      noReference: 'This photo was captured without a reference image.',
    },
    albums: {
      title: 'Albums',
      subtitle: 'Your analog film archive.',
      sections: {
        all: 'All Photos',
        favorites: 'Favorites',
        recent: 'Recent',
        edited: 'Edited',
        collections: 'Collections',
      },
      emptyTitle: 'Your film roll is empty',
      emptyBody: 'Captured frames will appear here chronologically and stay stored on your device.',
      openCamera: 'Open Camera',
      useAsReference: 'Use as Reference',
      saveToDevice: 'Save to Device',
      showInfo: 'Technical Info',
      deleteConfirm: 'Permanently delete this photo from your album?',
      compareWithRef: 'Compare with Reference',
      poseScoreLabel: 'Pose Match',
    },
    premium: {
      title: 'Pozora Premium',
      subtitle: 'Precision pose analysis, intelligent guide modes, and advanced analog film studio.',
      freeTier: 'Standard',
      premiumTier: 'Pozora Premium',
      pricingNotice: 'Pricing will be finalized upon App Store and Google Play launch.',
      storeNotice:
        'Live store billing is not connected in this web build. Native iOS and Android builds integrate StoreKit and Google Play Billing automatically.',
      subscribeCta: 'Awaiting Store Connection',
      restoreCta: 'Restore Purchases',
      restoreNotice:
        'No verifiable App Store or Google Play receipt was found in the browser preview.',
      monthlyPlan: 'Monthly Plan',
      yearlyPlan: 'Annual Plan',
      priceTba: 'Pricing TBA at launch',
      statusStandard: 'Standard Plan',
      statusPreviewActive: 'Preview Access Active',
      unlockPrompt: 'This feature is part of Pozora Premium.',
      exclusiveCollectionsTitle: 'Exclusive Pose Collections',
      exclusiveCollectionsSubtitle: 'Curated editorial series for Pozora Premium.',
      previewToggleTitle: 'Preview Test Access',
      previewToggleDesc:
        'Temporarily unlock Premium features in this web build for evaluation. No purchase or charge is simulated.',
      previewBanner: 'Premium preview · Saving & screenshots disabled',
      previewUnlockCta: 'Unlock',
      previewClearCta: 'Original',
      shieldTitle: 'Screenshot & Save Protected',
      shieldBody:
        'This effect is part of Pozora Premium. Unlock Pozora Premium to save, share, or download clean photographs.',
      cameraBlockTitle: 'Premium effect cannot be saved',
      cameraBlockBody:
        'You can preview this effect live, but saving or downloading requires Pozora Premium. You can still shoot cleanly with the same lens (mm).',
      shootWithoutEffect: 'Shoot Without Effect',
      upgradeToSave: 'Unlock Pozora Premium',
      featureLabels: {
        silhouette_mode: 'Silhouette Mode',
        outline_mode: 'Outline Mode',
        skeleton_mode: 'Skeleton Mode',
        pose_assistant: 'Smart Pose Assistant',
        auto_capture: 'Auto Capture',
        voice_guidance: 'Voice Guidance',
        advanced_filters: 'Advanced Analog Filters',
        advanced_editor: 'Advanced Photo Editor',
        exclusive_collections: 'Exclusive Pose Collections',
      },
      freeFeatures: [
        'Full live camera viewfinder',
        'Gallery reference import',
        'Ghost Mode & opacity control',
        'Core filters (Original, Silver 01, Noir, Classic)',
        'On-device photo saving',
        'Core film archive albums',
      ],
      premiumFeatures: [
        'Silhouette Mode — on-device subject cutout',
        'Outline Mode — precision silver contour guide',
        'Skeleton Mode — anatomical posture overlay',
        'Smart Pose Assistant & live match score',
        'Automatic pose-triggered shutter',
        'Solo hands-free voice guidance',
        'Advanced analog film filters (10 signature stocks)',
        'Advanced studio photo adjustments',
        'Exclusive editorial pose collections',
      ],
    },
    settings: {
      title: 'Settings',
      sections: {
        general: 'General',
        camera: 'Camera',
        capture: 'Capture & Storage',
        membership: 'Membership',
        legal: 'Legal & Support',
        data: 'Local Data',
      },
      language: 'Language',
      cameraQuality: 'Camera Quality',
      qualityOptions: {
        standard: 'Standard (1080p)',
        high: 'High (1440p)',
        ultra: 'Ultra (4K when supported)',
      },
      defaultRatio: 'Default Aspect Ratio',
      defaultOpacity: 'Default Ghost Opacity',
      shutterSound: 'Shutter Sound',
      haptics: 'Haptic Feedback',
      autoThreshold: 'Auto-Capture Threshold',
      saveOriginal: 'Preserve Original Photo',
      autoSaveToPhotos: 'Save shots to Photos',
      autoSaveToPhotosDesc: 'New shots are added to your iPhone library as well as your Pozora album.',
      autoSavePermissionLost: 'Photos access is off. Your shot is still in the Pozora album.',
      autoSaveFailed: 'Could not add the shot to Photos. It is still in the Pozora album.',
      dateStamp: 'Default Date Stamp',
      showAlbumInfo: 'Show Album Technical Info',
      premium: 'Pozora Premium',
      restorePurchases: 'Restore Purchases',
      privacyPolicy: 'Privacy Policy',
      termsOfUse: 'Terms of Use',
      support: 'Support',
      about: 'About Pozora',
      clearData: 'Clear Local Data',
      clearDataTitle: 'Clear all local data',
      clearDataDesc:
        'All captured photos, uploaded references, and custom collections stored on this device will be permanently erased.',
      clearDataDone: 'All local data has been cleared.',
      replayOnboarding: 'Replay Intro Guide',
      privacyContent:
        'Pozora is engineered for on-device privacy. Your captured photos, imported references, and live pose landmarks are never uploaded to external servers—everything runs locally and stays inside your device storage (IndexedDB). Camera hardware starts strictly when the Camera view is active and stops immediately when you leave. No account is required, and no ad-tracking SDKs are included.',
      termsContent:
        'Pozora is built for personal creative photography and composition guidance. You remain responsible for the rights to any reference images you import from your personal gallery. Photos are stored locally on your device; clearing browser or app data permanently deletes unsaved items. Native store subscriptions follow Apple App Store and Google Play terms.',
      supportContent:
        'For camera compatibility, feedback, or support: support@pozcamera.app — Because all processing occurs on-device, check your browser or OS camera privacy settings if the viewfinder does not start.',
      aboutDesc:
        'Pozora — Capture your vision. A monochrome mobile camera uniting analog film character, Leica-inspired restraint, and on-device pose alignment.',
    },
  },
  ...EXTRA_TRANSLATIONS,
};

export function detectSystemLanguage(): Language {
  if (typeof navigator === 'undefined') return 'tr';
  const lang = (navigator.language || 'tr').toLowerCase();
  if (lang.startsWith('tr')) return 'tr';
  if (lang.startsWith('de')) return 'de';
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('es')) return 'es';
  if (lang.startsWith('it')) return 'it';
  return 'en';
}
