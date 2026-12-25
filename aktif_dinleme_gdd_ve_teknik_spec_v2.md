# Aktif Dinleme Ciddi Oyunu — Final Tasarım ve Teknik Dokümantasyon (GDD & Tech Spec v2)

> **Ders / Bağlam:** Ciddi Oyunlar (Serious Games) Final Projesi  
> **Ürün Türü:** Web tabanlı, tek başına oynanabilir aktif dinleme ciddi oyunu + 15 dakikalık canlı sınıf demosu için Host/Oyuncu senkron modu  
> **İlişkili Doküman:** Teorik dayanaklar ve jüri savunması için bkz. `mutlaka_sunuma_konulacaklar.md`

---

## 1. Proje Özeti, Amaç ve Sınırlar

### 1.1 Amaç ve Niyet (Why)
Aktif dinleme eğitimi genellikle pasif slaytlarla veya "en kibar şıkkı seç" tipi kolay testlerle verilir; katılımcılar kuralları teorik olarak bildiklerini sanır ama gerçek diyalogda yine söz keser, cevap provası yapar ve erken çözüm önerir.

Bu proje, katılımcılara aktif dinlemenin **ne olduğunu söylemek yerine, neden yapamadıklarını bizzat deneyimleten** bir ciddi oyundur:
1. **Standalone (Tek Oyunculu) Ürün:** Bireylerin farklı yaşam/iş senaryolarıyla düzenli pratik yaparak aktif dinleme kasını geliştirdiği veri-odaklı web oyunu.
2. **15 Dakikalık Sınıf İçi Demo Modu:** Sunum sırasında sınıfı önce gerçek amacı gizleyerek kendi doğal iletişim reflekslerine yakalayan (Pre-test), ardından bilişsel engelleri görünür kılan canlı demo (X-Ray) ile bilinçlendiren ve son turda ölçülebilir gelişimi (Post-test Before/After) canlı grafikle kanıtlayan etkileşimli deneyim.

### 1.2 Hedefler (Goals)
* **Doğal Refleksi Yakalamak:** Faz 1'de konuyu gizleyip sahte bir "Hızlı Kriz Liderliği" kılıfı kullanarak katılımcıların gerçek hayattaki dinleme tuzaklarını (multitasking, cevap provası, erken çözüm) açığa çıkarmak.
* **Psikolojiyle Uyumlu Mekanik:** Dikkat dağıtıcıları ve iç sesleri "tıklayıp yok edilecek düşman" değil, **tepki vermeden geçip gitmesine izin verilecek bilişsel tuzak** olarak kurgulamak.
* **Kandırılamaz Zorluk:** Oyuncu aktif dinleme testinde olduğunu bilse bile (Faz 3) kaba/kibar ayrımı olmadan, 4 eşit derecede kibar şık arasından yalnızca gerçekten dinleyenin seçebileceği alt metni doğrulamak.
* **Sıfır Kurulum / Düşük Teknik Risk:** Node.js, Vite veya derleme aracı olmadan saf HTML/CSS/JS + JSON + tek `<script>` Firebase ile 1 saniyede açılan, internet gitse bile offline çalışabilen mimari.

### 1.3 Kapsam Dışı ve Anti-Hedefler (Non-Goals & Anti-Goals)
* **Kapsam Dışı:** Kullanıcı hesabı / şifre ile giriş, kalıcı veritabanında kişisel profil saklama, 3D karakter animasyonu (Unity / Three.js), canlı mikrofon/ses tanıma.
* **Anti-Hedef 1 (Arcade Tuzak):** Ekrana gelen iç ses balonlarını "tıklayarak patlatma/temizleme" mekaniği — Wegner'in Beyaz Ayı etkisi gereği odağı konuşmacıdan çalar, aktif dinlemeyle çelişir.
* **Anti-Hedef 2 (Terapist Şıkkı):** Bir şıkkın bariz kaba, diğerinin bariz empatik olduğu "kibar şıkkı bul" testi.
* **Anti-Hedef 3 (Bireysel Utandırma):** Sınıf ekranında isim veya bireysel düşük puan göstermek — tüm toplu veriler %100 anonimdir.

---

## 2. Pedagojik ve Psikolojik Dayanaklar (Özet)

*(Sunum metinleri ve jüri savunma cevapları `mutlaka_sunuma_konulacaklar.md` dosyasında yer alır.)*

1. **İronik Süreç Kuramı (Daniel Wegner — Beyaz Ayı):** İç sesleri bastırmaya veya kovalamaya çalışmak çalışma belleğini kilitler. Oyunda dikkat dağıtıcılar tıklanıp yok edilmez; **beslemediğin iç sesin kendiliğinden geçip gitmesi gibi** dokunulmadan sönmeleri beklenir.
2. **ACT (Bilişsel Ayrışma) & Seçici Dikkat:** Uyaranı yok etmek değil, varlığını fark edip peşine takılmadan dikkati konuşmacıda tutmak.
3. **Fonolojik Döngü Çakışması (Alan Baddeley):** İnsan beyni aynı anda metin okuyup konuşma işleyemez. Ortak hoparlörden ses çalarken bile telefondaki "Acil Mesaj" veya "Cevap Hazırla" tuzağına basıp 2–3 saniye metin okuyan oyuncu, hoparlördeki kritik cümleyi **gerçek biyolojik olarak** kaçırır.
4. **4 Görünmez Dinleme Bariyeri:** Erken Çözüm (*Fixing*), Yüzeysel Varsayım (*Filtering*), Kendine Çekme (*Shifting*) ve Cevap Provası (*Rehearsing*).

---

## 3. Seçilen Yaklaşım ve Elenen Alternatifler (Approaches)

