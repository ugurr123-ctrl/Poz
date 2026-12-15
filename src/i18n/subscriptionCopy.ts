const en = {
  trial: 'Start 3-day free trial', after: 'After the 3-day trial, Apple charges',
  billing: 'Apple charges', monthly: 'per month', yearly: 'per year',
  renewal: 'Renews automatically unless canceled. Manage or cancel in Apple subscriptions.',
  pending: 'Apple is still processing your purchase. Access opens after confirmation.',
  unavailable: 'The App Store price is not available right now.',
  archive: 'You can still view and export your saved photos without a subscription.',
  manage: 'Manage subscription', privacy: 'Privacy', terms: 'Terms',
};
const copy: Record<string, typeof en> = {
  en,
  tr: { trial: '3 günlük ücretsiz denemeyi başlat', after: '3 günlük denemenin ardından Apple şu ücreti alır:',
    billing: 'Apple şu ücreti alır:', monthly: 'aylık', yearly: 'yıllık',
    renewal: 'İptal edilmezse otomatik yenilenir. Apple Abonelikler’den yönetebilir veya iptal edebilirsin.',
    pending: 'Apple işlemini henüz tamamlamadı. Onay gelince erişim açılır.',
    unavailable: 'App Store fiyatı şu an alınamıyor.',
    archive: 'Abonelik olmadan da kayıtlı fotoğraflarını görebilir ve dışa aktarabilirsin.',
    manage: 'Aboneliği yönet', privacy: 'Gizlilik', terms: 'Koşullar' },
  de: { trial: '3 Tage kostenlos testen', after: 'Nach 3 kostenlosen Tagen berechnet Apple', billing: 'Apple berechnet', monthly: 'pro Monat', yearly: 'pro Jahr', renewal: 'Verlängert sich automatisch, sofern du nicht kündigst. Verwalte dein Abo bei Apple.', pending: 'Apple bearbeitet den Kauf. Der Zugriff wird nach Bestätigung freigeschaltet.', unavailable: 'Der App-Store-Preis ist derzeit nicht verfügbar.', archive: 'Gespeicherte Fotos kannst du auch ohne Abo ansehen und exportieren.', manage: 'Abo verwalten', privacy: 'Datenschutz', terms: 'Bedingungen' },
  fr: { trial: 'Essayer gratuitement 3 jours', after: 'Après les 3 jours gratuits, Apple facture', billing: 'Apple facture', monthly: 'par mois', yearly: 'par an', renewal: 'Renouvellement automatique sauf résiliation. Gérez ou annulez dans vos abonnements Apple.', pending: 'Apple traite votre achat. L’accès sera activé après confirmation.', unavailable: 'Le prix App Store est momentanément indisponible.', archive: 'Vos photos enregistrées restent consultables et exportables sans abonnement.', manage: 'Gérer l’abonnement', privacy: 'Confidentialité', terms: 'Conditions' },
  es: { trial: 'Iniciar prueba gratuita de 3 días', after: 'Tras los 3 días gratuitos, Apple cobra', billing: 'Apple cobra', monthly: 'al mes', yearly: 'al año', renewal: 'Se renueva automáticamente salvo cancelación. Gestiona el plan en tus suscripciones de Apple.', pending: 'Apple está procesando tu compra. El acceso se activa al confirmarse.', unavailable: 'El precio del App Store no está disponible ahora.', archive: 'Puedes ver y exportar tus fotos guardadas sin suscripción.', manage: 'Gestionar suscripción', privacy: 'Privacidad', terms: 'Condiciones' },
  it: { trial: 'Inizia la prova gratuita di 3 giorni', after: 'Dopo 3 giorni gratuiti, Apple addebita', billing: 'Apple addebita', monthly: 'al mese', yearly: 'all’anno', renewal: 'Rinnovo automatico salvo disdetta. Gestisci o annulla negli abbonamenti Apple.', pending: 'Apple sta elaborando l’acquisto. L’accesso si attiva dopo la conferma.', unavailable: 'Il prezzo App Store non è disponibile al momento.', archive: 'Puoi vedere ed esportare le foto salvate senza abbonamento.', manage: 'Gestisci abbonamento', privacy: 'Privacy', terms: 'Condizioni' },
};
const actions: Record<string, { active: string; subscribe: string; noSubscription: string }> = {
  en: { active: 'Premium active', subscribe: 'Subscribe', noSubscription: 'No active subscription found.' },
  tr: { active: 'Premium aktif', subscribe: 'Abone Ol', noSubscription: 'Aktif abonelik bulunamadı.' },
  de: { active: 'Premium aktiv', subscribe: 'Abonnieren', noSubscription: 'Kein aktives Abonnement gefunden.' },
  fr: { active: 'Premium actif', subscribe: 'S’abonner', noSubscription: 'Aucun abonnement actif trouvé.' },
  es: { active: 'Premium activo', subscribe: 'Suscribirse', noSubscription: 'No se encontró ninguna suscripción activa.' },
  it: { active: 'Premium attivo', subscribe: 'Abbonati', noSubscription: 'Nessun abbonamento attivo trovato.' },
};
export const subscriptionCopy = (language: string) => {
  const locale = language.split('-')[0];
  return { ...(copy[locale] ?? en), ...(actions[locale] ?? actions.en) };
};
