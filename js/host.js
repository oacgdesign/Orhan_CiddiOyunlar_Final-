// ============================================================================
// Sunum / Projektör Paneli (host.html)
// Akış:
//   1. Giriş & QR
//   2. Bölüm 1: Uygulama (S1 Mert, S2 Selin)
//   3. Sonuçlar ve Analiz (Yalnızca anonim sınıf verisi & 4 yatay bar — ilke yok)
//   4. Bilimsel İlkeler (3 ilke tek tek ayrı slaytlar halinde: 1/3 -> 2/3 -> 3/3)
//   5. Bölüm 2: Uygulama (S3 Kemal Bey, S4 Deniz, S5 Ece — sınıfla birlikte!)
//   6. Karşılaştırma & Kapanış (Bölüm 1 vs Bölüm 2)
// ============================================================================
(function () {
  const root = document.getElementById('host-root');
  const syncBadge = document.getElementById('host-sync-badge');
  const audioBadge = document.getElementById('host-audio-badge');
  const navEl = document.getElementById('host-phase-nav');
  const esc = window.ActiveScenarioUI.escapeHtml;

  const ROOM_ID = 'SINIF1';
  const HOST_PIN = '2026'; // Sunum kontrol panelini meraklı öğrencilerden korumak için yönetici PIN'i
  const PIN_SESSION_KEY = 'aktif_dinleme_host_pin_ok';
  let scenariosData = null;
  let sync = null;
  let audioCtrl = null;
  let audioLoadedCount = 0;
  let audioTotalCount = 5;
  let activeTab = 'intro'; // 'intro' | 'faz1' | 'reveal' | 'principles' | 'faz2' | 'compare' | 'closing'
  let principleIndex = 0; // 0..3 (tek tek slayt geçişi)
  let closingPage = 0; // 0: Gerçek Hayat Örnekleri, 1: Kapanış & Ürün Vizyonu
  let runCounter = 1;
  let allSubmissions = {};
  let demoData = null;
  let hostTimelineTimer = null;
  let hostCharStage = null;

  const manualCounts = {
    faz1: { red: 0, yellow: 0, green: 0 },
    faz3: { red: 0, yellow: 0, green: 0 }
  };

  const PRINCIPLES = [
    {
      num: '1 / 4',
      tag: 'Daniel Wegner (1987) — İronik Süreç Kuramı',
      title: '"Beyaz Ayı" Etkisi: Dikkat Dağıtıcıyla Savaşmak Odağı Bozar',
      lead: 'Adını psikolog Daniel Wegner\'in Dostoyevski\'den esinlenen ünlü deneyinden alır: Katılımcılara "5 dakika boyunca kesinlikle beyaz ayı düşünme" dendiğinde, beyin sürekli "acaba düşündüm mü?" diye kontrol ettiği için beyaz ayı akıllarından hiç çıkmamıştır.',
      takeaway: 'Aynı mekanizmayla ekrandaki dikkat dağıtıcı balonları tıklayıp kapatmaya çalıştığınız her an çalışma belleğiniz o uyarana kilitlenir; konuşanı dinleyecek kapasiteniz kalmaz.'
    },
    {
      num: '2 / 4',
      tag: 'ACT (Bilişsel Ayrışma) & Seçici Dikkat',
      title: 'Tıpkı Gerçek Hayatta Beslemediğin Bir İç Sesin Geçip Gitmesi Gibi',
      lead: 'Aktif dinleme, kafanın içindeki sesleri ya da gelen bildirimleri yok etmek değildir. Onların orada olduğunu fark edip, sinirini bozsa bile peşine takılmadan dikkati bilinçli olarak konuşmacıya geri vermektir.',
      takeaway: 'Gelen yazıları fark edeceksiniz, sinirinizi bozacak — ama kapatmaya çalışmayın, dikkatinizi ortaya, karşınızdaki kişiye verin.'
    },
    {
      num: '3 / 4',
      tag: 'Alan Baddeley — Çalışma Belleği & Fonolojik Döngü',
      title: 'Beyin Aynı Anda Metin Okuyup Konuşma İşleyemez',
      lead: 'İnsan beyninin sözel işleme kanalı tek şeritlidir. Karşıdaki henüz konuşurken "vereceğim cevabı şimdiden seçeyim" diye şıkları okuduğunuz saniyede, cümlenin sonundaki asıl duyguyu biyolojik olarak kaçırırsınız.',
      takeaway: 'Aynı nedenle kısa bir telefon bildirimini "sadece kaydırıp kapatayım" diye baktığınızda bile göz metni istemsizce okur (Stroop etkisi) ve konuşmanın kritik anı kaçar.'
    },
    {
      num: '4 / 4',
      tag: 'Oyundaki Mekanik & Gerçek Hayat Ayrımı',
      title: 'Telefonun "Sessize Al" Tuşu Vardır Ama Zihnimizin Yoktur',
      lead: 'Oyundaki bildirim kartında "Sessize Al" değil, "Oku ve Yanıtla" var: Oyuncu oraya bastığında körlemesine susturmuyor; mesajı okuyup karar vererek multitasking yapıyor. Düşünce balonları ise zihnimizin içidir — kapatma tuşu yoktur.',
      takeaway: 'Şimdi bu 4 esası bilerek Bölüm 2\'deki 3 yeni senaryoyu (Kemal Bey, Deniz ve Ece) aktif dinleyerek oynayalım ve farkı karşılaştıralım!'
    }
  ];

  const TABS = [
    { id: 'intro', label: '1. Giriş & QR' },
    { id: 'faz1', label: '2. Bölüm 1: Uygulama (S1–S2)' },
    { id: 'reveal', label: '3. Sonuçlar ve Analiz' },
    { id: 'principles', label: '4. Bilimsel İlkeler (1–4)' },
    { id: 'faz2', label: '5. Bölüm 2: Uygulama (S3–S5)' },
    { id: 'compare', label: '6. Karşılaştırma' },
    { id: 'closing', label: '7. Kapanış & Örnekler' }
  ];

  function stopHostPlayback() {
    if (hostTimelineTimer) {
      clearInterval(hostTimelineTimer);
      hostTimelineTimer = null;
    }
    if (audioCtrl) audioCtrl.stop();
    if (hostCharStage) {
      hostCharStage.destroy();
      hostCharStage = null;
    }
  }

  function getPlayerJoinUrl() {
    const base = window.location.href.replace(/host\.html(\?.*)?$/i, 'index.html');
    return base + '?room=' + encodeURIComponent(ROOM_ID);
  }

  function getFazSubmissions(phase) {
    if (demoData) {
      return phase === 1 ? demoData.faz1 : demoData.faz3;
    }
    return window.ActiveSync.flattenPhaseSubmissions(allSubmissions, phase);
  }

  function renderNav() {
    navEl.innerHTML = TABS.map(
      (t) => `<button type="button" class="phase-tab ${activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">${esc(t.label)}</button>`
    ).join('');

    navEl.querySelectorAll('.phase-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopHostPlayback();
        activeTab = btn.dataset.tab;
        if (activeTab === 'principles') principleIndex = 0;
        if (activeTab === 'closing') closingPage = 0;
        renderNav();
        renderActiveTab();
      });
    });
  }

  function setThemeForTab(tab) {
    document.body.classList.remove('theme-cover', 'theme-xray');
    if (tab === 'faz1') document.body.classList.add('theme-cover');
    if (tab === 'principles' || tab === 'closing') document.body.classList.add('theme-xray');
  }

  function renderActiveTab() {
    setThemeForTab(activeTab);
    if (activeTab === 'intro') renderIntroTab();
    else if (activeTab === 'faz1') renderClassRunTab(1, ['s1', 's2']);
    else if (activeTab === 'reveal') renderRevealTab();
    else if (activeTab === 'principles') renderPrinciplesTab();
    else if (activeTab === 'faz2') renderClassRunTab(3, ['s3', 's4', 's5']);
    else if (activeTab === 'compare') renderCompareTab();
    else if (activeTab === 'closing') renderClosingTab();
  }

  // ==========================================================================
  // TAB 1: GİRİŞ & QR
  // ==========================================================================
  function renderIntroTab() {
    const joinUrl = getPlayerJoinUrl();
    const isFile = window.location.protocol === 'file:';

    root.innerHTML = `
      <div class="host-grid">
        <div class="card">
          <span class="badge badge-gold" style="margin-bottom:10px">Giriş &amp; Katılım</span>
          <h1>İletişim &amp; Karar Simülasyonu</h1>
          <p class="muted" style="margin-bottom:16px">
            Karşıdaki kişi konuşurken verebileceğiniz cevaplar ve aklınızdan geçen düşünceler ekranda belirecek. Doğru seçenekleri seçerek en yüksek puanı toplayın.
          </p>

          <div class="card-subtle" style="margin-bottom:14px">
            <div class="small muted">Oyuncu Bağlantı Adresi (Oda Kodu: <strong>${ROOM_ID}</strong>)</div>
            <div style="word-break:break-all;font-family:monospace;font-size:0.88rem;margin-top:4px">${esc(joinUrl)}</div>
          </div>

          <div class="btn-row">
            <a href="${esc(joinUrl)}" target="_blank" class="btn btn-secondary" style="text-decoration:none">
              Test İçin Oyuncu Sekmesi Aç ↗
            </a>
            <button type="button" id="btn-host-lock-room" class="btn btn-ghost">Odayı Kilitle (Bekleme)</button>
            <button type="button" id="btn-host-go-faz1" class="btn btn-gold">Bölüm 1'e Geç →</button>
          </div>
        </div>

        <div class="card" style="text-align:center">
          <h3>Sınıf Giriş Bilgisi</h3>
          <p class="muted small" style="margin-bottom:14px">
            ${
              isFile
                ? 'Yerel klasörden açtınız. GitHub Pages\'e yüklediğinizde QR kod doğrudan sınıf linkini açar.'
                : 'Öğrenciler telefonlarından bu linke girerek sessiz sınıf moduna bağlanır.'
            }
          </p>
          <div class="qr-frame" style="margin-bottom:12px">
            <div id="host-qr-box" style="min-width:190px;min-height:190px;display:flex;align-items:center;justify-content:center"></div>
            <div style="font-size:0.78rem;font-weight:700;color:#334155">ODA KODU: ${ROOM_ID}</div>
            <div style="font-size:0.72rem;color:#64748b">Offline Kodlar: KRIZ1 / DINLE3</div>
          </div>
          <div class="card-subtle small muted" style="text-align:left">
            <strong>Aynı Bilgisayarda Canlı Test:</strong><br/>
            "Test İçin Oyuncu Sekmesi Aç" butonuna tıklayıp iki sekmeyi yan yana koyun. Firebase olmadan da Host → Oyuncu başlatma ve canlı grafik akışını anında test edebilirsiniz.
          </div>
        </div>
      </div>
    `;

    const qrBox = document.getElementById('host-qr-box');
    if (qrBox) {
      if (!isFile && typeof window.QRCode === 'function') {
        qrBox.innerHTML = '';
        new window.QRCode(qrBox, {
          text: joinUrl,
          width: 196,
          height: 196,
          colorDark: '#0f172a',
          colorLight: '#ffffff'
        });
      } else {
        qrBox.innerHTML = `<div style="text-align:center"><div style="font-size:2rem;font-weight:900;letter-spacing:0.12em;color:#0f172a">${ROOM_ID}</div><div style="font-size:0.74rem;color:#64748b;margin-top:4px">GitHub Pages'e yüklenince<br/>taranabilir QR kod burada çıkar</div></div>`;
      }
    }

    document.getElementById('btn-host-lock-room').addEventListener('click', () => {
      sync.publishRoomState({ phase: 1, scenarioId: 's1', status: 'locked', runId: runCounter });
    });
    document.getElementById('btn-host-go-faz1').addEventListener('click', () => {
      activeTab = 'faz1';
      renderNav();
      renderActiveTab();
    });
  }

  // ==========================================================================
  // TAB 2 (BÖLÜM 1: S1–S2) & TAB 5 (BÖLÜM 2: S3–S5) — BİREBİR AYNI FORMAT
  // ==========================================================================
  function renderClassRunTab(phase, scenarioIds) {
    let selectedId = scenarioIds[0];

    function draw() {
      if (hostCharStage) {
        hostCharStage.destroy();
        hostCharStage = null;
      }
      const scenario = window.ActiveEngine.getScenarioById(scenariosData, selectedId);
      const count = demoData
        ? 30
        : window.ActiveSync.countScenarioSubmissions(allSubmissions, phase, selectedId);
      const audioReady = audioCtrl ? audioCtrl.isLoaded(selectedId) : false;

      // PROJEKTÖR GÜVENLİĞİ: Süre çubuğu, kalan süre veya sessizlik ipucu KESİNLİKLE YOK!
      root.innerHTML = `
        <div class="host-grid">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
              <span class="badge ${phase === 1 ? 'badge-gold' : 'badge-green'}">
                ${phase === 1 ? 'Bölüm 1 — Uygulama (2 Diyalog)' : 'Bölüm 2 — Aktif Dinleme Uygulaması (3 Diyalog)'}
              </span>
              <span class="badge badge-cyan" id="host-sub-count">Yanıtlayan: ${count} kişi</span>
            </div>

            <div class="btn-row" style="margin-bottom:14px">
              ${scenarioIds
                .map((id) => {
                  const s = window.ActiveEngine.getScenarioById(scenariosData, id);
                  return `<button type="button" class="btn btn-auto ${id === selectedId ? (phase === 1 ? 'btn-gold' : 'btn-green') : 'btn-secondary'}" data-pick="${id}">${id.toUpperCase()}: ${esc(s.speakerName)}</button>`;
                })
                .join('')}
            </div>

            <h2>${esc(scenario.speakerName)} — ${esc(scenario.title)}</h2>
            <p class="muted small" style="margin-bottom:14px">${esc(scenario.contextHint)}</p>

            ${
              !audioReady
                ? `<div class="card-subtle small" style="margin-bottom:12px;border-color:rgba(245,158,11,0.55);color:#fde68a">
                    ⏳ Ses dosyaları yükleniyor (${audioLoadedCount}/${audioTotalCount})... Ses tamamen hazır olmadan başlatma kilitlidir.
                   </div>`
                : ''
            }

            <div class="stage-viewport" style="min-height:280px;margin-bottom:14px">
              <div id="host-char-mount"></div>
              <div class="char-status-line">
                <span id="host-live-dot" class="live-dot is-paused"></span>
                <span id="host-play-status">${audioReady ? 'Hazır — başlatıldığında ses ortak hoparlörden çalar.' : 'Ses dosyası yükleniyor...'}</span>
              </div>
            </div>

            <div class="btn-row">
              <button type="button" id="btn-host-ready" class="btn btn-secondary" ${audioReady ? '' : 'disabled'}>Kilidi Aç (Hazır)</button>
              <button type="button" id="btn-host-start" class="btn ${phase === 1 ? 'btn-gold' : 'btn-green'}" ${audioReady ? '' : 'disabled'}>▶ Senaryoyu Başlat</button>
              <button type="button" id="btn-host-restart" class="btn btn-ghost" ${audioReady ? '' : 'disabled'}>↺ Baştan Al</button>
              <button type="button" id="btn-host-reveal-push" class="btn btn-secondary">Turu Kapat</button>
            </div>
          </div>

          <div class="card">
            <h3>${phase === 1 ? 'İletişim &amp; Karar Simülasyonu' : 'Aktif Dinleme Uygulaması'}</h3>
            <p class="muted small" style="margin-bottom:14px">
              ${
                phase === 1
                  ? 'Karşıdaki kişi konuşurken verebileceğiniz cevaplar ve aklınızdan geçen düşünceler ekranda belirecek. Doğru seçenekleri seçerek en yüksek puanı toplayın.'
                  : 'Şimdi aktif dinleme yapın. Ekrana gelen yazıları fark edeceksiniz, dikkatinizi çekip sinirinizi bozacak; ama onları kapatmaya çalışmayın, dikkatinizi ortaya — konuşmacıya verin.'
              }
            </p>
            <div class="card-subtle small" style="margin-bottom:14px">
              <strong>Offline Yedek Erişim Kodu:</strong> <code>${phase === 1 ? 'KRIZ1' : 'DINLE3'}</code>
            </div>
            <button type="button" id="btn-host-next-phase" class="btn">
              ${phase === 1 ? 'Sonuçlar ve Analiz Ekranına Geç →' : 'Karşılaştırma & Kapanış Ekranına Geç →'}
            </button>
          </div>
        </div>
      `;

      hostCharStage = window.ActiveCharacterStage.mountCharacterStage(
        document.getElementById('host-char-mount'),
        scenario
      );

      root.querySelectorAll('[data-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopHostPlayback();
          selectedId = btn.dataset.pick;
          draw();
        });
      });

      document.getElementById('btn-host-ready').addEventListener('click', () => {
        if (hostTimelineTimer) { clearInterval(hostTimelineTimer); hostTimelineTimer = null; }
        if (audioCtrl) audioCtrl.stop();
        sync.publishRoomState({ phase, scenarioId: selectedId, status: 'ready', runId: runCounter });
      });

      const launchPlayback = (isRestart) => {
        if (!audioCtrl.isLoaded(selectedId)) return;
        if (hostTimelineTimer) { clearInterval(hostTimelineTimer); hostTimelineTimer = null; }
        if (audioCtrl) audioCtrl.stop();
        if (isRestart) runCounter += 1;

        const statusEl = document.getElementById('host-play-status');
        const dotEl = document.getElementById('host-live-dot');
        const firedHostTraps = new Set();

        if (statusEl) statusEl.textContent = 'Ses başlatılıyor...';

        // Firebase 'playing' sinyalini SES TAM HOPARLÖRDEN ÇALMAYA BAŞLADIĞI MİLİSANİYEDE gönder!
        audioCtrl.playScenario(scenario, {
          onActualStart: () => {
            const startedAt = sync.getServerNow();
            sync.publishRoomState({
              phase,
              scenarioId: selectedId,
              status: 'playing',
              startedAt,
              runId: runCounter
            });

            hostTimelineTimer = setInterval(() => {
              const el = (sync.getServerNow() - startedAt) / 1000;

              (scenario.traps || []).forEach((trap) => {
                if (trap.type !== 'rehearsal_trap' && el >= trap.startSec && !firedHostTraps.has(trap.id)) {
                  firedHostTraps.add(trap.id);
                  audioCtrl.playTrapSound(trap.type);
                }
              });

              const windows = Array.isArray(scenario.silenceWindows)
                ? scenario.silenceWindows
                : scenario.silenceWindow
                  ? [scenario.silenceWindow]
                  : [];
              const inSil = windows.some((w) => el >= w.startSec && el < w.endSec);
              const confStart = Number(
                scenario.confessionStartSec || (windows.length ? windows[windows.length - 1].endSec : scenario.durationSec * 0.6)
              );
              const inConf = el >= confStart && el < scenario.durationSec;

              if (hostCharStage) {
                if (inSil) hostCharStage.setState('hesitate');
                else if (inConf || el >= scenario.durationSec) hostCharStage.setState('vulnerable');
                else hostCharStage.setState('talking');
              }

              if (dotEl) dotEl.classList.toggle('is-paused', inSil || el >= scenario.durationSec);
              if (statusEl) {
                if (inSil) statusEl.textContent = '...';
                else if (el < scenario.durationSec) statusEl.textContent = 'Konuşuyor...';
                else statusEl.textContent = 'Yanıtlar toplanıyor...';
              }
            }, 120);
          }
        });
      };

      document.getElementById('btn-host-start').addEventListener('click', () => launchPlayback(false));
      document.getElementById('btn-host-restart').addEventListener('click', () => launchPlayback(true));
      document.getElementById('btn-host-reveal-push').addEventListener('click', () => {
        if (hostTimelineTimer) { clearInterval(hostTimelineTimer); hostTimelineTimer = null; }
        if (audioCtrl) audioCtrl.stop();
        sync.publishRoomState({ phase, scenarioId: selectedId, status: 'reveal', runId: runCounter });
      });
      document.getElementById('btn-host-next-phase').addEventListener('click', () => {
        stopHostPlayback();
        sync.publishRoomState({ phase, scenarioId: selectedId, status: 'reveal', runId: runCounter });
        activeTab = phase === 1 ? 'reveal' : 'compare';
        renderNav();
        renderActiveTab();
      });
    }

    draw();
  }

  // ==========================================================================
  // TAB 3: SONUÇLAR VE ANALİZ (YALNIZCA VERİ — 3 İLKE BURADA YOK!)
  // ==========================================================================
  function renderRevealTab() {
    const subs = getFazSubmissions(1);
    const agg = window.ActiveEngine.aggregateSubmissions(subs);
    const avgBreakdown = {
      trapScore: Math.round((agg.avgTrapPct / 100) * 30),
      silenceScore: Math.round((agg.avgSilencePct / 100) * 25),
      reflectionScore: Math.round((agg.avgReflectionPct / 100) * 30),
      emotionScore: Math.round((agg.avgEmotionPct / 100) * 15)
    };

    let bubbleSummaryLine = '';
    if (agg.count === 0) {
      bubbleSummaryLine = 'Henüz canlı sınıf verisi gelmedi. Öğrenciler tamamladığında ya da örnek veriyi açtığınızda analiz burada görünecektir.';
    } else if (agg.bubbleClickUserPct === 0) {
      bubbleSummaryLine = `Sınıf ortalaması <strong>${agg.avgActiveScore} / 100</strong>. Sınıfta kimse dikkat balonlarını dağıtmaya çalışmadı.`;
    } else {
      bubbleSummaryLine = `Sınıf ortalaması <strong>${agg.avgActiveScore} / 100</strong>. Ekranda biriken dikkat balonlarını dağıtmak için tıklayanların oranı: <strong>%${agg.bubbleClickUserPct}</strong>.`;
    }

    root.innerHTML = `
      <div class="card" style="max-width:860px;margin:0 auto">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
          <span class="badge badge-cyan">Sonuçlar ve Analiz — Anonim Sınıf Verisi</span>
          <span class="badge">${demoData ? 'Örnek Veri (30 Kişi)' : 'Canlı Veri (' + agg.count + ' Kayıt)'}</span>
        </div>
        <h1>Aslında Bu Bir "Karar Puanı" Testi Değildi!</h1>
        <p class="muted" style="margin-bottom:14px">${bubbleSummaryLine}</p>

        <h3 style="margin-bottom:4px">Gerçek Aktif Dinleme — 4 Ölçüt Barı</h3>
        <div class="meter-list">
          ${window.ActiveEngine.renderBreakdownBarsHtml(avgBreakdown)}
        </div>

        ${window.ActiveEngine.renderCognitiveLoadBarHtml(agg.avgSpeakerLoadPct, 'Sınıfın Bilişsel Yükünün Konuşmacıya Ayrılan Payı')}

        <div class="stat-grid">
          <div class="stat-box">
            <div class="stat-value" style="color:#f87171">${agg.interruptOrFixPct}%</div>
            <div class="stat-label">Erken Sakinleştirme / Çözüm</div>
          </div>
          <div class="stat-box">
            <div class="stat-value" style="color:#fcd34d">${agg.bubbleClickUserPct}%</div>
            <div class="stat-label">Düşünce Balonuna Tıklayanlar</div>
          </div>
          <div class="stat-box">
            <div class="stat-value" style="color:#34d399">${agg.subtextAccuracyPct}%</div>
            <div class="stat-label">Alt Metin &amp; Duygu İsabeti</div>
          </div>
        </div>

        <div class="btn-row" style="margin-top:16px">
          <button type="button" id="btn-toggle-demo-data" class="btn btn-secondary">
            ${demoData ? 'Canlı Veriye Dön' : 'Örnek 30 Kişilik Sınıf Verisiyle Önizle'}
          </button>
          <button type="button" id="btn-go-principles" class="btn">
            Neden Böyle Oldu? — Aktif Dinlemenin Esasları (1/4) →
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-toggle-demo-data').addEventListener('click', () => {
      demoData = demoData ? null : window.ActiveEngine.createDemoClassData();
      renderRevealTab();
    });
    document.getElementById('btn-go-principles').addEventListener('click', () => {
      activeTab = 'principles';
      principleIndex = 0;
      renderNav();
      renderActiveTab();
    });
  }

  // ==========================================================================
  // TAB 4: BİLİMSEL İLKELER — TEK TEK 3 AYRI SAYFA (1/3 -> 2/3 -> 3/3)
  // ==========================================================================
  function renderPrinciplesTab() {
    const p = PRINCIPLES[principleIndex] || PRINCIPLES[0];
    const isFirst = principleIndex === 0;
    const isLast = principleIndex === PRINCIPLES.length - 1;

    root.innerHTML = `
      <div class="card" style="max-width:860px;margin:0 auto;padding:30px 28px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px">
          <span class="badge badge-cyan">Aktif Dinlemenin Esasları — ${esc(p.num)}</span>
          <span class="badge">${esc(p.tag)}</span>
        </div>

        <h1 style="font-size:1.85rem;margin-bottom:16px">${esc(p.title)}</h1>

        <p style="font-size:1.12rem;line-height:1.65;color:#e2e8f0;margin-bottom:18px">
          ${esc(p.lead)}
        </p>

        <div class="theory-card" style="font-size:1rem;padding:16px 18px;margin-bottom:24px">
          ${esc(p.takeaway)}
        </div>

        <div class="btn-row">
          <button type="button" id="btn-prin-prev" class="btn btn-secondary">
            ${isFirst ? '← Sonuçlar ve Analize Dön' : '← Önceki İlke'}
          </button>
          <button type="button" id="btn-prin-next" class="btn ${isLast ? 'btn-green' : ''}">
            ${isLast ? 'Bölüm 2: Aktif Dinleme Uygulamasına Başla (S3–S5) →' : `Sonraki (${principleIndex + 2}/${PRINCIPLES.length}) →`}
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-prin-prev').addEventListener('click', () => {
      if (isFirst) {
        activeTab = 'reveal';
        renderNav();
        renderActiveTab();
      } else {
        principleIndex -= 1;
        renderPrinciplesTab();
      }
    });

    document.getElementById('btn-prin-next').addEventListener('click', () => {
      if (isLast) {
        activeTab = 'faz2';
        renderNav();
        renderActiveTab();
      } else {
        principleIndex += 1;
        renderPrinciplesTab();
      }
    });
  }

  // ==========================================================================
  // TAB 6: KARŞILAŞTIRMA (YALNIZCA TEMİZ ÖNCE/SONRA VERİSİ — TEZ/NOT YOK!)
  // ==========================================================================
  function renderCompareTab() {
    const f1 = getFazSubmissions(1);
    const f3 = getFazSubmissions(3);
    const agg1 = window.ActiveEngine.aggregateSubmissions(f1);
    const agg3 = window.ActiveEngine.aggregateSubmissions(f3);
    const verdict = window.ActiveEngine.evaluateComparisonVerdict(agg1, agg3, false);

    const metrics = [
      { label: 'Ortalama Aktif Dinleme Skoru (0–100)', b: agg1.avgActiveScore, a: agg3.avgActiveScore, unit: '' },
      { label: 'Konuşmacıya Ayrılan Bilişsel Yük (Artması iyi)', b: agg1.avgSpeakerLoadPct, a: agg3.avgSpeakerLoadPct, unit: '%' },
      { label: 'Erken Sakinleştirme / Çözüm Oranı (Düşmesi iyi)', b: agg1.interruptOrFixPct, a: agg3.interruptOrFixPct, unit: '%' },
      { label: 'Düşünce Balonuna Tıklayıp Dağıtmaya Çalışma (Düşmesi iyi)', b: agg1.bubbleClickUserPct, a: agg3.bubbleClickUserPct, unit: '%' },
      { label: 'Alt Metin & Gerçek Duygu İsabeti (Artması iyi)', b: agg1.subtextAccuracyPct, a: agg3.subtextAccuracyPct, unit: '%' }
    ];

    root.innerHTML = `
      <div class="card" style="max-width:880px;margin:0 auto">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
          <span class="badge ${verdict.status === 'improved' ? 'badge-green' : verdict.status === 'not-improved' ? 'badge-gold' : 'badge-cyan'}">Bölüm 1 (S1–S2) vs Bölüm 2 (S3–S5)</span>
          <span class="badge">${demoData ? 'Örnek 30 Kişilik Veri' : `Bölüm 1: ${agg1.count} | Bölüm 2: ${agg3.count}`}</span>
        </div>
        <h1>${esc(verdict.headline)}</h1>
        <div class="verdict-box is-${verdict.status}">
          <div style="font-size:1rem;font-weight:600;line-height:1.5">${esc(verdict.message)}</div>
        </div>
        <div style="margin:14px 0">
          ${metrics
            .map(
              (m) => `
            <div class="chart-row">
              <div class="chart-header">
                <span>${esc(m.label)}</span>
                <span class="small muted">${m.b}${m.unit} → <strong>${m.a}${m.unit}</strong></span>
              </div>
              <div class="bar-pair">
                <div class="bar-line">
                  <span class="bar-tag">Bölüm 1</span>
                  <div class="bar-track"><div class="bar-fill bar-fill-before" style="width:${Math.min(100, m.b)}%"></div></div>
                  <span class="bar-num">${m.b}${m.unit}</span>
                </div>
                <div class="bar-line">
                  <span class="bar-tag">Bölüm 2</span>
                  <div class="bar-track"><div class="bar-fill bar-fill-after" style="width:${Math.min(100, m.a)}%"></div></div>
                  <span class="bar-num">${m.a}${m.unit}</span>
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="btn-row" style="margin-top:16px">
          <button type="button" id="btn-compare-demo-toggle" class="btn btn-secondary">
            ${demoData ? 'Canlı Veriye Dön' : 'Örnek 30 Kişilik Veri Önizle'}
          </button>
          <button type="button" id="btn-clear-subs" class="btn btn-ghost">Verileri Sıfırla</button>
          <button type="button" id="btn-go-closing" class="btn btn-green">
            Gerçek Hayat Örnekleri &amp; Kapanış →
          </button>
        </div>

        <details style="margin-top:16px">
          <summary class="small muted" style="cursor:pointer">Offline Yedek — Manuel Renk Kartı Sayacı</summary>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0">
            <div class="card-subtle small">
              <strong>Bölüm 1 (Önce)</strong><br/>
              Kırmızı: <input type="number" min="0" class="input" style="padding:4px 8px;margin:3px 0" data-mc="faz1.red" value="${manualCounts.faz1.red}" />
              Sarı: <input type="number" min="0" class="input" style="padding:4px 8px;margin:3px 0" data-mc="faz1.yellow" value="${manualCounts.faz1.yellow}" />
              Yeşil: <input type="number" min="0" class="input" style="padding:4px 8px;margin:3px 0" data-mc="faz1.green" value="${manualCounts.faz1.green}" />
            </div>
            <div class="card-subtle small">
              <strong>Bölüm 2 (Sonra)</strong><br/>
              Kırmızı: <input type="number" min="0" class="input" style="padding:4px 8px;margin:3px 0" data-mc="faz3.red" value="${manualCounts.faz3.red}" />
              Sarı: <input type="number" min="0" class="input" style="padding:4px 8px;margin:3px 0" data-mc="faz3.yellow" value="${manualCounts.faz3.yellow}" />
              Yeşil: <input type="number" min="0" class="input" style="padding:4px 8px;margin:3px 0" data-mc="faz3.green" value="${manualCounts.faz3.green}" />
            </div>
          </div>
          <div id="manual-summary" class="card-subtle small muted"></div>
        </details>
      </div>
    `;

    function updateManualSummary() {
      const f1Tot = manualCounts.faz1.red + manualCounts.faz1.yellow + manualCounts.faz1.green;
      const f3Tot = manualCounts.faz3.red + manualCounts.faz3.yellow + manualCounts.faz3.green;
      const el = document.getElementById('manual-summary');
      if (!el) return;
      if (f1Tot === 0 && f3Tot === 0) {
        el.textContent = 'Henüz manuel renk girişi yapılmadı.';
        return;
      }
      const g1 = f1Tot ? Math.round((manualCounts.faz1.green / f1Tot) * 100) : 0;
      const g3 = f3Tot ? Math.round((manualCounts.faz3.green / f3Tot) * 100) : 0;
      el.innerHTML = `<strong>Yeşil (Gerçek Aktif Dinleme) Oranı:</strong> Bölüm 1: %${g1} (${manualCounts.faz1.green}/${f1Tot}) → Bölüm 2: <strong>%${g3}</strong> (${manualCounts.faz3.green}/${f3Tot})`;
    }

    root.querySelectorAll('[data-mc]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const [ph, tier] = inp.dataset.mc.split('.');
        manualCounts[ph][tier] = Math.max(0, Number(inp.value || 0));
        updateManualSummary();
      });
    });
    updateManualSummary();

    document.getElementById('btn-compare-demo-toggle').addEventListener('click', () => {
      demoData = demoData ? null : window.ActiveEngine.createDemoClassData();
      renderCompareTab();
    });
    document.getElementById('btn-clear-subs').addEventListener('click', () => {
      demoData = null;
      sync.clearSubmissions();
    });
    document.getElementById('btn-go-closing').addEventListener('click', () => {
      activeTab = 'closing';
      closingPage = 0;
      renderNav();
      renderActiveTab();
    });
  }

  // ==========================================================================
  // TAB 7: KAPANIŞ & GERÇEK HAYAT ÖRNEKLERİ (AYRI SLAYT SAYFALARI: 1/2 -> 2/2)
  // ==========================================================================
  function renderClosingTab() {
    if (closingPage === 0) {
      root.innerHTML = `
        <div class="card" style="max-width:880px;margin:0 auto;padding:28px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <span class="badge badge-cyan">Gerçek Hayatta Aktif Dinleme — 1 / 2</span>
            <span class="badge">Pratik Rehber</span>
          </div>
          <h1 style="margin-bottom:16px">Zor Durumlarda Ne Yapılır?</h1>

          <div class="theory-card" style="margin-bottom:10px">
            <strong>1. Sürekli çalan telefon zili (fiziksel gürültü):</strong><br/>
            Ekrana ve kimin aradığına bakmadan yan tuştan sessize al — ya da <em>"Bir saniye kapatayım, tüm dikkatim sende"</em> diyerek şeffafça sustur.
          </div>
          <div class="theory-card" style="margin-bottom:10px">
            <strong>2. Kısa telefon bildirimi ("dı-dı-dıt"):</strong><br/>
            Kapatmak için bile ekrana bakma; göz otomatik okuma (Stroop etkisi) yüzünden metni okur ve odağın kopar. Bırak geçsin.
          </div>
          <div class="theory-card" style="margin-bottom:10px">
            <strong>3. Kafadaki iç sesler ("Off çok uzattı", "Akşam ne yesem?"):</strong><br/>
            Onlarla savaşma (Beyaz Ayı etkisi); beslemeden geçip gitmelerine izin verip dikkati konuşmacının ses tonuna geri getir.
          </div>
          <div class="theory-card" style="margin-bottom:10px">
            <strong>4. Karşıdaki cümleyi bitirmiş gibi sustuğunda:</strong><br/>
            Hemen sakinleştirme veya çözüm önerme refleksine atlama; yüzündeki tereddüde bakıp sessizliğe alan aç.
          </div>
          <div class="theory-card" style="margin-bottom:20px">
            <strong>5. Yanıt verirken:</strong><br/>
            Kendi hikayene çekmeden veya çözüm dayatmadan önce karşındakinin <strong>asıl duygusunu yansıt</strong>.
          </div>

          <div class="btn-row">
            <button type="button" id="btn-close-back-comp" class="btn btn-secondary">← Karşılaştırmaya Dön</button>
            <button type="button" id="btn-close-next" class="btn btn-green">Son Sayfa: Kalıcı Pratik Vizyonu (2/2) →</button>
          </div>
        </div>
      `;

      document.getElementById('btn-close-back-comp').addEventListener('click', () => {
        activeTab = 'compare';
        renderNav();
        renderActiveTab();
      });
      document.getElementById('btn-close-next').addEventListener('click', () => {
        closingPage = 1;
        renderClosingTab();
      });
      return;
    }

    // Sayfa 2 / 2: Kapanış & Sürdürülebilir Ciddi Oyun Vizyonu
    root.innerHTML = `
      <div class="card" style="max-width:880px;margin:0 auto;padding:34px 28px;text-align:center">
        <span class="badge badge-green" style="margin-bottom:14px">Kapanış — 2 / 2</span>
        <h1 style="font-size:2rem;margin-bottom:16px">Aktif Dinleme Bilgi Değil, Antrenmanla Gelişen Bir Kastır</h1>
        <p style="font-size:1.12rem;line-height:1.7;color:#e2e8f0;max-width:700px;margin:0 auto 22px">
          Bu kadar kısa bir demoda bile kendi reflekslerimizi — dikkat dağıtıcılarla savaşma, cevabı önceden hazırlama ve erken sakinleştirme dürtümüzü — somut olarak görebildik.
        </p>
        <div class="theory-card" style="text-align:left;max-width:720px;margin:0 auto 24px;font-size:1rem;padding:16px 18px">
          Oyunumuz veri-odaklı mimarisi sayesinde yeni senaryo paketleriyle (iş krizleri, aile iletişimi, müşteri yönetimi, sınır ihlalleri) düzenli pratik aracı olarak genişletilebilir ve aktif dinlemeyi kalıcı bir günlük alışkanlığa dönüştürür.
        </div>
        <div class="btn-row" style="max-width:460px;margin:0 auto">
          <button type="button" id="btn-close-prev" class="btn btn-secondary">← Örneklere Dön (1/2)</button>
          <button type="button" id="btn-close-restart" class="btn">Başa Dön (Giriş &amp; QR)</button>
        </div>
      </div>
    `;

    document.getElementById('btn-close-prev').addEventListener('click', () => {
      closingPage = 0;
      renderClosingTab();
    });
    document.getElementById('btn-close-restart').addEventListener('click', () => {
      activeTab = 'intro';
      renderNav();
      renderActiveTab();
    });
  }

  // ==========================================================================
  // BOOTSTRAP + SUNUCU PIN KİLİDİ + SES ÖNYÜKLEME
  // ==========================================================================
  function renderPinGate(onUnlock) {
    navEl.innerHTML = '';
    syncBadge.textContent = 'Kilitli';
    syncBadge.className = 'badge badge-gold';

    root.innerHTML = `
      <div class="card" style="max-width:440px;margin:48px auto;text-align:center">
        <span class="badge badge-gold" style="margin-bottom:10px">Sunucu Erişimi</span>
        <h2>Yönetici PIN Kodu</h2>
        <p class="muted small" style="margin-bottom:16px">
          Kontrol panelini açmak için sunucu PIN kodunu girin.
        </p>
        <input id="host-pin-input" type="password" inputmode="numeric" maxlength="8" class="input" placeholder="PIN Kodu" style="text-align:center;font-size:1.3rem;letter-spacing:0.25em;margin-bottom:10px" />
        <div id="host-pin-err" class="small" style="color:#fca5a5;min-height:20px;margin-bottom:8px"></div>
        <button type="button" id="btn-host-pin-submit" class="btn btn-gold">Paneli Aç</button>
      </div>
    `;

    const inp = document.getElementById('host-pin-input');
    const err = document.getElementById('host-pin-err');
    const tryUnlock = () => {
      if ((inp.value || '').trim() === HOST_PIN) {
        sessionStorage.setItem(PIN_SESSION_KEY, '1');
        onUnlock();
      } else {
        err.textContent = 'Hatalı PIN kodu.';
        inp.value = '';
        inp.focus();
      }
    };

    document.getElementById('btn-host-pin-submit').addEventListener('click', tryUnlock);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') tryUnlock();
    });
    setTimeout(() => inp.focus(), 50);
  }

  async function startHostApp() {
    try {
      scenariosData = await window.ActiveEngine.loadScenarios();
      audioTotalCount = (scenariosData.scenarios || []).length;
      audioCtrl = window.ActiveAudio.createAudioController({ muted: false });
      sync = window.ActiveSync.createSync({ roomId: ROOM_ID, role: 'host' });

      // Gerçek Firebase bağlantı durumunu (.info/connected) canlı izle
      if (sync.onConnectionChange) {
        sync.onConnectionChange((st) => {
          if (st === 'connected') {
            syncBadge.textContent = 'Firebase Canlı Senkron ✓';
            syncBadge.className = 'badge badge-green';
          } else if (st === 'connecting') {
            syncBadge.textContent = 'Firebase Bağlanıyor...';
            syncBadge.className = 'badge badge-gold';
          } else if (st === 'blocked' || st === 'disconnected') {
            syncBadge.textContent = 'Firebase Bağlanamadı (Hotspot / Offline)';
            syncBadge.className = 'badge badge-red';
          } else {
            syncBadge.textContent = 'Yerel Sekme Senkronu';
            syncBadge.className = 'badge badge-cyan';
          }
        });
      }

      sync.onSubmissions((subs) => {
        allSubmissions = subs || {};
        if (activeTab === 'reveal' || activeTab === 'compare') {
          renderActiveTab();
        } else {
          const badge = document.getElementById('host-sub-count');
          if (badge && !demoData) {
            const ph = activeTab === 'faz1' ? 1 : 3;
            const total = window.ActiveSync.flattenPhaseSubmissions(allSubmissions, ph).length;
            badge.textContent = 'Toplam Yanıt: ' + total;
          }
        }
      });

      renderNav();
      renderActiveTab();

      // Tüm 5 .wav dosyasını arka planda RAM'e önyükle -> ses hazır olunca butonlar açılır
      audioCtrl.preloadAll(scenariosData.scenarios, (loaded, total) => {
        audioLoadedCount = loaded;
        audioTotalCount = total;
        if (audioBadge) {
          if (loaded >= total) {
            audioBadge.textContent = `Sesler Hazır (${loaded}/${total}) ✓`;
            audioBadge.className = 'badge badge-green';
          } else {
            audioBadge.textContent = `Sesler yükleniyor (${loaded}/${total})...`;
            audioBadge.className = 'badge badge-gold';
          }
        }
        if (activeTab === 'faz1' || activeTab === 'faz2') {
          if (!hostTimelineTimer) renderActiveTab();
        }
      });
    } catch (err) {
      root.innerHTML = `<div class="card"><h2>Host Başlatma Hatası</h2><p class="muted">${esc(err.message)}</p></div>`;
    }
  }

  function init() {
    if (sessionStorage.getItem(PIN_SESSION_KEY) === '1') {
      startHostApp();
    } else {
      renderPinGate(startHostApp);
    }
  }

  init();
})();