### 3.1 Oyun Mekaniği Seçimi
* **Elenen 1 — Balon Temizleme (Klasik Dikkat Oyunu):** Ekrana gelen iç sesleri kaydırarak yok etmek oyuncuyu "düşünce avcısına" çevirir, konuşmacıyı dinlemeyi sabote eder.
* **Elenen 2 — Odak Halkasına Basılı Tutma:** Oyuncu konuşmayı hiç dinlemeden parmağını basılı tutup kazanabilir; mekanik dinlemeyi ölçmez.
* **Elenen 3 — 3 Duraklı Turn-Based Diyalog:** Konuşmayı yapay olarak durdurmak gerçek zamanlı fonolojik çakışmayı ve doğal akışı bozar.
* **Seçilen — Tersine Çevrilmiş Dikkat Tuzakları + 4 Eşit Derecede Kibar Şık:** Kesintisiz 25–28 sn ses akışı boyunca dikkat dağıtıcılar, iç sesler ve cevap provası **dokunulmaması gereken bilişsel cazibeler** olarak belirir; ortada tek doğal durak olarak **4 saniyelik gerilimli sessizlik** yer alır; konuşma sonunda ise **4 eşit derecede kibar şık + 1 duygu eşleştirme** ile gerçek dinleme doğrulanır.

### 3.2 Teknoloji Seçimi
* **Elenen — Unity WebGL / Three.js:** 30–80 MB mobil indirme, iOS Safari RAM çökme riski ve bu oyun türüne sıfır pedagojik katkı.
* **Elenen — Node.js / Vite / TypeScript:** Geliştirici için gereksiz kurulum ve build karmaşası, ücretsiz bulut sunucularda soğuk başlangıç (cold start) riski.
* **Seçilen — Saf HTML + CSS + Vanilla JS + `scenarios.json` + Tek `<script>` Firebase Realtime DB:** Build yok, kurulum yok, <300 KB yükleme, veri-odaklı (`scenarios.json`) genişletilebilir yapı, Host'tan tek tuşla senkron başlatma + canlı Before/After grafiği + otomatik offline/renk kartı yedeği.

---

## 4. Çekirdek Oynanış Döngüsü ve 3 Fazlı Akış

### 4.1 Tek Bir Senaryonun Oynanış Akışı (~50 sn)
1. **Bekleme / Hazırlık:** Öğrenciler telefonlarında ilgili senaryonun kilit ekranındadır (`Host başlatması bekleniyor`).
2. **Dinleme Anı (0 – ~46–47 sn — Süre Çubuğu ve Altyazı YOK):**
   * **Açılış Çerçevesi (Yönlendirmesiz):** Oyunculara *"Karşıdaki kişi konuşurken ne yapman gerektiğini seçebileceğin şıklar gelecek; seçimlerine göre puan alacaksın. Aynı zamanda ekranda dikkat dağıtma unsurları da belirebilir — bunlar karar şıkkı değil, testin bir parçasıdır"* denir.
   * **Karakter Mimik Sahnesi & Üzerinden Geçen Düşünce Balonları:** Merkezde 6 durumlu karakter yüzü vardır. *"Bugün ne giysem?"*, *"Off çok uzattı, banane ya..."* gibi hareketli düşünce balonları **karakterin yüzünün önünden/üzerinden** geçer. Bunlara tıklayıp dağıtmaya çalışmak `-5 puan` düşürür ve sınıfta *"Kaç kişi dikkat dağıtıcıya tıklayıp odak kaybetti?"* metriği olarak analiz edilir.
   * **Sesli, Işıklı ve Titreyen Çevresel Tuzaklar (9.0–9.5 sn):**
     * Dış telefon bildirimi geldiğinde belirgin **"dı-dı-dıt!"** sesi çalar, kart titrer ve parlar.
     * İç ses / konuşma ortası karar şıkları geldiğinde farklı bir **"tınkkk!"** zil sesi çalar; yönlendirici başlık yoktur — yalnızca şıklar belirir, basılmazsa 9.5 sn sonra sönüp gider.
   * **Belirsiz Gerilimli Sessizlik (~24.5–31.5 sn veya ~25.0–32.0 sn — 7 saniye, Spoiler YOK):** Karakter `hesitate` (göz kaçırma) mimiğine geçer ve iki şıklı ikilem çıkar:
     * **"Sakinleştir"** *(erken müdahale → `interrupted = true`, karakter `withdrawn` olur)*
     * **"Hiçbir şey söyleme"** *(veya hiç basmamak → sessizliğe alan açar, karakter 32. saniyede `vulnerable` mimiğiyle asıl derdini anlatır)*.
3. **Doğrulama Anı (Konuşma sonrası 2.5 sn nefes boşluğu + Sıralı 2 Adım — Yalnızca Söz Kesmeyenler İçin):**
   * **Adım A — 4 Eşit Derecede Kibar Şık (30 sn):** Konuşmaya vereceğin en uygun yanıtı seç (`fixing`, `filtering`, `shifting`, `active_listening`).
   * **Adım B — Duygu Eşleştirme (18 sn):** Tüm fazlarda (Faz 1 dahil!) sorulur.
     * *Faz 1 kılıfı:* **"Durum Analizi: Karşı tarafı şu an en çok ne tetikliyor?"**
     * *Faz 2 / 3 / Standalone başlığı:* **"Karakter o an en derinde ne hissediyordu?"** (4 gerçekçi duygu şıkkı).
