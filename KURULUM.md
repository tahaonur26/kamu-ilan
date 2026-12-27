# Kurulum

Adımların çoğu bir kez yapılır. Bilgisayarda yapmak daha kolaydır.

## 1. GitHub
1. github.com'da `kamu-ilan` adında **herkese açık** bir depo aç. Uygulama yeni ilan listesini buradan okur; gizli depoda okuyamaz.
2. Bu klasördeki her şeyi (`.github` klasörü dahil) depoya yükle.
3. Settings > Secrets and variables > Actions > **Variables**: `ILETISIM_EPOSTA` ekle (gizlilik sayfasında görünür).

Aşağıdaki gizli bilgiler aynı sayfanın **Secrets** bölümüne eklenir. Bunları depoya dosya olarak yükleme, sohbete de yazma.

## 2. Firebase (bildirim)
1. console.firebase.google.com'da bir proje aç.
2. Android uygulaması ekle. Paket adı: `com.kamuilaneslestirici.app`. İndirdiğin `google-services.json` dosyasının içeriğini `FIREBASE_ANDROID` olarak ekle.
3. iPhone için iOS uygulaması ekle (aynı kimlik). `GoogleService-Info.plist` içeriğini `FIREBASE_IOS` olarak ekle. Apple hesabından aldığın APNs anahtarını Firebase > Project settings > Cloud Messaging bölümüne yükle.
4. Project settings > Service accounts > Generate new private key. İnen dosyanın içeriğini `FIREBASE_SUNUCU` olarak ekle. Bu anahtara sahip olan herkes bildirim gönderebilir, kimseyle paylaşma.

## 3. Deneme
1. Actions > Android iş akışını çalıştır. İmza bilgisi yoksa telefona kurulabilen bir deneme APK'sı çıkar.
2. Uygulamayı kur, aç ve bildirim iznini ver.
3. Firebase > Messaging bölümünden `yeni-ilan` konusuna bir deneme bildirimi gönder.

## 4. Mağaza
- **Google Play:** `ANDROID_IMZA` (imza dosyasının base64 hali) ve `ANDROID_IMZA_SIFRE` ekle. İş akışı mağazaya yüklenecek AAB dosyasını üretir. İmza dosyasını ve şifresini yedekle.
- **App Store:** `APPLE_ANAHTAR`, `APPLE_ANAHTAR_ID`, `APPLE_VEREN_ID`, `APPLE_TAKIM_ID` ekle.

## Bildirim ne zaman gider?
`www/ilanlar.json` dosyasına yeni ilan eklenip ana dala gönderildiğinde. 3 ilana kadar her biri için ayrı, daha fazlasında tek bir toplu bildirim gider. İlk yüklemede bildirim gitmez.
