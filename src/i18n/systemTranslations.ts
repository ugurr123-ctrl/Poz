import { Language } from '../types';

export interface SystemCopy {
  offlineMode: string;
  notifications: {
    sectionTitle: string;
    enableLabel: string;
    enableDesc: string;
    dailyPoseLabel: string;
    goldenHourLabel: string;
    reminderTimeLabel: string;
    testInstantCta: string;
    testBackgroundCta: string;
    testInstantTitle: string;
    testInstantBody: string;
    testBgTitle: string;
    testBgBody: string;
    bgScheduledNotice: string;
    instantSentNotice: string;
    permissionGranted: string;
    permissionDefault: string;
    permissionDenied: string;
    permissionUnsupported: string;
    deniedNotice: string;
    closedAppHint: string;
  };
  cameraPerm: {
    label: string;
    grantedDesc: string;
    promptDesc: string;
    deniedDesc: string;
    grantedBadge: string;
    promptBadge: string;
    deniedBadge: string;
    grantOnceCta: string;
    grantedToast: string;
  };
  pwa: {
    sectionTitle: string;
    installTitle: string;
    installDesc: string;
    installCta: string;
    iosGuideCta: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
  };
  cameraPro: {
    intensity: string;
    screenFlash: string;
    exposureBias: string;
  };
}