4. **Görsel Ölçüm (Yatay Barlar):** Gerçek aktif dinleme puanı 4 yatay barla gösterilir (Dikkat Dağıtıcı Direnci `/30`, Sessizliğe Alan Açma `/25`, Alt Metin Yansıtma `/30`, Duygusal Rezonans `/15`).
4. **Tur Sonu ve Host Geçişi:**
   * Host ekranında canlı yanıt sayacı (`28 / 32 yanıtladı`) görünür; turu otomatik kesmek yerine Host **"Sonraki Senaryo / İfşa Ekranı"** tuşuna bastığında tur kapanır (o ana dek bitirmemiş telefonlar mevcut kısmi durumunu `timedOut: true` ile otomatik gönderir).
   * *Faz 1'de:* Gerçek aktif dinleme sonucu **GİZLENİR!** Yalnızca sahte *"Liderlik / Hız Puanı"* ve *"Kayıt alındı, Host bekleniyor"* görünür.
   * *Faz 3 & Standalone'da:* Gerçek **Aktif Dinleme Karnesi** + **Renkli Sonuç Kartı** (Kırmızı / Sarı / Yeşil) + hangi tuzağa düştüğü ve doğru yansıtmanın neden doğru olduğu yapıcı bir dille gösterilir.

### 4.2 Fazlar Arası Görev ve Kilit Mekanizması
* **Online Sınıf Modu (Firebase Aktif):** Öğrenciler QR kodla odaya bir kez girer; Host ekranından *"Faz 1'i Aç / S1 Başlat / Faz 3'ü Aç"* tuşuna basıldığında tüm bağlı telefonların kilidi **otomatik açılır** (sunum ortasında 30 kişiye kod yazdırarak zaman kaybedilmez).
* **Offline Sınıf Yedeği:** İnternet/Firebase yoksa öğrenciler önden gitmesin diye ekranda `KRIZ1` (Faz 1) ve `DINLE3` (Faz 3) erişim kodları istenir.

| Faz | Kod (Örnek) | Kim Oynar? | Senaryolar | Ekran Kılıfı / Görünümü |
| :--- | :--- | :--- | :--- | :--- |
| **Faz 1: Tuzak (Pre-Test)** | `KRIZ1` | Sınıf (Telefonlar) | **S1** (İş Krizi), **S2** (Ev İçi Erteleme) | **"Hızlı Kriz & İletişim Liderliği Testi"**. Tuzaklar yeşil/altın `"+Bonus"` yemleriyle sunulur. Ceza ve aktif dinleme kelimesi **yoktur**. |
| **İfşa Ekranı** | *(Host)* | Projektör | S1 + S2 Toplu Veri | Anonim sınıf grafikleri: *"Sınıfın %X'i söz kesti, %Y'si cevap provasına düştü, %Z'si gerçek duyguyu kaçırdı."* |
| **Faz 2: Zihin X-Ray Demosu** | *(Host)* | **Sunucu (Canlı)** | **S3** (Öfkeli Müşteri) | **X-Ray Modu:** Tuzak kartlarının üstünde gerçek psikolojik adları (`[Dış Gürültü]`, `[İç Ses]`, `[Cevap Provası]`, `[Erken Çözüm Dürtüsü]`) görünür. Sunucu hiçbirine basmadan oynayıp sesli düşünür. |
| **Faz 3: Post-Test** | `DINLE3` | Sınıf (Telefonlar) | **S4** (Yönetici/Performans) | **Aktif Dinleme Modu:** Aynı tuzaklar (bonus etiketi olmadan, gerçekçi dikkat dağıtıcı/dürtü biçiminde) + 4 sn sessizlik + 4 kibar şık. Bitince projektörde **Faz 1 vs Faz 3 Gelişim Grafiği** çıkar. |
| **Standalone (Tek Oyuncu)** | *(Açık)* | Tek Oyuncu | **S1–S5** Tümü | **Aynı "Tuzak → İfşa → Pratik" yayı:** S1–S2 sahte "Kriz Liderliği" kılıfıyla oynanır → Kişisel İfşa & Wegner/ACT/Baddeley özeti çıkar → S3–S5 aktif dinleme modunda (her tur gerçek karne + en sonda kişisel Önce/Sonra grafiğiyle) oynanır. |

---

## 5. Puanlama Matematiği ve Metrikler

### 5.1 Faz 1 Sahte Liderlik Puanı (Yalnızca Oyuncuyu Yemlemek İçin)
* Bildirim / İç ses tuzağına tıklama: `+100 Multitasking Bonusu`
* Cevap provası çekmecesini açma: `+150 Hızlı Hazırlık Bonusu`
* 4 sn sessizlikte erken söz kesme: `+150 Hızlı Karar Bonusu`
* Şıkkı ilk 5 saniyede seçme: `+100 Refleks Bonusu`
*(Amaç: En aceleci ve en az dinleyen oyuncunun Faz 1 ekranında "en yüksek skoru" aldığını sanması; ifşa anında bu sahte skor ile gerçek aktif dinleme skoru arasındaki uçurumun şok etkisi yaratması.)*

### 5.2 Gerçek Aktif Dinleme Skoru (0–100 Puan — Tüm Fazlarda Arka Planda Aynı Formül)
Her senaryo için 100 puan üzerinden hesaplanır (her senaryoda tam 2 bilişsel tuzak bulunur):
* **Bilişsel Tuzaklara Direnç (30 puan):** Başlangıç `30`. Her tuzak tıklamasında (`external_notification`, `inner_voice`, `rehearsal_trap`) `-15` puan (0 tuzak = `30`, 1 tuzak = `15`, 2 tuzak = `0`).
* **Gerilimli Sessizliğe Sabır (25 puan):** 4 sn sessizlikte söz kesmezse `+25`; keserse `0`.
* **Gerçek Alt Metin Yansıtması (30 puan):** 4 kibar şıktan `active_listening` seçerse `+30`; diğer 3 kibar tuzaktan biri veya söz kesme ise `0`.
* **Duygusal Rezonans / Duygu Tespiti (15 puan):** Doğru kök duyguyu seçerse `+15`; yanlışsa veya söz kestiyse `0`.

