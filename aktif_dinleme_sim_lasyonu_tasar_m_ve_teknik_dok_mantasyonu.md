# Aktif Dinleme Simülasyonu — Tasarım ve Teknik Dokümantasyon (GDD & Spec)

## 1. Proje Özeti ve Amaç
Bu proje, **15 dakikalık bir sınıf içi sunum** kapsamında katılımcılara aktif dinlemenin sadece "gürültüyü kesmek" değil, karşıdakinin duygusunu ve alt metnini yakalamak olduğunu deneyimleten, web tabanlı ve interaktif bir iletişim simülasyonudur.

### Temel Hedefler
* Katılımcıların ilk aşamada "erken çözüm üretme" ve "varsayımlara kapılma" reflekslerini açığa çıkarmak.
* İkinci aşamada, oyuncu amacın aktif dinleme olduğunu **bilse dahi** sistemi kandıramayacağı, iletişim karmaşıklığına dayalı bir ustalık ortamı sunmak.
* Sunum sonunda katılımcıların kendi gelişimlerini somut olarak görebilecekleri bir öğrenme çıktısı sağlamak.

---

## 2. Teknik Mimari ve Sınıf İçi Senkronizasyon

15 dakikalık kısıtlı sürede teknik aksaklıkları ve sunucu karmaşasını sıfırlamak için hafif bir **Web Uygulaması (HTML/CSS/JS)** mimarisi kullanılacaktır.

* **Tek Giriş Noktası (QR Kod):** Tüm sınıf tek bir QR kod üzerinden aynı web uygulamasına telefonlarından giriş yapar.
* **Ses ve Görüntü Senkronizasyonu:** 
  * Sınıfta ses karmaşası olmaması için telefonlardan ses çıkmaz.
  * Diyalog sesleri yalnızca sunum bilgisayarının **ortak hoparlöründen** verilir.
  * Sunum yapan kişi "Hazırsanız başlıyoruz" diyerek sesi başlattığında, katılımcılar telefon ekranlarından senkronize olarak etkileşime girer.
* **Hile / Önden Gitme Engeli (Erişim Kodları):**
  * Öğrencilerin sonraki senaryolara erkenden geçmesini engellemek için her aşama kilitlidir (`Henüz açık değil` uyarısı).
  * Sunucu yeni aşamaya geçerken ekrana o aşamanın **Erişim Kodunu** yansıtır; öğrenciler kodu girerek ilgili bölümü aktif eder.

---

## 3. Oyun Mekanikleri ve "Sistemi Kandırma" Çözümü

Oyuncunun aktif dinleme testinde olduğunu fark ettikten sonra mekaniği manipüle etmesini engellemek için zorluk, "amacı gizlemekten" çıkarılıp **"iletişim karmaşıklığına"** dönüştürülür:

1. **Çelişkili İpuçları (Alt Metin Okuma):** Karakterin kelimeleri rahat görünürken ses tonu veya bağlamı endişe/gerginlik barındırır. Oyuncu sadece bilgiye değil, duygusal gerilime göre tepki vermelidir.
2. **Gerilimli Sessizlik ve Erken Çözüm Kapanı:**
   * Karakterin sustuğu anlarda (örneğin *"Ne yapacağımı bilemiyorum..."*) 3 saniyelik bir sabır penceresi açılır.
   * Bu pencere boş bir zamanlayıcı değil, görsel/işitsel bir **gerilim barı** olarak tasarlanır (karakterin konuşmaktan vazgeçecekmiş gibi görünmesi).
   * Oyuncu gerilime dayanamayıp erken çözüm önerirse karakter *"Neyse, boş ver"* diyerek kabuğuna çekilir ve puan kesilir.