export const SYSTEM_COPY: Record<Language, SystemCopy> = {
  tr: {
    offlineMode: 'Çevrimdışı Mod — Cihaz Önbelleği',
    notifications: {
      sectionTitle: 'Arka Plan Bildirimleri',
      enableLabel: 'Uygulama kapalıyken bildirim gönder',
      enableDesc: 'Service Worker ve cihaz bildirimleriyle günlük poz ve altın saat hatırlatmaları.',
      dailyPoseLabel: 'Günlük poz ilhamı',
      goldenHourLabel: 'Altın saat ışık hatırlatması',
      reminderTimeLabel: 'Hatırlatma saati',
      testInstantCta: 'Anında test et',
      testBackgroundCta: 'Kapalıyken test (8 sn)',
      testInstantTitle: 'Pozora — Bildirimler Aktif',
      testInstantBody: 'Günlük poz ilhamları ve altın saat hatırlatmaları hazır.',
      testBgTitle: 'Pozora — Arka Plan Bildirimi',
      testBgBody: 'Uygulama arka planda veya kapalıyken bildirimler sorunsuz çalışıyor.',
      bgScheduledNotice: '8 saniye sonra arka plan bildirimi gönderilecek — uygulamayı kapatabilir veya küçültebilirsin.',
      instantSentNotice: 'Test bildirimi gönderildi.',
      permissionGranted: 'İzin verildi',
      permissionDefault: 'İzin bekleniyor',
      permissionDenied: 'Engellendi',
      permissionUnsupported: 'Desteklenmiyor',
      deniedNotice: 'Bildirim izni tarayıcı ayarlarından engellenmiş. İzin verdikten sonra tekrar dene.',
      closedAppHint: 'iPhone/Android cihazlarda uygulama kapalıyken bildirim almak için Pozora’yı ana ekrana eklemen önerilir.',
    },
    cameraPerm: {
      label: 'Kamera İzni',
      grantedDesc: 'Bir kez onaylandı; her girişte tekrar sorulmaz.',
      promptDesc: 'Kamera ilk açılışta bir kez izin ister ve bunu hatırlar.',
      deniedDesc: 'Tarayıcı veya cihaz ayarlarından kamera iznini açman gerekir.',
      grantedBadge: 'Hatırlandı',
      promptBadge: 'Tek seferlik',
      deniedBadge: 'Engelli',
      grantOnceCta: 'Bir kez onayla',
      grantedToast: 'Kamera izni onaylandı ve kaydedildi.',
    },
    pwa: {
      sectionTitle: 'Uygulama Kurulumu',
      installTitle: 'Ana Ekrana Ekle (PWA)',
      installDesc: 'Tam ekran kamera deneyimi ve uygulama kapalıyken bildirim desteği için kur.',
      installCta: 'Yükle',
      iosGuideCta: 'Nasıl kurulur?',
      iosTitle: 'iPhone / iPad’e Kurulum',
      iosStep1: 'Safari alt çubuğundaki Paylaş simgesine dokun.',
      iosStep2: 'Aşağı kaydır ve "Ana Ekrana Ekle" seçeneğine dokun.',
    },
    cameraPro: {
      intensity: 'Yoğunluk',
      screenFlash: 'Ekran Flaşı',
      exposureBias: 'Pozlama',
    },
  },
  en: {
    offlineMode: 'Offline Mode — Cached Locally',
    notifications: {
      sectionTitle: 'Background Notifications',
      enableLabel: 'Notify while app is closed',
      enableDesc: 'Deliver daily pose inspiration and golden hour reminders via Service Worker.',
      dailyPoseLabel: 'Daily pose inspiration',
      goldenHourLabel: 'Golden hour light reminder',
      reminderTimeLabel: 'Reminder time',
      testInstantCta: 'Send test now',
      testBackgroundCta: 'Closed-app test (8s)',
      testInstantTitle: 'Pozora — Notifications Active',
      testInstantBody: 'Daily pose ideas and golden hour alerts are ready.',
      testBgTitle: 'Pozora — Background Delivery',
      testBgBody: 'Background notifications work while Pozora is minimized or closed.',
      bgScheduledNotice: 'Background alert scheduled in 8 seconds — you can minimize or close the app now.',
      instantSentNotice: 'Test notification sent.',
      permissionGranted: 'Allowed',
      permissionDefault: 'Not set',
      permissionDenied: 'Blocked',
      permissionUnsupported: 'Unsupported',
      deniedNotice: 'Notifications are blocked in your browser settings. Enable them and try again.',
      closedAppHint: 'For reliable closed-app alerts on iOS & Android, install Pozora to your Home Screen.',
    },
    cameraPerm: {
      label: 'Camera Permission',
      grantedDesc: 'Approved once—won’t ask again on every visit.',
      promptDesc: 'Requested once on first camera entry and remembered automatically.',
      deniedDesc: 'Allow camera access in your browser or system settings.',
      grantedBadge: 'Remembered',
      promptBadge: 'One-time',
      deniedBadge: 'Blocked',
      grantOnceCta: 'Approve once',
      grantedToast: 'Camera permission approved and remembered.',
    },
    pwa: {
      sectionTitle: 'App Installation',
      installTitle: 'Install Pozora App',
      installDesc: 'Add to Home Screen for full-screen camera performance and closed-app notifications.',
      installCta: 'Install',
      iosGuideCta: 'How to install',
      iosTitle: 'Install on iPhone / iPad',
      iosStep1: 'Tap the Share button in the Safari toolbar.',
      iosStep2: 'Scroll down and tap "Add to Home Screen".',
    },
    cameraPro: {
      intensity: 'Intensity',
      screenFlash: 'Screen Flash',
      exposureBias: 'Exposure',
    },
  },
  de: {
    offlineMode: 'Offline-Modus — Lokal zwischengespeichert',
    notifications: {
      sectionTitle: 'Hintergrund-Benachrichtigungen',
      enableLabel: 'Benachrichtigen bei geschlossener App',
      enableDesc: 'Tägliche Posen-Ideen und Goldene-Stunde-Hinweise per Service Worker.',
      dailyPoseLabel: 'Tägliche Posen-Inspiration',
      goldenHourLabel: 'Goldene-Stunde-Erinnerung',
      reminderTimeLabel: 'Uhrzeit',
      testInstantCta: 'Sofort testen',
      testBackgroundCta: 'Hintergrund-Test (8s)',
      testInstantTitle: 'Pozora — Benachrichtigungen aktiv',
      testInstantBody: 'Tägliche Posen-Inspirationen und Licht-Hinweise sind bereit.',
      testBgTitle: 'Pozora — Hintergrund-Meldung',
      testBgBody: 'Benachrichtigungen funktionieren auch im Hintergrund.',
      bgScheduledNotice: 'In 8 Sekunden geplant – du kannst die App jetzt minimieren oder schließen.',
      instantSentNotice: 'Test-Benachrichtigung gesendet.',
      permissionGranted: 'Erlaubt',
      permissionDefault: 'Ausstehend',
      permissionDenied: 'Blockiert',
      permissionUnsupported: 'Nicht unterstützt',
      deniedNotice: 'Benachrichtigungen sind im Browser blockiert. Bitte in den Einstellungen erlauben.',
      closedAppHint: 'Installiere Pozora auf dem Startbildschirm für zuverlässige Meldungen im Hintergrund.',
    },
    cameraPerm: {
      label: 'Kameraberechtigung',
      grantedDesc: 'Einmalig bestätigt – wird nicht bei jedem Start erneut gefragt.',
      promptDesc: 'Wird beim ersten Kamerastart einmalig angefragt und gespeichert.',
      deniedDesc: 'Kamerazugriff bitte in den Browser- oder Systemeinstellungen erlauben.',
      grantedBadge: 'Gespeichert',
      promptBadge: 'Einmalig',
      deniedBadge: 'Blockiert',
      grantOnceCta: 'Einmal erlauben',
      grantedToast: 'Kamerazugriff bestätigt und gespeichert.',
    },
    pwa: {
      sectionTitle: 'App-Installation',
      installTitle: 'Pozora installieren',
      installDesc: 'Zum Startbildschirm hinzufügen für Vollbild-Kamera und Hintergrund-Meldungen.',
      installCta: 'Installieren',
      iosGuideCta: 'Anleitung',
      iosTitle: 'Auf iPhone / iPad installieren',
      iosStep1: 'Tippe in Safari auf das Teilen-Symbol.',
      iosStep2: 'Scrolle nach unten und wähle "Zum Home-Bildschirm".',
    },
    cameraPro: {
      intensity: 'Intensität',
      screenFlash: 'Display-Blitz',
      exposureBias: 'Belichtung',
    },
  },
  fr: {
    offlineMode: 'Mode Hors-Ligne — Cache Local',
    notifications: {
      sectionTitle: 'Notifications en Arrière-Plan',
      enableLabel: 'Notifier lorsque l’app est fermée',
      enableDesc: 'Rappels quotidiens de poses et d’heure dorée via le Service Worker.',
      dailyPoseLabel: 'Inspiration pose du jour',
      goldenHourLabel: 'Rappel lumière dorée',
      reminderTimeLabel: 'Heure du rappel',
      testInstantCta: 'Tester maintenant',
      testBackgroundCta: 'Test fermé (8s)',
      testInstantTitle: 'Pozora — Notifications actives',
      testInstantBody: 'Vos rappels de poses et d’heure dorée sont prêts.',
      testBgTitle: 'Pozora — Notification en arrière-plan',
      testBgBody: 'Les alertes fonctionnent même lorsque Pozora est fermée.',
      bgScheduledNotice: 'Notification programmée dans 8s — vous pouvez fermer ou réduire l’app.',
      instantSentNotice: 'Notification de test envoyée.',
      permissionGranted: 'Autorisée',
      permissionDefault: 'En attente',
      permissionDenied: 'Bloquée',
      permissionUnsupported: 'Indisponible',
      deniedNotice: 'Notifications bloquées dans votre navigateur. Activez-les puis réessayez.',
      closedAppHint: 'Ajoutez Pozora à l’écran d’accueil sur iOS/Android pour les alertes app fermée.',
    },
    cameraPerm: {
      label: 'Autorisation Caméra',
      grantedDesc: 'Validée une seule fois — plus demandée à chaque ouverture.',
      promptDesc: 'Demandée une seule fois au premier lancement de la caméra.',
      deniedDesc: 'Autorisez la caméra dans les réglages de votre navigateur.',
      grantedBadge: 'Mémorisée',
      promptBadge: 'Unique',
      deniedBadge: 'Bloquée',
      grantOnceCta: 'Autoriser une fois',
      grantedToast: 'Accès caméra validé et mémorisé.',
    },
    pwa: {
      sectionTitle: 'Installation App',
      installTitle: 'Installer Pozora',
      installDesc: 'Ajoutez à l’écran d’accueil pour la caméra plein écran et les notifications.',
      installCta: 'Installer',
      iosGuideCta: 'Comment faire',
      iosTitle: 'Installer sur iPhone / iPad',
      iosStep1: 'Appuyez sur le bouton Partager dans Safari.',
      iosStep2: 'Faites défiler et appuyez sur « Sur l’écran d’accueil ».',
    },
    cameraPro: {
      intensity: 'Intensité',
      screenFlash: 'Flash Écran',
      exposureBias: 'Exposition',
    },
  },
  es: {
    offlineMode: 'Modo Sin Conexión — Caché Local',
    notifications: {
      sectionTitle: 'Notificaciones en Segundo Plano',
      enableLabel: 'Notificar con la app cerrada',
      enableDesc: 'Recordatorios diarios de poses y hora dorada mediante Service Worker.',
      dailyPoseLabel: 'Inspiración diaria de poses',
      goldenHourLabel: 'Recordatorio de hora dorada',
      reminderTimeLabel: 'Hora del aviso',
      testInstantCta: 'Probar ahora',
      testBackgroundCta: 'Prueba cerrada (8s)',
      testInstantTitle: 'Pozora — Notificaciones Activas',
      testInstantBody: 'Tus recordatorios diarios de poses y luz están listos.',
      testBgTitle: 'Pozora — Aviso en Segundo Plano',
      testBgBody: 'Las notificaciones funcionan con la app minimizada o cerrada.',
      bgScheduledNotice: 'Aviso programado en 8 segundos — puedes minimizar o cerrar la app ahora.',
      instantSentNotice: 'Notificación de prueba enviada.',
      permissionGranted: 'Permitida',
      permissionDefault: 'Pendiente',
      permissionDenied: 'Bloqueada',
      permissionUnsupported: 'No compatible',
      deniedNotice: 'Las notificaciones están bloqueadas en tu navegador. Actívalas e inténtalo de nuevo.',
      closedAppHint: 'Instala Pozora en la pantalla de inicio en iOS/Android para alertas con la app cerrada.',
    },
    cameraPerm: {
      label: 'Permiso de Cámara',
      grantedDesc: 'Aprobado una vez — no volverá a preguntarte al entrar.',
      promptDesc: 'Se solicita una sola vez al abrir la cámara y se recuerda.',
      deniedDesc: 'Activa el acceso a la cámara en los ajustes del navegador.',
      grantedBadge: 'Recordado',
      promptBadge: 'Una vez',
      deniedBadge: 'Bloqueado',
      grantOnceCta: 'Aprobar una vez',
      grantedToast: 'Permiso de cámara aprobado y guardado.',
    },
    pwa: {
      sectionTitle: 'Instalación de App',
      installTitle: 'Instalar Pozora',
      installDesc: 'Añade a la pantalla de inicio para cámara a pantalla completa y notificaciones.',
      installCta: 'Instalar',
      iosGuideCta: 'Cómo instalar',
      iosTitle: 'Instalar en iPhone / iPad',
      iosStep1: 'Toca el botón Compartir en la barra de Safari.',
      iosStep2: 'Desplázate y toca "Añadir a pantalla de inicio".',
    },
    cameraPro: {
      intensity: 'Intensidad',
      screenFlash: 'Flash Pantalla',
      exposureBias: 'Exposición',
    },
  },
  it: {
    offlineMode: 'Modalità Offline — Cache Locale',
    notifications: {
      sectionTitle: 'Notifiche in Background',
      enableLabel: 'Notifica ad app chiusa',
      enableDesc: 'Promemoria giornalieri di pose e ora d’oro tramite Service Worker.',
      dailyPoseLabel: 'Ispirazione posa del giorno',
      goldenHourLabel: 'Promemoria ora d’oro',
      reminderTimeLabel: 'Orario promemoria',
      testInstantCta: 'Prova subito',
      testBackgroundCta: 'Test ad app chiusa (8s)',
      testInstantTitle: 'Pozora — Notifiche Attive',
      testInstantBody: 'I tuoi promemoria per pose e luce morbida sono pronti.',
      testBgTitle: 'Pozora — Notifica in Background',
      testBgBody: 'Le notifiche funzionano anche quando Pozora è chiusa.',
      bgScheduledNotice: 'Notifica pianificata tra 8 secondi — puoi ridurre o chiudere l’app ora.',
      instantSentNotice: 'Notifica di prova inviata.',
      permissionGranted: 'Consentite',
      permissionDefault: 'In attesa',
      permissionDenied: 'Bloccate',
      permissionUnsupported: 'Non supportate',
      deniedNotice: 'Le notifiche sono bloccate nel browser. Abilitale nelle impostazioni.',
      closedAppHint: 'Aggiungi Pozora alla schermata Home su iOS/Android per notifiche ad app chiusa.',
    },
    cameraPerm: {
      label: 'Permesso Fotocamera',
      grantedDesc: 'Concesso una volta — non verrà richiesto a ogni accesso.',
      promptDesc: 'Richiesto una sola volta al primo avvio della fotocamera.',
      deniedDesc: 'Consenti l’accesso alla fotocamera nelle impostazioni del browser.',
      grantedBadge: 'Memorizzato',
      promptBadge: 'Una volta',
      deniedBadge: 'Bloccato',
      grantOnceCta: 'Approva una volta',
      grantedToast: 'Permesso fotocamera approvato e memorizzato.',
    },
    pwa: {
      sectionTitle: 'Installazione App',
      installTitle: 'Installa Pozora',
      installDesc: 'Aggiungi alla schermata Home per fotocamera a schermo intero e notifiche.',
      installCta: 'Installa',
      iosGuideCta: 'Come fare',
      iosTitle: 'Installa su iPhone / iPad',
      iosStep1: 'Tocca il pulsante Condividi nella barra di Safari.',
      iosStep2: 'Scorri e tocca "Aggiungi alla schermata Home".',
    },
    cameraPro: {
      intensity: 'Intensità',
      screenFlash: 'Flash Schermo',
      exposureBias: 'Esposizione',
    },
  },
};