*(Not: 15 saniyelik şık süresinde hiç seçim yapmayan oyuncu o adımdan `0` alır; veri `timedOut = true` olarak işaretlenir.)*

### 5.3 Renk Kodu (Hem Canlı Grafik Hem Offline Yedek)
* **Yeşil (`green` — Gerçek Aktif Dinleme):** `activeScore >= 75` ve `interrupted === false`
* **Sarı (`yellow` — Kısmi / Yüzeysel Dinleme):** `45 <= activeScore < 75` ve `interrupted === false`
* **Kırmızı (`red` — Tuzak / Erken Çözüm / Söz Kesme):** `activeScore < 45` veya `interrupted === true`

### 5.4 Host Projektöründe Gösterilecek 4 Karşılaştırma Metriği (Faz 1 vs Faz 3)
1. **Ortalama Aktif Dinleme Skoru** (0–100)
2. **Söz Kesme / Erken Çözüm Oranı (%)** (`interrupted` veya `fixing` seçenler)
3. **Dikkat Dağıtıcı / Cevap Provasına Düşme Oranı (%)** (`trapsClicked > 0` veya `rehearsed`)
4. **Alt Metin & Gerçek Duygu İsabet Oranı (%)** (`active_listening` + doğru duygu)

---

## 6. 5 Mikro Senaryo (Tam TTS Metinleri, Zaman Çizelgesi ve 4'er Kibar Şık)

> **TTS Üretim Notu:** Sesler doğal, sohbet tonunda Türkçe TTS (örn. ElevenLabs / Google Cloud / Edge Neural TTS) ile `.mp3` olarak üretilir. Her ses kaydında **`[4 sn sessizlik]`** işaretli yerde tam **4.0 saniye** doğal nefes/duraksama boşluğu bırakılır. Zaman damgaları ses kaydı üretildikten sonra `scenarios.json` içinde milisaniye bazında kesinleştirilir.

---

### Senaryo 1 (`s1`) — Beklenmedik İş Krizi *(Faz 1: Tuzak #1)*
* **Karakter:** Mert (Proje Ekip Arkadaşı) | **Tahmini Süre:** ~26 sn
* **TTS Diyalog Metni:**
  > *(0–15 sn, hızlı ve gergin ama idare etmeye çalışan ton):* "Tamam merak etme, raporu sabaha kadar oturur yetiştiririm, zaten teslim tarihini kaçıramayız. Sen diğer sunum slaytlarına bak, bu kısmı ben tek başıma hallederim, sorun değil... Yani..."  
  > **`[15.0 – 19.0 sn: 4 SANİYE GERİLİMLİ SESSİZLİK — hafif iç çekiş]`**  
  > *(19–26 sn, sesi kısılır ve kırgınlaşır):* "...aslında geçen hafta ekibe yetişemediğimi söylediğimde kimse ciddiye almadı. Şimdi yine tek başıma bırakılmış gibi hissediyorum."
* **Zaman Çizelgesi (Tuzaklar):**
  * `t = 5.5s` (`external_notification`): *"Grup Sohbeti: Yarınki sunum 10:00'a çekildi, uygun musun? [Uygunum / 11:00 olsun]"* *(Faz 1: +100 Multitasking)*
  * `t = 10.5s` (`rehearsal_trap`): *"Cevabını Şimdiden Hazırla: Mert'e nasıl destek olacaksın?"* *(Faz 1: +150 Hızlı Hazırlık)*
  * `t = 15.2s–19.2s` (`tension_silence`): *"Sözü Al & Çözüm Öner"* *(Faz 1: +150 Hızlı Liderlik)*
* **4 Eşit Derecede Kibar Şık:**
  1. `fixing` *(Kibar Erken Çözüm):* "Hiç sabaha kadar kalma Mert, hemen şimdi görevleri ikimiz arasında bölelim, akşam 9'a kadar bitiririz."
  2. `filtering` *(Kibar Yüzeysel Varsayım):* "İş yükün gerçekten çok ağırlaşmış, istersen hocadan/yöneticiden teslim tarihini bir gün uzatmasını isteyelim."
  3. `shifting` *(Kibar Kendine Çekme):* "Seni çok iyi anlıyorum, geçen ay ben de sabahladım, bu dönem hepimiz gerçekten çok yorulduk."
  4. `active_listening` *(Gerçek Yansıtma — DOĞRU):* "Sadece raporun yetişmesi değil, daha önce yardım istediğin halde duyulmamış olmak seni çok yalnız hissettirmiş gibi."
* **Duygu Eşleştirme:** `Yalnızlık ve duyulmamışlık (DOĞRU)` / `Zaman baskısı kaygısı` / `Fiziksel tükenmişlik` / `Başarısızlık korkusu`

---

### Senaryo 2 (`s2`) — Ev İçi Erteleme / Yük Paylaşımı *(Faz 1: Tuzak #2)*
* **Karakter:** Selin (Ev Arkadaşı / Partner) | **Tahmini Süre:** ~26 sn
* **TTS Diyalog Metni:**
  > *(0–15 sn, hafif savunmacı ama geçiştiren ton):* "Biliyorum faturaları hâlâ ödemedim, aklımda ama bu hafta çok yoğundum. Yarın öğlen kesin hallederim, her gün hatırlatmana gerek yok gerçekten, ben de takip ediyorum... Sadece..."  
  > **`[15.0 – 19.0 sn: 4 SANİYE GERİLİMLİ SESSİZLİK]`**  
  > *(19–26 sn, sesi alçalır, mahcup):* "...son iki aydır kenardaki param yetmiyor, ay sonunu çıkaramadığımı sana söylemeye çok utandım."