3. **Konuşma Yorgunluğu (Enerji Barı):** Aktif dinleme sürdürülebilir bir beceridir. Yanlış veya aceleci tepkiler oyuncunun dikkat/enerji barını tüketir. Enerji bittiğinde doğru soru sorulsa bile kazanılan puan düşer.
4. **Empati Eşik Testi ve Duygusal Rezonans Puanı:**
   * Aktif dinleme sadece iç sesi veya dış gürültüyü engellemek değildir.
   * Diyalog bittiğinde oyuncuya *"Karşıdaki o an ne hissediyordu?"* sorusu yöneltilir.
   * Doğru duyguyu eşleştiren oyuncu **Duygusal Rezonans** puanı kazanır.
5. **Kişisel İletişim Karnesi (Yapıcı Geri Bildirim):**
   * Oyuncuda "bilişsel öfke" yaratmamak için cezalandırıcı dil yerine yapıcı geri bildirim kullanılır.
   * Oyun sonunda oyuncunun sabır, netleştirme ve empati becerilerini gerçek hayat karşılıklarıyla gösteren bir karne sunulur.

---

## 4. Mikro Senaryo Yapısı (5 Ana Başlık)

Sunum temposunu yüksek tutmak için her diyalog **en fazla 30 saniye** sürer ve 2 cümleyle sorunu + alt metin duygusunu verir:

1. **Beklenmedik İş Krizi**
2. **Ev İçi Erteleme / Yük Paylaşımı**
3. **Öfkeli Müşteri / Hizmet Şikayeti**
4. **Arkadaş Arası Sınır İhlali**
5. **Yönetici ile Performans Beklentisi**

---

## 5. 15 Dakikalık Sınıf İçi Sunum Akışı

| Aşama | Süre | Uygulama ve Dinamik |
| :--- | :--- | :--- |
| **1. Giriş** | 2 dk | Oyunun gerçek amacı (aktif dinleme) gizlenir. Sınıf QR kod ile sisteme girer. |
| **2. Tuzak ve İfşa** | 5 dk | İlk erişim kodu verilir. Herkes telefonundan hızlıca mikro senaryoları oynar ve "erken çözüm" tuzaklarına düşer. |
| **3. Farkındalık ve Analiz** | 3 dk | Sınıfın toplu verileri ekrana yansıtılır. Kimseyi tek tek utandırmadan en çok yapılan iletişim hataları gösterilir. |
| **4. Canlı Ustalık Demosu** | 3 dk | Sunucu oyunu açar ve sesli düşünerek (iç sesi susturma, gerilimli sessizliği yönetme, duyguyu yakalama) canlı oynar. |
| **5. Final Testi (Öğrenme Çıktısı)** | 2 dk | Yeni bir erişim kodu verilir. Sınıf öğrendiği reflekslerle son senaryoyu oynar ve gelişim somut olarak ölçülür. |

---

## 6. Kapanış ve Gerçek Hayata Aktarım (3 Opsiyon)

Sunumun sınıfta kalmaması ve gerçek hayatta alışkanlığa dönüşmesi için şu 3 kapanış konseptinden biri (veya birleşimi) kullanılır:

* **Opsiyon 1 — "Ömür Boyu Seviye Sistemi" (Mental UI):** Gerçek hayattaki her zorlu sohbeti yeni bir "level" olarak kodlamak ve her aktif dinlemede zihindeki empati barının dolduğunu hayal etmek.
* **Opsiyon 2 — "Zihinsel Gözlemci" Kartı (Fiziksel Hatırlatıcı):** Katılımcılara cüzdanlarında veya masalarında taşıyabilecekleri, baktıklarında *"Şu an yargılamadan dinleyebilecek miyim?"* sorusunu tetikleyen küçük bir hatırlatıcı kart/çip vermek.
* **Opsiyon 3 — "Diyalog Analizcisi" Pratiği (Mikro Günlük):** Haftada bir kez yaşanan en zorlu diyaloğu 5 saniyede analiz etme görevi (*Ne vardı? Neyle yargıladım? Ne sormam gerekirdi?*).