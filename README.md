# POZ — Premium Camera & Pose Guide

**Hayalindeki kareyi yakala. / Capture your vision.**

POZ, beğendiğin referans fotoğrafları canlı kamera görüntüsünün üzerine yarı saydam katman (Ghost Mode) veya cihaz içi yapay zekâ rehberleri (Silhouette, Outline, Skeleton) olarak yansıtan, analog film efektli, monokrom tasarımlı mobil kamera uygulamasıdır.

---

## Kullanılan Teknolojiler

- **React 19 + TypeScript + Vite 8**
- **Tailwind CSS v4** (Monokrom siyah, grafit, titanyum ve metalik gümüş tasarım sistemi)
- **MediaDevices `getUserMedia` API** (Canlı ön/arka kamera, dinamik donanım yetenek kontrolü)
- **Canvas 2D Görüntü İşleme Motoru** (14 analog film filtresi, stüdyo düzenleme, temiz fotoğraf çıktısı, karşılaştırma şablonu)
- **MediaPipe Tasks Vision (`@mediapipe/tasks-vision`)**
  - `PoseLandmarker` (Referans ve canlı video üzerinde 33 eklem noktası tespiti, oran bağımsız poz uyumu ve akıllı yönlendirme)
  - `ImageSegmenter` (`selfie_segmenter` ile gerçek kişi segmentasyonu — Silhouette ve Sobel kenarlı Outline modu)
- **IndexedDB** (Tamamen cihaz içi kalıcı fotoğraf, referans, koleksiyon ve ayar depolaması)
- **Web Speech API** (Türkçe ve İngilizce sesli yönlendirme — Tek başına çekim modu)
- **Web Audio API & Vibration API** (Mekanik deklanşör sesi ve titreşim geri bildirimi)
- **Lucide React** (Minimalist teknik ikon seti)

---

## Kurulum ve Geliştirme

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat (port 3000)
npm run dev

# Tip ve sözdizimi kontrolü
npm run lint

# Üretim derlemesi oluştur
npm run build
```

---

## Kamera İzinleri ve Test Ortamı

- Tarayıcı güvenlik kuralları gereği `navigator.mediaDevices.getUserMedia` yalnızca **HTTPS** veya `localhost` üzerinde çalışır.
- Gömülü ön izleme (iframe) ortamlarında kamera izni kısıtlanırsa, uygulamayı doğrudan HTTPS bağlantısı üzerinden veya fiziksel bir iOS/Android cihazda açarak canlı kamera ve poz analizini test edebilirsin.
- Kamera ekranından çıkıldığında veya düzenleme stüdyosuna geçildiğinde aktif tüm `MediaStreamTrack` akışları gizlilik ve pil ömrü için anında kapatılır.
- Flaş (`torch`), donanım yakınlaştırma (`zoom`), pozlama telafisi (`exposureCompensation`) ve odaklama (`focusMode`) kontrolleri `track.getCapabilities()` üzerinden dinamik kontrol edilir; cihazın desteklemediği özellikler sahte şekilde aktif gösterilmez.

---

## Tamamlanan Özellikler

- **Marka Kimliği ve Tasarım**: Tamamen monokrom (`#080809`, `#101012`, `#292B30`, `#414349`, `#858991`, `#C9CDD3`, `#E1E3E7`, `#F3F4F6`), kamera lensli metalik POZ logosu, açılış animasyonu ve 3 adımlı ilk kullanım tanıtımı.
- **Keşfet Ekranı**: 20 kategorili yatay filtreleme, canlı arama, Pinterest tarzı asimetrik masonry akışı, favorileme, koleksiyona ekleme ve tek dokunuşla "Pozu kullan".
- **Referanslarım Ekranı**: Çoklu fotoğraf yükleme, IndexedDB kalıcı depolama, varsayılan ve özel koleksiyon oluşturma/yeniden adlandırma/silme, doğrudan kamerada açma.
- **Canlı Kamera & Ghost Mode**:
  - Ön/arka kamera geçişi, 1:1 / 3:4 / 4:3 / 9:16 kadraj, 3/5/10s zamanlayıcı, ızgara (Üçte Bir / Altın Oran), ufuk çizgisi (`DeviceOrientationEvent`).
  - %0–%100 metalik şeffaflık kaydırıcısı (varsayılan %40), tek parmak sürükleme, iki parmak büyütme/küçültme ve döndürme, yatay aynalama, kilitleme, tek dokunuşla gizleme ve sıfırlama.
  - **Temiz Çekim Garantisi**: Çekilen fotoğraf doğrudan temiz kamera akışından oluşturulur; hayalet katman, iskelet veya kılavuz çizgiler fotoğrafa dahil edilmez.