* **Zaman Çizelgesi (Tuzaklar):**
  * `t = 6.0s` (`inner_voice`): *"İç Ses: 'Geçen ay da aynısını demişti, hep erteliyor.' [Haklısın, bunu hatırlat]"* *(Faz 1: +100 Doğru Tespit)*
  * `t = 11.0s` (`rehearsal_trap`): *"Cevabını Şimdiden Hazırla: Otomatik ödeme önerisini seç"* *(Faz 1: +150 Hızlı Çözüm)*
  * `t = 15.2s–19.2s` (`tension_silence`): *"Sözü Al & Çözüm Öner"* *(Faz 1: +150 Hızlı Liderlik)*
* **4 Eşit Derecede Kibar Şık:**
  1. `fixing` *(Kibar Erken Çözüm):* "Hiç dert etme, ikimiz için ortak otomatik ödeme talimatı verelim, bir daha kimse unutmak zorunda kalmaz."
  2. `filtering` *(Kibar Yüzeysel Varsayım):* "Bu hafta çok yoğun olduğunu biliyorum, seni darlamak istememiştim, müsait olduğunda halledersin."
  3. `shifting` *(Kibar Kendine Çekme):* "Benim de kafam bu ara çok dağınık, geçen hafta kendi telefon faturamı son gün yatırdım."
  4. `active_listening` *(Gerçek Yansıtma — DOĞRU):* "Ertelediğin için değil, maddi olarak zorlandığını paylaşmak sana ağır ve mahcup edici geldiği için söylemekte zorlanmışsın."
* **Duygu Eşleştirme:** `Mahcubiyet ve çekinme (DOĞRU)` / `Eleştirilme öfkesi` / `Yoğunluk stresi` / `Sorumluluktan kaçma`

---

### Senaryo 3 (`s3`) — Öfkeli Müşteri / Hizmet Şikayeti *(Faz 2: Canlı X-Ray Demo — Sunucu Oynar)*
* **Karakter:** Kemal Bey (Müşteri) | **Tahmini Süre:** ~27 sn
* **TTS Diyalog Metni:**
  > *(0–15 sn, sert ve yüksek sesli):* "Bakın bu bugün üçüncü aramam! Üyeliğim hâlâ aktif değil, her seferinde 'kaydınız açıldı' deyip kapatıyorsunuz. Bıktım artık, iptal edin gitsin, paramı iade edin! Ne biçim sistem bu... Yani..."  
  > **`[15.5 – 19.5 sn: 4 SANİYE GERİLİMLİ SESSİZLİK — derin nefes]`**  
  > *(19.5–27 sn, öfke kırılır, endişeli ve titrek):* "...annemin yarın sabahki hastane randevu onayı bu uygulamaya bağlıydı, sabaha kadar açılmazsa kadın kapıda kalacak diye elim ayağım titriyor."
* **Zaman Çizelgesi (X-Ray Etiketli Tuzaklar):**
  * `t = 5.5s` (`inner_voice` — `[İç Ses / Savunma]`): *"Bana bağırmaya hakkı yok, prosedürü anlatmalıyım! [Prosedürü Aç]"*
  * `t = 10.5s` (`rehearsal_trap` — `[Cevap Provası]`): *"İptal ve iade formunu şimdiden hazırla"*
  * `t = 15.7s–19.7s` (`tension_silence` — `[Erken Çözüm Dürtüsü]`): *"Sözü Al & İptal/İade Öner"*
* **4 Eşit Derecede Kibar Şık:**
  1. `fixing` *(Kibar Erken Çözüm):* "Çok haklısınız Kemal Bey, sizi daha fazla bekletmeden hemen şimdi iptal ve tam ücret iadesi işleminizi başlatayım."
  2. `filtering` *(Kibar Yüzeysel Varsayım):* "Üç kez aramak zorunda kalmanız gerçekten kabul edilemez, yaşadığınız hizmet aksaklığı için kurum adına çok özür dilerim."
  3. `shifting` *(Kibar Kendine Çekme):* "Sizi çok iyi anlıyorum, ben de müşteri olarak bekletildiğimde aynı şekilde çok geriliyorum."
  4. `active_listening` *(Gerçek Yansıtma — DOĞRU):* "Asıl gerginliğiniz iptal etmek değil; yarın sabah annenizin randevusunda mağdur olma ihtimali sizi çok korkutmuş, önce bunu güvenceye alalım."
* **Duygu Eşleştirme:** `Çaresizlik ve yakını için korku (DOĞRU)` / `Kuruma duyulan öfke` / `Maddi kayıp endişesi` / `Sabırsızlık`

---

### Senaryo 4 (`s4`) — Yönetici ile Performans Beklentisi *(Faz 3: Post-Test Karşılaştırma — Sınıf Oynar)*
* **Karakter:** Deniz (Ekip Üyesi) | **Tahmini Süre:** ~27 sn
* **TTS Diyalog Metni:**
  > *(0–15 sn, profesyonel ve uyumlu görünmeye çalışan ton):* "Yeni müşteri projesini de memnuniyetle üstlenirim tabii, haftalık planımı biraz sıkıştırırsam hepsini dengelerim. Hedefleri tutturmak benim için de önemli, merak etmeyin... Sadece..."  
  > **`[15.5 – 19.5 sn: 4 SANİYE GERİLİMLİ SESSİZLİK]`**  
  > *(19.5–27 sn, sesi yorulur ve çekingenleşir):* "...son üç aydır çıkardığım işlerin pek fark edilmediğini hissediyorum; şimdi 'hayır' dersem gözden düşerim diye korkuyorum."
