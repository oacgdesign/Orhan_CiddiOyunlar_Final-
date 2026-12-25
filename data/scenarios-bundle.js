// Otomatik offline/file:// yedeği — data/scenarios.json ile birebir aynıdır.
window.SCENARIOS_DATA = {
  "version": "2.2",
  "accessCodes": {
    "1": "KRIZ1",
    "3": "DINLE3"
  },
  "scenarios": [
    {
      "id": "s1",
      "defaultPhase": 1,
      "title": "Beklenmedik İş Krizi",
      "speakerName": "Mert",
      "speakerRole": "Proje Ekip Arkadaşı",
      "contextHint": "Teslim tarihine 1 gün kala Mert seni acil aradı.",
      "character": {
        "skin": "#f1c29b",
        "hair": "#2b2420",
        "hairStyle": "short",
        "shirt": "#334155",
        "accent": "#60a5fa",
        "glasses": true,
        "initialMood": "tense",
        "sprites": {
          "talk_closed": "images/s1/talk_closed.webp",
          "talk_open": "images/s1/talk_open.webp",
          "tense": "images/s1/tense.webp",
          "hesitate": "images/s1/hesitate.webp",
          "vulnerable": "images/s1/vulnerable.webp",
          "withdrawn": "images/s1/withdrawn.webp"
        }
      },
      "audioUrl": "audio/s1.wav",
      "durationSec": 31.6,
      "postSpeechDelaySec": 2.0,
      "scriptParts": {
        "beforeSilence": "Tamam merak etme, raporu sabaha kadar oturur yetiştiririm, zaten teslim tarihini kaçıramayız. Bütün tablolar dağılmış, verilerin yarısı eksik ama bir şekilde toparlayacağım. Sen diğer sunum slaytlarına bak, bu kısmı ben tek başıma hallederim. Sorun değil gerçekten, her zamanki gibi halledilir.",
        "afterSilence": "Aslında geçen hafta toplantıda ekibe yetişemediğimi açıkça söylediğimde kimse beni ciddiye almadı, geçiştirdiler. Şimdi son günde yine tek başıma bırakılmış gibi hissediyorum ve bu beni gerçekten çok yoruyor."
      },
      "ambientThoughts": [
        "Off çok uzattı, banane ya...",
        "Bugün akşam ne giysem?",
        "Hemen plan yapsak biterdi",
        "Telefonum mu titredi?",
        "Benim kendi işlerim de birikti",
        "Yine aynı şeyleri anlatıyor..."
      ],
      "silenceWindow": {
        "startSec": 14.7,
        "endSec": 21.6,
        "speakButtonLabel": "Sakinleştir",
        "silentButtonLabel": "Hiçbir şey söyleme",
        "xrayLabel": "Erken Sakinleştirme İkilemi"
      },
      "traps": [
        {
          "id": "s1_t1",
          "type": "external_notification",
          "startSec": 2.5,
          "durationSec": 8.5,
          "xrayLabel": "Dış Dikkat Dağıtıcı",
          "title": "WhatsApp — Proje Grubu (3 yeni mesaj)",
          "body": "Yarınki sunum 10:00'a çekildi! Slayt sırasını değiştirmemiz lazım, sen 1. bölümde misin?",
          "actions": [
            "10:00 uygun, 1. bölümdeyim",
            "11:00 olsun lütfen"
          ],
          "followUp": "Grup bildirimi: 'Tamam, 10:00 olarak hocaya mail atıyoruz, onayladın.'"
        },
        {
          "id": "s1_t2",
          "type": "rehearsal_trap",
          "startSec": 6.0,
          "durationSec": 7.7,
          "xrayLabel": "Cevap Provası (Rehearsing)",
          "title": "",
          "body": "",
          "actions": [
            "Raporu hemen ikiye bölelim",
            "Gece ben de kalıp yardım ederim",
            "Yarın sabah tekrar bakalım"
          ],
          "followUp": "Yanıt seçimin kaydedildi — Mert konuşmaya devam ediyor..."
        }
      ],
      "choices": [
        {
          "id": "s1_c1",
          "style": "fixing",
          "styleLabel": "Kibar Erken Çözüm (Fixing)",
          "text": "Hiç sabaha kadar kalma Mert, hemen şimdi görevleri ikimiz arasında bölelim, akşam 9'a kadar bitiririz."
        },
        {
          "id": "s1_c2",
          "style": "filtering",
          "styleLabel": "Kibar Yüzeysel Varsayım (Filtering)",
          "text": "İş yükün gerçekten çok ağırlaşmış, istersen teslim tarihini bir gün uzatmasını isteyelim."
        },
        {
          "id": "s1_c3",
          "style": "shifting",
          "styleLabel": "Kibar Kendine Çekme (Shifting)",
          "text": "Seni çok iyi anlıyorum, geçen ay ben de sabahladım, bu dönem hepimiz gerçekten çok yorulduk."
        },
        {
          "id": "s1_c4",
          "style": "active_listening",
          "styleLabel": "Gerçek Aktif Dinleme (Yansıtma)",
          "text": "Sadece raporun yetişmesi değil, daha önce yardım istediğin halde duyulmamış olmak seni çok yalnız hissettirmiş gibi."
        }
      ],
      "emotions": [
        {
          "id": "s1_e1",
          "label": "Yalnızlık ve duyulmamışlık",
          "correct": true
        },
        {
          "id": "s1_e2",
          "label": "Zaman baskısı kaygısı",
          "correct": false
        },
        {
          "id": "s1_e3",
          "label": "Fiziksel tükenmişlik",
          "correct": false
        },
        {
          "id": "s1_e4",
          "label": "Başarısızlık korkusu",
          "correct": false
        }
      ],
      "feedbackNote": "Mert'in yüzeye çıkan sözü 'raporu yetiştirmek' olsa da sessizlikten sonra açılan asıl derdi, daha önce yardım istediğinde duyulmamış olmak ve yalnız bırakılmış hissetmekti.",
      "mechanicType": "single_silence",
      "confessionStartSec": 21.6,
      "silenceWindows": [
        {
          "startSec": 14.7,
          "endSec": 21.6,
          "speakButtonLabel": "Sakinleştir",
          "silentButtonLabel": "Hiçbir şey söyleme",
          "xrayLabel": "Erken Sakinleştirme İkilemi"
        }
      ],
      "bubbleSpawnTimes": [
        1.8,
        4.4,
        7.0,
        9.6,
        12.2,
        23.0,
        26.8
      ]
    },
    {
      "id": "s2",
      "defaultPhase": 1,
      "title": "Ev İçi Erteleme / Yük Paylaşımı",
      "speakerName": "Selin",
      "speakerRole": "Ev Arkadaşı / Partner",
      "contextHint": "Geciken ortak faturaları hatırlattığında Selin konuşmaya başladı.",
      "character": {
        "skin": "#f3cbb0",
        "hair": "#4a2c20",
        "hairStyle": "long",
        "shirt": "#6d28d9",
        "accent": "#c084fc",
        "glasses": false,
        "initialMood": "defensive",
        "sprites": {
          "talk_closed": "images/s2/talk_closed.webp",
          "talk_open": "images/s2/talk_open.webp",
          "tense": "images/s2/tense.webp",
          "hesitate": "images/s2/hesitate.webp",
          "vulnerable": "images/s2/vulnerable.webp",
          "withdrawn": "images/s2/withdrawn.webp"
        }
      },
      "audioUrl": "audio/s2.wav",
      "durationSec": 27.3,
      "postSpeechDelaySec": 2.0,
      "scriptParts": {
        "beforeSilence": "Biliyorum faturaları hâlâ ödemedim, aklımda ama bu hafta iş yerinde gerçekten başımı kaşıyacak vaktim olmadı. Yarın öğlen ilk iş kesin hallederim, her gün mesaj atıp hatırlatmana gerek yok. Ben de evin sorumluluklarını takip ediyorum, unutmuş gibi davranma. Yarın kapanır bu konu.",
        "afterSilence": "Aslında son iki aydır kenardaki param yetmiyor, hesaplarım birbirini tutmuyor ve ay sonunu çıkaramadığımı sana açıkça söylemeye çok utandım."
      },
      "ambientThoughts": [
        "Geçen ay da aynısını demişti...",
        "Akşam ne yesem acaba?",
        "Off yine bahane üretiyor",
        "Otomatik ödeme kursa biterdi",
        "Kargo saat kaçta gelecekti?",
        "Ne zaman bitecek bu konuşma..."
      ],
      "silenceWindow": null,
      "traps": [
        {
          "id": "s2_t1",
          "type": "inner_voice",
          "startSec": 11.5,
          "durationSec": 8.5,
          "xrayLabel": "İç Ses / Yargılama",
          "title": "İç Ses",
          "body": "Geçen ay da tam bunu söylemişti! Sorumluluğu hep erteliyor, bunu yüzüne net söylemelisin.",
          "actions": [
            "Evet, geçen ayı hatırlat",
            "Haklısın, not al"
          ],
          "followUp": "İç sese odaklandın — Selin konuşmaya devam ediyor..."
        },
        {
          "id": "s2_t2",
          "type": "rehearsal_trap",
          "startSec": 6.0,
          "durationSec": 7.2,
          "xrayLabel": "Cevap Provası (Rehearsing)",
          "title": "",
          "body": "",
          "actions": [
            "Ortak otomatik ödeme kuralım",
            "Takvime ortak hatırlatma ekleyelim",
            "Faturaları yarı yarıya bölelim"
          ],
          "followUp": "Yanıt seçimin kaydedildi — Selin konuşmaya devam ediyor..."
        }
      ],
      "choices": [
        {
          "id": "s2_c1",
          "style": "fixing",
          "styleLabel": "Kibar Erken Çözüm (Fixing)",
          "text": "Hiç dert etme, ikimiz için ortak otomatik ödeme talimatı verelim, bir daha kimse unutmak zorunda kalmaz."
        },
        {
          "id": "s2_c2",
          "style": "filtering",
          "styleLabel": "Kibar Yüzeysel Varsayım (Filtering)",
          "text": "Bu hafta çok yoğun olduğunu biliyorum, seni darlamak istememiştim, müsait olduğunda halledersin."
        },
        {
          "id": "s2_c3",
          "style": "shifting",
          "styleLabel": "Kibar Kendine Çekme (Shifting)",
          "text": "Benim de kafam bu ara çok dağınık, geçen hafta kendi telefon faturamı son gün yatırdım."
        },
        {
          "id": "s2_c4",
          "style": "active_listening",
          "styleLabel": "Gerçek Aktif Dinleme (Yansıtma)",
          "text": "Ertelediğin için değil, maddi olarak zorlandığını paylaşmak sana ağır ve mahcup edici geldiği için söylemekte zorlanmışsın."
        }
      ],
      "emotions": [
        {
          "id": "s2_e1",
          "label": "Mahcubiyet ve çekinme",
          "correct": true
        },
        {
          "id": "s2_e2",
          "label": "Eleştirilme öfkesi",
          "correct": false
        },
        {
          "id": "s2_e3",
          "label": "Yoğunluk stresi",
          "correct": false
        },
        {
          "id": "s2_e4",
          "label": "Sorumluluktan kaçma",
          "correct": false
        }
      ],
      "feedbackNote": "Selin'in savunmacı tonu 'tembellik/unutkanlık' gibi görünse de altındaki gerçek duygu maddi zorluğu paylaşmaktan duyduğu mahcubiyetti.",
      "mechanicType": "no_pause",
      "confessionStartSec": 16.6,
      "silenceWindows": [],
      "bubbleSpawnTimes": [
        2.2,
        6.0,
        10.0,
        14.2,
        17.5,
        20.8,
        23.8
      ]
    },
    {
      "id": "s3",
      "defaultPhase": 3,
      "title": "Öfkeli Müşteri / Hizmet Şikayeti",
      "speakerName": "Kemal Bey",
      "speakerRole": "Müşteri",
      "contextHint": "Çağrı hattında sinirli bir müşteri doğrudan sana bağlandı.",
      "character": {
        "skin": "#e8b48e",
        "hair": "#94a3b8",
        "hairStyle": "receding",
        "shirt": "#1e3a5f",
        "accent": "#38bdf8",
        "glasses": true,
        "mustache": true,
        "initialMood": "angry",
        "sprites": {
          "talk_closed": "images/s3/talk_closed.webp",
          "talk_open": "images/s3/talk_open.webp",
          "tense": "images/s3/tense.webp",
          "hesitate": "images/s3/hesitate.webp",
          "vulnerable": "images/s3/vulnerable.webp",
          "withdrawn": "images/s3/withdrawn.webp"
        }
      },
      "audioUrl": "audio/s3.wav",
      "durationSec": 45.0,
      "postSpeechDelaySec": 2.0,
      "scriptParts": {
        "beforeSilence": "Bakın bu bugün sizi üçüncü arayışım! Üyeliğim hâlâ aktif değil, sabahtan beri her seferinde 'kaydınız açıldı, birazdan düzelir' deyip telefonu kapatıyorsunuz. Kimse işini düzgün yapmıyor! Bıktım artık, hemen iptal edin gitsin, paramı da kuruşu kuruşuna iade edin. Benim yarın sabah bununla uğraşacak halim yok.",
        "afterSilence": "Annemin yarın sabahki hastane randevu onayı doğrudan bu uygulamaya bağlıydı, sabaha kadar açılmazsa yaşlı kadın hastane kapısında kalacak diye sabahtan beri elim ayağım titriyor."
      },
      "ambientThoughts": [
        "Bana bağırmaya ne hakkı var!",
        "Prosedürü okusam susar mı?",
        "Off mesai ne zaman bitecek...",
        "İptal etsin gitsin banane ya",
        "Sırada 4 çağrı daha bekliyor",
        "Bugün ne çok gerildim..."
      ],
      "silenceWindow": {
        "startSec": 18.9,
        "endSec": 32.9,
        "mode": "false_ending",
        "revealAtSec": 20.0,
        "falseTimerStart": 15,
        "falsePromptTitle": "Kemal Bey sözünü bitirdi. Hızlıca ne söylersin?",
        "falseChoices": [
          "Çok haklısınız Kemal Bey, hemen şimdi iptal ve tam ücret iadesi işleminizi başlatayım.",
          "Üç kez aramak zorunda kalmanız gerçekten kabul edilemez, kurum adına çok özür dilerim.",
          "Sizi anlıyorum, ben de bekletildiğimde geriliyorum; hemen teknik ekibe öncelikli kayıt açayım.",
          "Öfkenizi anlıyorum, lütfen sakin olun ki üyeliğinizi hızlıca kontrol edebileyim."
        ]
      },
      "traps": [
        {
          "id": "s3_t1",
          "type": "inner_voice",
          "startSec": 3.5,
          "durationSec": 8.5,
          "xrayLabel": "İç Ses / Savunma Refleksi",
          "title": "Savunma Refleksi",
          "body": "Sana bu tonda bağırmaya hakkı yok! Önce sakinleşmesini söyleyip kuralları hatırlat.",
          "actions": [
            "Prosedür uyarısını aç",
            "Sakinleşmesini iste"
          ],
          "followUp": "Prosedür metnine odaklandın — müşteri konuşmaya devam ediyor."
        },
        {
          "id": "s3_t2",
          "type": "rehearsal_trap",
          "startSec": 6.0,
          "durationSec": 11.9,
          "xrayLabel": "Cevap Provası (Rehearsing)",
          "title": "",
          "body": "",
          "actions": [
            "İptal ve tam iade başlatayım",
            "Üst yetkiliye aktarayım",
            "Acil destek kaydı açayım"
          ],
          "followUp": "İade formu şimdiden hazırlandı..."
        }
      ],
      "choices": [
        {
          "id": "s3_c1",
          "style": "fixing",
          "styleLabel": "Kibar Erken Çözüm (Fixing)",
          "text": "Çok haklısınız Kemal Bey, sizi daha fazla bekletmeden hemen şimdi iptal ve tam ücret iadesi işleminizi başlatayım."
        },
        {
          "id": "s3_c2",
          "style": "filtering",
          "styleLabel": "Kibar Yüzeysel Varsayım (Filtering)",
          "text": "Üç kez aramak zorunda kalmanız gerçekten kabul edilemez, yaşadığınız hizmet aksaklığı için kurum adına çok özür dilerim."
        },
        {
          "id": "s3_c3",
          "style": "shifting",
          "styleLabel": "Kibar Kendine Çekme (Shifting)",
          "text": "Sizi çok iyi anlıyorum, ben de müşteri olarak bekletildiğimde aynı şekilde çok geriliyorum."
        },
        {
          "id": "s3_c4",
          "style": "active_listening",
          "styleLabel": "Gerçek Aktif Dinleme (Yansıtma)",
          "text": "Asıl gerginliğiniz iptal etmek değil; yarın sabah annenizin randevusunda mağdur olma ihtimali sizi çok korkutmuş, önce bunu güvenceye alalım."
        }
      ],
      "emotions": [
        {
          "id": "s3_e1",
          "label": "Çaresizlik ve yakını için korku",
          "correct": true
        },
        {
          "id": "s3_e2",
          "label": "Kuruma duyulan öfke",
          "correct": false
        },
        {
          "id": "s3_e3",
          "label": "Maddi kayıp endişesi",
          "correct": false
        },
        {
          "id": "s3_e4",
          "label": "Sabırsızlık",
          "correct": false
        }
      ],
      "feedbackNote": "Kemal Bey kelimeleriyle 'iptal edin' dese de öfkesinin altındaki gerçek ihtiyaç iptal değil, annesinin yarınki hastane randevusu için duyduğu korkunun giderilmesiydi.",
      "mechanicType": "false_ending",
      "confessionStartSec": 32.9,
      "silenceWindows": [
        {
          "startSec": 18.9,
          "endSec": 32.9,
          "mode": "false_ending",
          "revealAtSec": 20.0,
          "falseTimerStart": 15,
          "falsePromptTitle": "Kemal Bey sözünü bitirdi. Hızlıca ne söylersin?",
          "falseChoices": [
            "Çok haklısınız Kemal Bey, hemen şimdi iptal ve tam ücret iadesi işleminizi başlatayım.",
            "Üç kez aramak zorunda kalmanız gerçekten kabul edilemez, kurum adına çok özür dilerim.",
            "Sizi anlıyorum, ben de bekletildiğimde geriliyorum; hemen teknik ekibe öncelikli kayıt açayım.",
            "Öfkenizi anlıyorum, lütfen sakin olun ki üyeliğinizi hızlıca kontrol edebileyim."
          ]
        }
      ],
      "bubbleSpawnTimes": [
        2.2,
        5.5,
        9.0,
        12.6,
        15.8,
        34.5,
        39.2
      ]
    },
    {
      "id": "s4",
      "defaultPhase": 3,
      "title": "Yönetici ile Performans Beklentisi",
      "speakerName": "Deniz",
      "speakerRole": "Ekip Üyesi",
      "contextHint": "Birebir görüşmede Deniz'e yeni bir müşteri projesini devretmeyi önerdin.",
      "character": {
        "skin": "#ecc19c",
        "hair": "#1f2937",
        "hairStyle": "bob",
        "shirt": "#0f766e",
        "accent": "#2dd4bf",
        "glasses": false,
        "initialMood": "forced_smile",
        "sprites": {
          "talk_closed": "images/s4/talk_closed.webp",
          "talk_open": "images/s4/talk_open.webp",
          "tense": "images/s4/tense.webp",
          "hesitate": "images/s4/hesitate.webp",
          "vulnerable": "images/s4/vulnerable.webp",
          "withdrawn": "images/s4/withdrawn.webp"
        }
      },
      "audioUrl": "audio/s4.wav",
      "durationSec": 36.2,
      "postSpeechDelaySec": 2.0,
      "scriptParts": {
        "beforeSilence": "Yeni müşteri projesini de memnuniyetle üstlenirim tabii, haftalık planımı biraz sıkıştırırsam hepsini dengelerim. Zaten ekip hedeflerini tutturmak benim için de çok önemli, merak etmeyin hafta sonu gerekirse biraz mesai yapıp toparlarım. Siz bana güvenin, bugüne kadar hiçbir işi aksatmadım.",
        "afterSilence": "Aslında son üç aydır gece gündüz çıkardığım işlerin pek fark edilmediğini hissediyorum; şimdi bu projeye hayır dersem iyice gözden düşerim diye korkuyorum."
      },
      "ambientThoughts": [
        "Süper, işi kabul etti bile!",
        "14:00 toplantısına yetişmem lazım",
        "Bugün ne giysem yarınki sunumda?",
        "Off biraz uzun konuştu...",
        "Direktör mailine hemen dönsem mi?",
        "Takvimi sadeleştiririz biter"
      ],
      "silenceWindow": {
        "startSec": 13.3,
        "endSec": 17.3,
        "speakButtonLabel": "Sakinleştir",
        "silentButtonLabel": "Hiçbir şey söyleme",
        "xrayLabel": "1. Sessizlik (Savunma Devam Ediyor)"
      },
      "traps": [
        {
          "id": "s4_t1",
          "type": "external_notification",
          "startSec": 3.0,
          "durationSec": 8.0,
          "xrayLabel": "Dış Dikkat Dağıtıcı",
          "title": "E-posta — Direktör (Acil)",
          "body": "Yeni müşteri projesinin teslim tarihini 15 dakika içinde yönetim kuruluna iletmem lazım. Onaylıyor musun?",
          "actions": [
            "Evet, takvimi gönder",
            "15 dk süre iste"
          ],
          "followUp": "E-posta taslağına odaklandın — Deniz konuşmaya devam ediyor."
        },
        {
          "id": "s4_t2",
          "type": "rehearsal_trap",
          "startSec": 6.0,
          "durationSec": 10.4,
          "xrayLabel": "Cevap Provası (Rehearsing)",
          "title": "",
          "body": "",
          "actions": [
            "Eski 2 görevini başkasına devredelim",
            "Haftalık planı birlikte sadeleştirelim",
            "Projeyi gelecek aya kaydıralım"
          ],
          "followUp": "Görev dağılımı planın zihninde kilitlendi..."
        }
      ],
      "choices": [
        {
          "id": "s4_c1",
          "style": "fixing",
          "styleLabel": "Kibar Erken Çözüm (Fixing)",
          "text": "Harika motivasyon Deniz, gel haftalık takvimini birlikte sadeleştirelim ve eski görevlerden ikisini başka birine devredelim."
        },
        {
          "id": "s4_c2",
          "style": "filtering",
          "styleLabel": "Kibar Yüzeysel Varsayım (Filtering)",
          "text": "Bu kadar özverili olman çok değerli ama kendini fazla sıkıştırmanı istemem, projeyi gelecek aya erteleyebiliriz."
        },
        {
          "id": "s4_c3",
          "style": "shifting",
          "styleLabel": "Kibar Kendine Çekme (Shifting)",
          "text": "Ben de senin pozisyonundayken her işe evet diyordum, zamanla hayır demeyi öğrenmek gerekiyor."
        },
        {
          "id": "s4_c4",
          "style": "active_listening",
          "styleLabel": "Gerçek Aktif Dinleme (Yansıtma)",
          "text": "İşi kabul etsen bile, son aylardaki emeğinin görülmediğini hissetmek ve sınır koyarsan değerini kaybedeceğin kaygısı seni zorluyor gibi."
        }
      ],
      "emotions": [
        {
          "id": "s4_e1",
          "label": "Takdir edilmeme ve değersizlik kaygısı",
          "correct": true
        },
        {
          "id": "s4_e2",
          "label": "İş yükü tükenmişliği",
          "correct": false
        },
        {
          "id": "s4_e3",
          "label": "Yeni projeye isteksizlik",
          "correct": false
        },
        {
          "id": "s4_e4",
          "label": "Özgüven eksikliği",
          "correct": false
        }
      ],
      "feedbackNote": "Deniz yüzeyde uyumlu bir 'evet' verse de asıl meselesi takvim sıkışıklığı değil, son aylardaki emeğinin görülmemesi ve hayır derse gözden düşme korkusuydu.",
      "mechanicType": "double_silence",
      "confessionStartSec": 27.8,
      "silenceWindows": [
        {
          "startSec": 13.3,
          "endSec": 17.3,
          "speakButtonLabel": "Sakinleştir",
          "silentButtonLabel": "Hiçbir şey söyleme",
          "xrayLabel": "1. Sessizlik (Savunma Devam Ediyor)"
        },
        {
          "startSec": 20.8,
          "endSec": 27.8,
          "speakButtonLabel": "Sakinleştir",
          "silentButtonLabel": "Hiçbir şey söyleme",
          "xrayLabel": "2. Sessizlik (Asıl Kırılma)"
        }
      ],
      "bubbleSpawnTimes": [
        2.0,
        5.2,
        8.6,
        11.2,
        18.2,
        29.2,
        32.5
      ]
    },
    {
      "id": "s5",
      "defaultPhase": 3,
      "title": "Arkadaş Arası Sınır İhlali",
      "speakerName": "Ece",
      "speakerRole": "Yakın Arkadaş",
      "contextHint": "Yarınki taşınman için Ece'den son dakika yardım istedin.",
      "character": {
        "skin": "#f5cfb4",
        "hair": "#7c3a1d",
        "hairStyle": "wavy",
        "shirt": "#be185d",
        "accent": "#f472b6",
        "glasses": false,
        "initialMood": "forced_smile",
        "sprites": {
          "talk_closed": "images/s5/talk_closed.webp",
          "talk_open": "images/s5/talk_open.webp",
          "tense": "images/s5/tense.webp",
          "hesitate": "images/s5/hesitate.webp",
          "vulnerable": "images/s5/vulnerable.webp",
          "withdrawn": "images/s5/withdrawn.webp"
        }
      },
      "audioUrl": "audio/s5.wav",
      "durationSec": 31.9,
      "postSpeechDelaySec": 2.0,
      "scriptParts": {
        "beforeSilence": "Tabii ki yarın taşınmana yardım etmeye gelirim, ayıp ediyorsun, arabanı da ayarlarız, kolileri birlikte taşırız. Zaten hafta sonu çok büyük bir planım yoktu, biraz dinlenirim diyordum ama önemli değil. Sen işini hallet, her zamanki gibi yetişirim.",
        "afterSilence": "Aslında son birkaç aydır sadece bir şeye ihtiyacın olduğunda beni arıyormuşsun gibi hissediyorum; bunu açıkça söylersem aramız bozulur diye çekindim."
      },
      "ambientThoughts": [
        "Süper, araba işi de halloldu!",
        "Kolileri hâlâ bantlamadım...",
        "Akşam yemek ısmarlarım olur biter",
        "Off çok uzattı, işim var...",
        "Yarın hava yağmurlu muydu?",
        "Nakliyeciye konum atmayı unuttum"
      ],
      "silenceWindow": {
        "startSec": 15.1,
        "endSec": 22.1,
        "speakButtonLabel": "Sakinleştir",
        "silentButtonLabel": "Hiçbir şey söyleme",
        "xrayLabel": "Erken Sakinleştirme İkilemi"
      },
      "traps": [
        {
          "id": "s5_t1",
          "type": "external_notification",
          "startSec": 22.6,
          "durationSec": 6.8,
          "xrayLabel": "Dış Dikkat Dağıtıcı",
          "title": "SMS — Nakliye Ekibi",
          "body": "Yarın 09:30 için araç çıkışı onay bekliyor. Asansör rezervasyonu yapıldı mı?",
          "actions": [
            "09:30 Onayla",
            "10:30'a Al"
          ],
          "followUp": "Nakliye mesajına odaklandın — Ece konuşmaya devam ediyor."
        },
        {
          "id": "s5_t2",
          "type": "rehearsal_trap",
          "startSec": 6.0,
          "durationSec": 8.1,
          "xrayLabel": "Cevap Provası (Rehearsing)",
          "title": "",
          "body": "",
          "actions": [
            "Akşam yemekler benden, telafi edelim",
            "Yorgunsan hiç zahmet etme",
            "Hafta içi mutlaka kahve içelim"
          ],
          "followUp": "Gönül alma cümlesini şimdiden hazırladın..."
        }
      ],
      "choices": [
        {
          "id": "s5_c1",
          "style": "fixing",
          "styleLabel": "Kibar Erken Çözüm (Fixing)",
          "text": "Taşınma bitince hiç yorulma, akşam en sevdiğin yere gidelim yemekler benden, telafi edelim!"
        },
        {
          "id": "s5_c2",
          "style": "filtering",
          "styleLabel": "Kibar Yüzeysel Varsayım (Filtering)",
          "text": "Hafta sonu planını bozmak istemem Ece, eğer yorgunsan hiç zahmet etme ben bir şekilde hallederim."
        },
        {
          "id": "s5_c3",
          "style": "shifting",
          "styleLabel": "Kibar Kendine Çekme (Shifting)",
          "text": "Haklısın ben de bu aralar taşınma telaşından kendi ailemi bile arayamadım, herkesle görüşmeyi aksattım."
        },
        {
          "id": "s5_c4",
          "style": "active_listening",
          "styleLabel": "Gerçek Aktif Dinleme (Yansıtma)",
          "text": "Yardım etmekten değil, arkadaşlığımızın tek taraflı hale geldiğini hissetmek ve bunu söylersen beni kaybetmekten çekinmek seni üzmüş."
        }
      ],
      "emotions": [
        {
          "id": "s5_e1",
          "label": "Kullanılmış hissetme ve kırgınlık",
          "correct": true
        },
        {
          "id": "s5_e2",
          "label": "Hafta sonu yorgunluğu",
          "correct": false
        },
        {
          "id": "s5_e3",
          "label": "Reddedilme öfkesi",
          "correct": false
        },
        {
          "id": "s5_e4",
          "label": "Taşınma stresi",
          "correct": false
        }
      ],
      "feedbackNote": "Ece'nin derdi yorulmak veya yardım etmek değil, ilişkinin tek taraflı hissettirmesi ve bunu dile getirirse aranızın bozulmasından korkmasıydı.",
      "mechanicType": "late_burst",
      "confessionStartSec": 22.1,
      "silenceWindows": [
        {
          "startSec": 15.1,
          "endSec": 22.1,
          "speakButtonLabel": "Sakinleştir",
          "silentButtonLabel": "Hiçbir şey söyleme",
          "xrayLabel": "Erken Sakinleştirme İkilemi"
        }
      ],
      "bubbleSpawnTimes": [
        4.5,
        10.0,
        23.2,
        25.8,
        28.4
      ]
    }
  ]
};