- **4 Referans Rehber Modu**: Ghost Mode, Silhouette Mode (MediaPipe ImageSegmenter), Outline Mode (maskeden gerçek Sobel kontur çıkarımı), Skeleton Mode (MediaPipe PoseLandmarker).
- **Akıllı Poz Asistanı, Otomatik Çekim & Sesli Yönlendirme**: Vücut oranlarından bağımsız poz/kadraj uyum skoru (`POZ UYUMU %XX`), Türkçe/İngilizce anlık yönlendirmeler, ayarlanabilir eşikli otomatik geri sayım çekimi ve Web Speech API sesli rehber.
- **14 Analog Filtre & Fotoğraf Düzenleme Stüdyosu**: Original, Silver 01, Silver 02, Film 98, Noir, Classic, Soft Flash, Warm Film, Cold Film, Night Flash, Dream, Disposable, Grain, Cinema Vintage; 12 ince ayar aracı, kırpma, döndürme, tarih damgası, geri/ileri al ve orijinali koruyarak kopya kaydetme.
- **Karşılaştırma & Paylaşım**: Yan yana, kaydırmalı ayırıcı ve hayalet karşılaştırma; isteğe bağlı POZ imzalı önce-sonra dışa aktarma şablonu.
- **Albümler, Premium ve Ayarlar**: Kronolojik film arşivi, tam Türkçe/İngilizce dil desteği, mağaza entegrasyonuna hazır Premium ekranı, gizlilik/kullanım koşulları ve onaylı yerel veri temizleme.

---

## Bilinen Sınırlamalar (Web Sürümü)

- **Uygulama İçi Satın Alma (IAP)**: Web sürümünde Apple StoreKit veya Google Play Billing bağlantısı bulunmaz; satın alma işlemi sahte olarak başarılı gösterilmez.
- **MediaPipe Model İndirme**: Silhouette, Outline, Skeleton ve Poz Asistanı ilk kullanımda MediaPipe WASM/model dosyalarını cihaz belleğine indirir. Tamamen çevrimdışı yerel paketleme için Capacitor derlemesinde modeller `public/models/` dizinine yerleştirilebilir.
- **Donanım Kamera Özellikleri**: Masaüstü web kameralarının çoğu flaş (`torch`) veya optik zoom desteklemez; bu kontroller ilgili cihazlarda pasif olarak gösterilir.

---

## iOS ve Android (Capacitor) Dönüşüm Adımları

Proje, `dist/` statik çıktısı ve modüler servis katmanı (`src/services/platformService.ts`, `src/storage/db.ts`) ile doğrudan Capacitor'a hazır tasarlanmıştır:

```bash
# 1. Capacitor çekirdeğini ve yerel eklentileri ekle
npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
npm install @capacitor/haptics @capacitor/filesystem @capacitor/share @capacitor/preferences

# 2. Capacitor projesini başlat
npx cap init "POZ" "app.poz.camera" --web-dir dist

# 3. Web uygulamasını derle ve yerel platformları ekle
npm run build
npx cap add ios
npx cap add android

# 4. İzinleri ekle
# iOS (ios/App/App/Info.plist):
#   NSCameraUsageDescription
#   NSPhotoLibraryAddUsageDescription
#   NSPhotoLibraryUsageDescription
# Android (android/app/src/main/AndroidManifest.xml):
#   android.permission.CAMERA
#   android.permission.READ_MEDIA_IMAGES

# 5. Senkronize et ve Xcode / Android Studio'da aç
npx cap sync
npx cap open ios
npx cap open android
```

Mağaza yayınında `src/services/platformService.ts` içindeki `requestStorePurchase` ve `restoreStorePurchases` fonksiyonları RevenueCat (`@revenuecat/purchases-capacitor`) veya `cordova-plugin-purchase` ile doğrudan bağlanabilir.