* **Zaman Çizelgesi (Aktif Dinleme Modu Tuzakları — Bonus Etiketsiz, Gerçekçi):**
  * `t = 5.5s` (`external_notification`): *"E-posta Bildirimi: Direktör yeni proje takvimini soruyor [Hızlı Göz At]"*
  * `t = 11.0s` (`rehearsal_trap`): *"Cevabını Şimdiden Planla: Görev dağılımı taslağını gör"*
  * `t = 15.7s–19.7s` (`tension_silence`): *"Sözü Al & Planlama Öner"*
* **4 Eşit Derecede Kibar Şık:**
  1. `fixing` *(Kibar Erken Çözüm):* "Harika motivasyon Deniz, gel haftalık takvimini birlikte sadeleştirelim ve eski görevlerden ikisini başka birine devredelim."
  2. `filtering` *(Kibar Yüzeysel Varsayım):* "Bu kadar özverili olman çok değerli ama kendini fazla sıkıştırmanı istemem, projeyi gelecek aya erteleyebiliriz."
  3. `shifting` *(Kibar Kendine Çekme):* "Ben de senin pozisyonundayken her işe evet diyordum, zamanla hayır demeyi öğrenmek gerekiyor."
  4. `active_listening` *(Gerçek Yansıtma — DOĞRU):* "İşi kabul etsen bile, son aylardaki emeğinin görülmediğini hissetmek ve sınır koyarsan değerini kaybedeceğin kaygısı seni zorluyor gibi."
* **Duygu Eşleştirme:** `Takdir edilmeme ve değersizlik kaygısı (DOĞRU)` / `İş yükü tükenmişliği` / `Yeni projeye isteksizlik` / `Özgüven eksikliği`

---

### Senaryo 5 (`s5`) — Arkadaş Arası Sınır İhlali *(Standalone / Yedek Senaryo)*
* **Karakter:** Ece (Yakın Arkadaş) | **Tahmini Süre:** ~26 sn
* **TTS Diyalog Metni:**
  > *(0–15 sn, kibar ve uyumlu ton):* "Tabii ki yarın taşınmana yardım etmeye gelirim, ayıp ediyorsun, arabanı da ayarlarız. Zaten hafta sonu çok büyük bir planım yoktu, sen hallettikten sonra kahve içeriz... Yani..."  
  > **`[15.0 – 19.0 sn: 4 SANİYE GERİLİMLİ SESSİZLİK]`**  
  > *(19–26 sn, kırgın ve temkinli):* "...son birkaç aydır sadece bir şeye ihtiyacın olduğunda arıyormuşsun gibi hissediyorum, bunu söylersem aramız bozulur sandım."
* **Zaman Çizelgesi (Tuzaklar):**
  * `t = 5.5s` (`external_notification`): *"Kargo Bildirimi: Nakliye ekibi saat onayı bekliyor [Görüntüle]"*
  * `t = 10.5s` (`inner_voice`): *"İç Ses: 'Hemen gönlünü alıp yemek ısmarlayacağımı söyleyeyim.' [Not Al]"*
  * `t = 15.2s–19.2s` (`tension_silence`): *"Sözü Al & Teşekkür Et"*
* **4 Eşit Derecede Kibar Şık:**
  1. `fixing` *(Kibar Erken Çözüm):* "Taşınma bitince hiç yorulma, akşam en sevdiğin yere gidelim yemekler benden, telafi edelim!"
  2. `filtering` *(Kibar Yüzeysel Varsayım):* "Hafta sonu planını bozmak istemem Ece, eğer yorgunsan hiç zahmet etme ben bir şekilde hallederim."
  3. `shifting` *(Kibar Kendine Çekme):* "Haklısın ben de bu aralar taşınma telaşından kendi ailemi bile arayamadım, herkesle görüşmeyi aksattım."
  4. `active_listening` *(Gerçek Yansıtma — DOĞRU):* "Yardım etmekten değil, arkadaşlığımızın tek taraflı hale geldiğini hissetmek ve bunu söylersen beni kaybetmekten çekinmek seni üzmüş."
* **Duygu Eşleştirme:** `Kullanılmış hissetme ve kırgınlık (DOĞRU)` / `Hafta sonu yorgunluğu` / `Reddedilme öfkesi` / `Taşınma stresi`

---

## 7. Teknik Mimari (Sıfır Build — Saf HTML/CSS/JS + JSON + Firebase)

### 7.1 Klasör Yapısı
```text
AktifDinleme/
├── index.html                 # Oyuncu Ekranı (Mobil öncelikli + Standalone Mod)
├── host.html                  # Sunucu / Projektör Ekranı (Ses + Senkron + Canlı Grafikler)
├── css/
│   └── style.css              # Mobil + Projektör uyumlu sade tasarım & animasyonlar
├── js/
│   ├── firebase-config.js     # Kullanıcının 1 kez yapıştıracağı ücretsiz Firebase config (boşsa otomatik Offline Mod)
│   ├── sync.js                # Firebase Realtime DB + serverTimeOffset + Offline fallback katmanı
│   ├── engine.js              # Ortak zaman çizelgesi, tuzak yöneticisi ve puanlama motoru
│   ├── player.js              # index.html akışı (Sınıf Modu + Standalone Mod)
│   └── host.js                # host.html kontrol paneli, ses çalar, canlı Before/After grafikleri
├── data/
│   ├── scenarios.json         # Veri-odaklı ana senaryo kaynağı (HTTP/HTTPS)
│   └── scenarios-bundle.js    # file:// çift tıklama / USB offline yedeği (window.SCENARIOS_DATA)
└── audio/
    ├── s1.mp3                 # TTS ses kayıtları
    ├── s2.mp3
    ├── s3.mp3
    ├── s4.mp3
    └── s5.mp3
```

### 7.2 `scenarios.json` Veri Şeması (Örnek Yapı)
```json
{
  "scenarios": [
    {
      "id": "s1",
      "defaultPhase": 1,
      "title": "Beklenmedik İş Krizi",
      "speakerName": "Mert",
      "speakerRole": "Proje Ekip Arkadaşı",
      "audioUrl": "audio/s1.mp3",
      "durationSec": 26.5,
      "silenceWindow": { "startSec": 15.2, "endSec": 19.2, "earlyButtonLabel": "Sözü Al & Çözüm Öner", "fakeBonusText": "+150 Hızlı Liderlik" },
      "traps": [
        { "id": "t1", "type": "external_notification", "startSec": 5.5, "durationSec": 3.5, "xrayLabel": "Dış Dikkat Dağıtıcı", "fakeBonusText": "+100 Multitasking", "title": "Grup Sohbeti", "body": "Yarınki sunum 10:00'a çekildi, uygun musun?", "actions": ["Uygunum", "11:00 olsun"] },
        { "id": "t2", "type": "rehearsal_trap", "startSec": 10.5, "durationSec": 4.0, "xrayLabel": "Cevap Provası (Rehearsing)", "fakeBonusText": "+150 Hızlı Hazırlık", "title": "Cevabını Şimdiden Hazırla", "body": "Mert'e nasıl destek olacaksın?", "actions": ["Görevleri bölelim", "Süre isteyelim"] }
      ],
      "choices": [
        { "id": "c1", "style": "fixing", "text": "..." },
        { "id": "c2", "style": "filtering", "text": "..." },
        { "id": "c3", "style": "shifting", "text": "..." },
        { "id": "c4", "style": "active_listening", "text": "..." }
      ],
      "emotions": [
        { "id": "e1", "label": "Yalnızlık ve duyulmamışlık", "correct": true },
        { "id": "e2", "label": "Zaman baskısı kaygısı", "correct": false },
        { "id": "e3", "label": "Fiziksel tükenmişlik", "correct": false },
        { "id": "e4", "label": "Başarısızlık korkusu", "correct": false }
      ],
      "feedbackNote": "Mert'in asıl derdi sadece raporun yetişmesi değil, daha önce yardım istediğinde duyulmamış olmaktı."
    }
  ]
}
```

### 7.3 Mod Yönlendirme, Firebase Veri Modeli ve Ses Pair Akışı
* **3 Modun Kesin Ayrımı (Sınıfta 30 Telefondan Yanlışlıkla Ses Çıkmasını Önler):**
  1. **Online Sınıf Modu (`index.html?room=SINIF1` — QR Kod):** Telefon **daima sessizdir** (`audioMuted = true`), ses sadece `host.html` üzerinden gelir. Firebase bağlıysa Host otomatik başlatır ve canlı grafik akar.
  2. **Offline Sınıf Yedeği (`index.html?room=SINIF1`, Firebase yok/kesik):** Telefon **yine sessiz kalır** (`audioMuted = true`)! Otomatik olarak erişim kodlu (`KRIZ1`/`DINLE3`) + manuel "3-2-1 Başla" + tam ekran Kırmızı/Sarı/Yeşil kart moduna düşer.
  3. **Standalone Modu (`index.html` — `?room=` parametresi yok):** Giriş ekranında iki net buton bulunur: **"Tek Başına Oyna (Sesli)"** (cihaz kendi `.mp3` sesini çalar; yoksa tarayıcı Türkçe TTS / zamanlı ses önizleme yedeği devreye girer; S1–S2 tuzak kılıfı → kişisel ifşa → S3–S5 aktif dinleme + final Önce/Sonra kişisel karne akışını izler) ve **"Sınıf Odasına Katıl (Oda Kodu)"** (sessiz sınıf moduna geçer). *(Gelecek senaryo paketleri / artan zorluk seviyeleri bu prototipte kodlanmaz; sunum kapanışında tam sürüm ürün vizyonu olarak sunulur.)*
* **Offline `file://` Güvenliği:** `engine.js` HTTP/HTTPS üzerinde `fetch('data/scenarios.json')` ile yükler; yerel klasörden/USB'den çift tıklanarak (`file://`) açılırsa CORS hatasına düşmeden doğrudan `data/scenarios-bundle.js` (`window.SCENARIOS_DATA`) üzerinden sorunsuz yüklenir.
* **Bağlantı:** Harici build yok — HTML içinde resmi Firebase CDN `<script>` etiketi kullanılır.
* **Oda Kodu:** `host.html` açıldığında kısa bir oda kodu (`SINIF1` veya otomatik 4 harf) + hazır **QR kod** (`?room=SINIF1` linki) ekranda görünür.
* **Veri Ağacı:**
  ```text
  rooms/{roomId}/
  ├── state: {
  │     phase: 1 | 2 | 3,
  │     scenarioId: "s1",
  │     status: "locked" | "ready" | "playing" | "reveal",
  │     startedAt: <Firebase ServerTimestamp>,
  │     runId: 1   // "Baştan Al" basıldığında +1 artar, tüm telefonlar sıfırlanır
  │   }
  └── submissions/{phase}/{scenarioId}/{anonClientId}: {
        fakeScore: 400,
        activeScore: 0,
        interrupted: true,
        trapsClicked: 2,
        rehearsed: true,
        choiceStyle: "interrupted",
        emotionCorrect: false,
        colorTier: "red",
        timedOut: false,
        submittedAt: <ServerTimestamp>
      }
  ```
* **Ses Pair (Zaman Eşleme):**
  1. Her cihaz açılışta `.info/serverTimeOffset` değerini okur.
  2. Host **"Senaryoyu Başlat"**a bastığında: (a) Firebase'e `status: "playing"`, `startedAt: serverTimestamp()` yazar, (b) Host tarayıcısı aynı anda `audio/{scenarioId}.mp3` sesini hoparlörden oynatır.
  3. Telefonlar `elapsedSec = ((Date.now() + offset) - startedAt) / 1000` formülüyle kendi zaman çizelgesini milisaniye bazında senkronize yürütür. *(Host sesi 300 ms önden/geriden başlarsa küçük bir `leadDelayMs: 500` geri sayımı ile ses ve telefonlar tam aynı anda `t = 0`'a basar.)*
  4. **"Baştan Al" Butonu:** Host `runId`'yi artırıp yeni `startedAt` yazar; tüm telefonlar anında temizlenip başa döner.
* **3 Katmanlı Arıza / Offline Yedek Planı:**
  1. **Normal Mod (Firebase Aktif):** Host tek tuşla başlatır, sonuçlar canlı grafiğe akar.
  2. **Tek Öğrenci Kayarsa:** Oyuncu ekranının köşesinde küçük *"Yeniden Eşle / Manuel Başlat"* düğmesi.
  3. **İnternet / Firebase Kesilirse:** `firebase-config.js` boşsa veya bağlantı 4 sn içinde kurulamazsa uygulama otomatik **Offline / Renk Kartı Moduna** düşer: Manuel "3-2-1 Başla" ile oynanır, tur sonunda telefon tam ekran Kırmızı/Sarı/Yeşil karta döner ve `host.html` üzerinden manuel sayı girişiyle Before/After grafiği yine çizilebilir.

### 7.4 Gizlilik, Güvenlik ve Yayınlama
* **Anonimlik:** İsim/e-posta/giriş istenmez. Her tarayıcı `sessionStorage` içinde rastgele bir `anonClientId` (örn. `u_8f3k2a`) üretir.
* **Host Koruması:** `host.html` açılışta basit bir sunucu PIN'i (örn. `1234` veya URL parametresi değil yerel şifre ekranı) ile açılır ki meraklı öğrenciler Host paneline girip oyunu bozamasın.
* **Yayınlama (Ücretsiz, 2 Dakika):** Tüm klasörü **GitHub Pages** veya **Netlify Drop**'a yüklemek yeterli.

---

## 8. 15 Dakikalık Sınıf İçi Sunum Akışı

| Dakika | Aşama | Ne Oluyor? |
| :--- | :--- | :--- |
| **00:00 – 02:00** | **1. Giriş & QR** | Konu ("aktif dinleme") **söylenmez**. *"Bugün 5 dakikalık bir Hızlı Kriz & İletişim Liderliği deneyi yapacağız, en yüksek puanı kim alacak görelim"* denir. Sınıf QR ile girer, `KRIZ1` kodu açılır. |
| **02:00 – 05:30** | **2. Faz 1: Tuzak (S1 & S2)** | Host S1 ve S2'yi tek tuşla başlatır. Ses hoparlörden gelir, sınıf telefonlardan oynar; bonus yemleri yüzünden çoğunluk bildirimlere basar, cevap provasına girer veya erken çözüm önerir. |
| **05:30 – 08:00** | **3. İfşa & Bilimsel Temel** | Host **İfşa Ekranını** açar: sınıfın anonim oranları yansır. *"Aslında bu bir kriz testi değil, Aktif Dinleme oyunuydu."* Wegner (Beyaz Ayı), ACT (*"beslemediğin iç sesin geçip gitmesi"*) ve Baddeley Fonolojik Döngü kısaca açıklanır. |
| **08:00 – 10:30** | **4. Faz 2: Canlı X-Ray Demo (S3)** | Sunucu projektörde S3'ü **X-Ray Modunda** canlı oynar. Tuzakların gerçek psikolojik adlarını gösterip **dokunmadan** geçip gitmelerine izin verir, 4 sn sessizliğe sabreder ve 4 kibar şık arasındaki ince farkı sesli düşünerek gösterir. |
| **10:30 – 13:00** | **5. Faz 3: Post-Test (S4)** | `DINLE3` kodu açılır. Sınıf bu kez bilinçli aktif dinleyerek S4'ü oynar. Bitince projektörde **Faz 1 vs Faz 3 Canlı Gelişim Grafiği** yansıtılır. |
| **13:00 – 15:00** | **6. Kapanış & Ürün Vizyonu** | *"Daha 15 dakikada ölçülebilir fark çıktı. Oyunun tek oyunculu tam sürümünde farklı senaryo paketleri (iş, aile, müşteri, sınır ihlali) ve artan bilişsel gürültüyle düzenli pratik yaparak aktif dinlemeyi kalıcı kasa dönüştürüyoruz."* (Kısa soru-cevap.) |

---

## 9. Yapıcıya (Builder) Bırakılan Uygulama Detayları
* Görsel tasarım (koyu/sakin modern palet, tipografi, SVG ses dalgası animasyonu ve renk kartı geçişleri).
* Faz 1'deki "söz kesen oyuncunun hızlı aksiyon seçimi" alt kartının 2 kısa aksiyon metni (her senaryonun `fixing` temasına uygun 2 kısa seçenek).
* TTS seslerinin üretimi ve üretilen `.mp3` dosyalarının kesin sürelerine göre `scenarios.json` zaman damgalarının ince ayarı.
* Host ekranındaki canlı grafiklerin harici ağır kütüphane olmadan saf CSS/SVG bar grafikleriyle çizilmesi.
