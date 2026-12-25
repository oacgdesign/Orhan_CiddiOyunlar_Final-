// ============================================================================
// Oyuncu Uygulaması (index.html)
// 1) Standalone Modu (?room= yok): Seçenek 1 -> S1-S2 Tuzak -> İfşa -> S3-S5 Aktif Dinleme + Önce/Sonra
// 2) Online / Yerel Sekme Sınıf Modu (?room=SINIF1): Sessiz, Host senkronlu
// 3) Offline Sınıf Yedeği: Sessiz, erişim kodlu (KRIZ1/DINLE3), manuel başlat, Kırmızı/Sarı/Yeşil kart
// ============================================================================
(function () {
  const root = document.getElementById('player-root');
  const modePill = document.getElementById('player-mode-pill');
  const brandTitle = document.getElementById('player-brand-title');
  const esc = window.ActiveScenarioUI.escapeHtml;

  let scenariosData = null;
  let activeRunner = null;
  let sync = null;
  let audioCtrl = null;
  let lastRunKey = null;
  let currentClassMode = 'none'; // 'standalone' | 'class-synced' | 'class-offline'

  // Standalone state (Seçenek 1)
  const solo = {
    stepIndex: 0,
    resultsByScenario: {}
  };

  function setTheme(name) {
    document.body.classList.remove('theme-cover', 'theme-xray');
    if (name === 'cover') document.body.classList.add('theme-cover');
    if (name === 'xray') document.body.classList.add('theme-xray');
  }

  function clearRunner() {
    if (activeRunner) {
      activeRunner.destroy();
      activeRunner = null;
    }
  }

  function renderComparisonBars(container, beforeAgg, afterAgg) {
    const metrics = [
      { label: 'Aktif Dinleme Skoru (0-100)', b: beforeAgg.avgActiveScore, a: afterAgg.avgActiveScore, unit: '' },
      { label: 'Konuşmacıya Ayrılan Bilişsel Yük', b: beforeAgg.avgSpeakerLoadPct, a: afterAgg.avgSpeakerLoadPct, unit: '%' },
      { label: 'Erken Sakinleştirme / Çözüm Oranı', b: beforeAgg.interruptOrFixPct, a: afterAgg.interruptOrFixPct, unit: '%' },
      { label: 'Dikkat Dağıtıcı / Cevap Provası', b: beforeAgg.trapOrRehearsalPct, a: afterAgg.trapOrRehearsalPct, unit: '%' },
      { label: 'Alt Metin & Duygu İsabeti', b: beforeAgg.subtextAccuracyPct, a: afterAgg.subtextAccuracyPct, unit: '%' }
    ];

    container.innerHTML = metrics
      .map(
        (m) => `
      <div class="chart-row">
        <div class="chart-header">
          <span>${esc(m.label)}</span>
          <span class="small muted">${m.b}${m.unit} → ${m.a}${m.unit}</span>
        </div>
        <div class="bar-pair">
          <div class="bar-line">
            <span class="bar-tag">Önce</span>
            <div class="bar-track"><div class="bar-fill bar-fill-before" style="width:${Math.min(100, m.b)}%"></div></div>
            <span class="bar-num">${m.b}${m.unit}</span>
          </div>
          <div class="bar-line">
            <span class="bar-tag">Sonra</span>
            <div class="bar-track"><div class="bar-fill bar-fill-after" style="width:${Math.min(100, m.a)}%"></div></div>
            <span class="bar-num">${m.a}${m.unit}</span>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  // ==========================================================================
  // 1. GİRİŞ EKRANI (?room= parametresi yoksa)
  // ==========================================================================
  function renderLanding() {
    clearRunner();
    setTheme('');
    brandTitle.textContent = 'İletişim & Kriz Simülasyonu';
    modePill.textContent = 'Hazır';

    root.innerHTML = `
      <div class="card">
        <span class="badge badge-gold" style="margin-bottom:10px">Ciddi Oyun Prototipi</span>
        <h1>İletişim &amp; Kriz Liderliği Simülasyonu</h1>
        <p class="muted" style="margin-bottom:18px">
          Gerçekçi kısa iş ve günlük hayat krizlerinde baskı altında nasıl tepki verdiğini ölçen interaktif deneyim.
        </p>

        <button type="button" id="btn-start-solo" class="btn btn-gold" style="margin-bottom:10px">
          Tek Başına Oyna (Sesli — 5 Senaryo)
        </button>

        <div class="divider"></div>

        <h3 style="margin-bottom:8px">Sınıf Sunumuna Katıl</h3>
        <p class="muted small" style="margin-bottom:10px">
          Sunucu QR kodunu okuttuysan otomatik bağlanırsın. Elle girmek için oda kodunu yaz (telefonun sessiz kalır):
        </p>
        <div class="btn-row">
          <input id="input-room-code" class="input" value="SINIF1" placeholder="Oda Kodu (örn. SINIF1)" style="flex:1" />
          <button type="button" id="btn-join-class" class="btn btn-secondary btn-auto">Odaya Katıl</button>
        </div>

        <div class="divider"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="small muted">Sunum yapacak kişi misin?</span>
          <a href="host.html" class="badge badge-cyan" style="text-decoration:none">Host / Projektör Panelini Aç →</a>
        </div>
      </div>
    `;

    document.getElementById('btn-start-solo').addEventListener('click', startStandaloneFlow);
    document.getElementById('btn-join-class').addEventListener('click', () => {
      const code = (document.getElementById('input-room-code').value || 'SINIF1').trim().toUpperCase();
      startClassMode(code);
    });
  }

  // ==========================================================================
  // 2. STANDALONE MODU (SEÇENEK 1: S1-S2 Tuzak -> İfşa -> S3 X-Ray -> S4-S5 -> Önce/Sonra)
  // ==========================================================================
  function startStandaloneFlow() {
    currentClassMode = 'standalone';
    solo.stepIndex = 0;
    solo.resultsByScenario = {};
    audioCtrl = window.ActiveAudio.createAudioController({ muted: false });
    renderSoloCoverIntro();
  }

  function renderSoloCoverIntro() {
    setTheme('cover');
    brandTitle.textContent = 'İletişim & Karar Testi';
    modePill.textContent = 'Bölüm 1/2';

    root.innerHTML = `
      <div class="card">
        <span class="badge badge-gold" style="margin-bottom:10px">İletişim &amp; Karar Simülasyonu</span>
        <h1>İletişim &amp; Karar Simülasyonu</h1>
        <p class="muted" style="margin-bottom:12px">
          Karşıdaki kişi konuşurken verebileceğiniz cevaplar ve aklınızdan geçen düşünceler ekranda belirecek. Doğru seçenekleri seçerek en yüksek puanı toplayın.
        </p>
        <div class="card-subtle small" style="margin-bottom:16px">
          <strong>Not:</strong> Ekranda aynı zamanda telefon bildirimleri ve bazı dikkat dağıtma unsurları da belirebilir — bunlar gerçek hayat koşullarını simüle etmek için testin bir parçasıdır.
        </div>
        <button type="button" id="btn-solo-s1" class="btn btn-gold">1. Senaryoyu Başlat</button>
      </div>
    `;

    document.getElementById('btn-solo-s1').addEventListener('click', () => runSoloScenario('s1', 'cover'));
  }

  function runSoloScenario(scenarioId, mode) {
    clearRunner();
    const scenario = window.ActiveEngine.getScenarioById(scenariosData, scenarioId);
    setTheme(mode === 'cover' ? 'cover' : mode === 'xray' ? 'xray' : '');
    brandTitle.textContent =
      mode === 'cover' ? 'Hızlı Kriz & Liderlik Testi' : mode === 'xray' ? 'Zihin X-Ray Alıştırması' : 'Aktif Dinleme Pratiği';
    modePill.textContent = scenarioId.toUpperCase() + ' / S5';

    activeRunner = window.ActiveScenarioUI.mountScenarioRunner(root, {
      scenario,
      mode,
      audioController: audioCtrl,
      onComplete: (result) => {
        solo.resultsByScenario[scenarioId] = result;
        if (mode === 'cover') {
          renderSoloCoverBetween(scenario, result);
        } else {
          renderSoloActiveFeedback(scenario, result);
        }
      }
    });
  }

  function renderSoloCoverBetween(scenario, result) {
    const isFirst = scenario.id === 's1';
    root.innerHTML = `
      <div class="card" style="text-align:center">
        <span class="badge badge-gold" style="margin-bottom:10px">${esc(scenario.title)} Tamamlandı</span>
        <div class="muted small">Toplanan Liderlik / Hız Puanı</div>
        <div class="score-big" style="color:#fcd34d">+${result.fakeScore}</div>
        <p class="muted small" style="margin-bottom:18px">
          ${isFirst ? 'Reflekslerin kaydedildi. Şimdi 2. kriz senaryosuna geçelim.' : 'İlk aşama tamamlandı. Şimdi perde arkasındaki gerçek analize bakalım.'}
        </p>
        <button type="button" id="btn-solo-next-cover" class="btn btn-gold">
          ${isFirst ? '2. Senaryoya Geç' : 'Gerçek Sonuçları Gör →'}
        </button>
      </div>
    `;

    document.getElementById('btn-solo-next-cover').addEventListener('click', () => {
      if (isFirst) runSoloScenario('s2', 'cover');
      else renderSoloReveal();
    });
  }

  const SOLO_PRINCIPLES = [
    {
      num: '1 / 4',
      tag: 'Daniel Wegner (1987) — İronik Süreç Kuramı',
      title: '"Beyaz Ayı" Etkisi: Dikkat Dağıtıcıyla Savaşmak Odağı Bozar',
      body: 'Adını Daniel Wegner\'in Dostoyevski\'den esinlenen ünlü deneyinden alır: Katılımcılara "5 dakika boyunca kesinlikle beyaz ayı düşünme" dendiğinde, beyin sürekli kontrol ettiği için beyaz ayı akıllarından hiç çıkmamıştır. Ekrandaki balonları kapatmaya çalışmak da aynı şekilde odağını konuşmacıdan çalar.'
    },
    {
      num: '2 / 4',
      tag: 'ACT & Seçici Dikkat',
      title: 'Beslemediğin İç Sesin Geçip Gitmesine İzin Ver',
      body: 'Gelen yazılar sinirini bozsa bile onları kapatmaya çalışma — tıpkı gerçek hayatta beslemediğin bir iç sesin geçip gitmesi gibi bırak dursunlar, odağını ortaya, konuşmacıya ver.'
    },
    {
      num: '3 / 4',
      tag: 'Alan Baddeley — Fonolojik Döngü',
      title: 'Beyin Aynı Anda Metin Okuyup Konuşma İşleyemez',
      body: 'Konuşma bitmeden cevabını seçmeye çalıştığın saniyede sondaki asıl duyguyu kaçırırsın. Kısa bir bildirimi "sadece kapatayım" diye baktığında bile göz metni istemsizce okur (Stroop etkisi).'
    },
    {
      num: '4 / 4',
      tag: 'Telefon vs. Zihin Ayrımı',
      title: 'Telefonun "Sessize Al" Tuşu Vardır Ama Zihnimizin Yoktur',
      body: 'Oyundaki bildirim kartında "Sessize Al" değil, "Oku ve Yanıtla" var: Oraya bastığında körlemesine susturmuyor, mesajı okuyup karar vererek multitasking yapıyorsun. Şimdi bu 4 esası bilerek Bölüm 2\'deki 3 yeni diyaloğu (Kemal Bey, Deniz ve Ece) aktif dinleyerek oyna!'
    }
  ];

  function renderSoloReveal() {
    setTheme('');
    brandTitle.textContent = 'Sonuçlar ve Analiz';
    modePill.textContent = 'Analiz';

    const faz1List = [solo.resultsByScenario.s1, solo.resultsByScenario.s2].filter(Boolean);
    const agg = window.ActiveEngine.aggregateSubmissions(faz1List);
    const totalBubbleClicks = faz1List.reduce((acc, r) => acc + (r.bubbleClicks || 0), 0);

    const avgBreakdown = {
      trapScore: Math.round((agg.avgTrapPct / 100) * 30),
      silenceScore: Math.round((agg.avgSilencePct / 100) * 25),
      reflectionScore: Math.round((agg.avgReflectionPct / 100) * 30),
      emotionScore: Math.round((agg.avgEmotionPct / 100) * 15)
    };

    root.innerHTML = `
      <div class="card">
        <span class="badge badge-cyan" style="margin-bottom:8px">Sonuçlar ve Analiz</span>
        <h1>Aslında Bu Bir "Karar Puanı" Testi Değildi.</h1>
        <p class="muted" style="margin-bottom:14px">
          Oynadığın şey bir <strong>Aktif Dinleme</strong> simülasyonuydu. Bölüm 1 performansın şu 4 ölçüt üzerinden hesaplandı:
        </p>

        <div class="stat-grid" style="margin-bottom:10px">
          <div class="stat-box">
            <div class="stat-value" style="color:${agg.avgActiveScore >= 75 ? '#34d399' : '#f87171'}">${agg.avgActiveScore} / 100</div>
            <div class="stat-label">Gerçek Aktif Dinleme Skoru</div>
          </div>
          <div class="stat-box">
            <div class="stat-value" style="color:${totalBubbleClicks > 0 ? '#f87171' : '#34d399'}">${totalBubbleClicks} kez</div>
            <div class="stat-label">Düşünce Balonuna Tıklama</div>
          </div>
        </div>

        <div class="meter-list">
          ${window.ActiveEngine.renderBreakdownBarsHtml(avgBreakdown)}
        </div>

        ${window.ActiveEngine.renderCognitiveLoadBarHtml(agg.avgSpeakerLoadPct)}

        <button type="button" id="btn-solo-principles" class="btn" style="margin-top:8px">
          Neden Böyle Oldu? — Aktif Dinlemenin Esasları (1/4) →
        </button>
      </div>
    `;

    document.getElementById('btn-solo-principles').addEventListener('click', () => renderSoloPrinciple(0));
  }

  function renderSoloPrinciple(idx) {
    setTheme('xray');
    const p = SOLO_PRINCIPLES[idx];
    const isLast = idx === SOLO_PRINCIPLES.length - 1;
    brandTitle.textContent = 'Aktif Dinlemenin Esasları';
    modePill.textContent = p.num;

    root.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px">
          <span class="badge badge-cyan">Aktif Dinlemenin Esasları — ${esc(p.num)}</span>
          <span class="badge">${esc(p.tag)}</span>
        </div>
        <h2>${esc(p.title)}</h2>
        <p class="muted" style="margin-bottom:18px;font-size:0.98rem;line-height:1.6">${esc(p.body)}</p>
        <div class="btn-row">
          <button type="button" id="btn-sp-prev" class="btn btn-secondary">${idx === 0 ? '← Analize Dön' : '← Önceki'}</button>
          <button type="button" id="btn-sp-next" class="btn ${isLast ? 'btn-green' : ''}">
            ${isLast ? 'Bölüm 2: Aktif Dinlemeye Başla (S3) →' : `Sonraki (${idx + 2}/${SOLO_PRINCIPLES.length}) →`}
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-sp-prev').addEventListener('click', () => {
      if (idx === 0) renderSoloReveal();
      else renderSoloPrinciple(idx - 1);
    });
    document.getElementById('btn-sp-next').addEventListener('click', () => {
      if (isLast) runSoloScenario('s3', 'active');
      else renderSoloPrinciple(idx + 1);
    });
  }

  function renderSoloActiveFeedback(scenario, result) {
    const nextMap = { s3: 's4', s4: 's5', s5: null };
    const nextId = nextMap[scenario.id];
    const correctChoice = scenario.choices.find((c) => c.style === 'active_listening');

    root.innerHTML = `
      <div class="card">
        <div class="color-banner tier-${result.colorTier}">
          <div class="small" style="opacity:0.9">${esc(window.ActiveEngine.tierDisplayName(result.colorTier))}</div>
          <div class="score-big">${result.activeScore} / 100</div>
          <div class="small">${esc(scenario.title)}</div>
        </div>

        <h3 style="margin-bottom:4px">Gerçek Aktif Dinleme Ölçütlerin</h3>
        <div class="meter-list">
          ${window.ActiveEngine.renderBreakdownBarsHtml(result.breakdown)}
        </div>

        ${window.ActiveEngine.renderCognitiveLoadBarHtml(result.speakerCognitiveLoadPct)}

        ${
          result.bubbleClicks > 0
            ? `<div class="card-subtle small" style="margin-bottom:10px;border-color:rgba(239,68,68,0.45);color:#fecaca">
                Karakterin önünden geçen düşünce balonlarına <strong>${result.bubbleClicks} kez</strong> tıkladın (dikkat dağıtıcıyı dağıtmaya çalışmak odağını böldü: -${result.bubbleClicks * 5} puan).
               </div>`
            : ''
        }

        <div class="card-subtle small" style="margin-bottom:12px">
          <strong>Seçimin:</strong> ${esc(window.ActiveEngine.styleDisplayName(result.choiceStyle))}<br/>
          <strong>Alt Metin Analizi:</strong> ${esc(scenario.feedbackNote)}
        </div>

        <div class="card-subtle small" style="margin-bottom:14px;border-color:rgba(16,185,129,0.45)">
          <strong style="color:#6ee7b7">Gerçek Yansıtma Örneği:</strong><br/>
          "${esc(correctChoice.text)}"
        </div>

        <button type="button" id="btn-solo-continue" class="btn btn-green">
          ${nextId ? `Sonraki Senaryoya Geç (${nextId.toUpperCase()}) →` : 'Kişisel Önce / Sonra Karneni Gör →'}
        </button>
      </div>
    `;

    document.getElementById('btn-solo-continue').addEventListener('click', () => {
      if (nextId) runSoloScenario(nextId, 'active');
      else renderSoloFinalSummary();
    });
  }

  function renderSoloFinalSummary() {
    setTheme('');
    brandTitle.textContent = 'Kişisel İletişim Karnesi';
    modePill.textContent = 'Tamamlandı';

    const beforeList = [solo.resultsByScenario.s1, solo.resultsByScenario.s2].filter(Boolean);
    const afterList = [solo.resultsByScenario.s3, solo.resultsByScenario.s4, solo.resultsByScenario.s5].filter(Boolean);
    const beforeAgg = window.ActiveEngine.aggregateSubmissions(beforeList);
    const afterAgg = window.ActiveEngine.aggregateSubmissions(afterList);
    const verdict = window.ActiveEngine.evaluateComparisonVerdict(beforeAgg, afterAgg, true);

    root.innerHTML = `
      <div class="card">
        <span class="badge ${verdict.status === 'improved' ? 'badge-green' : 'badge-gold'}" style="margin-bottom:8px">Bölüm 1 vs Bölüm 2 Karşılaştırması</span>
        <h1>${esc(verdict.headline)}</h1>
        <div class="verdict-box is-${verdict.status}">
          <div style="font-size:0.94rem;font-weight:600;line-height:1.5">${esc(verdict.message)}</div>
        </div>
        <p class="muted small" style="margin-bottom:14px">
          Bölüm 1 (S1–S2) doğal reflekslerin ile farkındalık sonrası Bölüm 2 (S3–S5) aktif dinleme performansının karşılaştırması:
        </p>

        <div id="solo-final-bars"></div>

        <div class="divider"></div>
        <div class="theory-card small">
          <strong>Gerçek Hayat Çıkarımı:</strong> Bu kadar kısa bir demoda bile dikkat dağıtıcıları beslemeden geçip gitmelerine izin vermek ve sessizliğe alan açmak ölçülebilir fark yaratır.
        </div>

        <div class="btn-row" style="margin-top:12px">
          <button type="button" id="btn-solo-replay" class="btn">Baştan Oyna</button>
          <button type="button" id="btn-solo-home" class="btn btn-secondary">Ana Ekran</button>
        </div>
      </div>
    `;

    renderComparisonBars(document.getElementById('solo-final-bars'), beforeAgg, afterAgg);
    document.getElementById('btn-solo-replay').addEventListener('click', startStandaloneFlow);
    document.getElementById('btn-solo-home').addEventListener('click', renderLanding);
  }

  // ==========================================================================
  // 3. SINIF OYUNCU MODU (?room=SINIF1 — DAİMA SESSİZ!)
  // ==========================================================================
  function startClassMode(roomId) {
    clearRunner();
    currentClassMode = 'class-synced';
    // Sınıf modunda telefon ASLA ses çıkarmaz!
    audioCtrl = window.ActiveAudio.createAudioController({ muted: true });
    sync = window.ActiveSync.createSync({ roomId, role: 'player' });

    brandTitle.textContent = 'Oda: ' + roomId;
    modePill.textContent = sync.mode === 'firebase' ? 'Canlı Senkron (Sessiz)' : 'Yerel Senkron (Sessiz)';

    let receivedHostSignal = false;
    renderClassWaiting(roomId, 'Host (Sunucu) ekranı bekleniyor...', false);

    // 3.5 sn içinde Host sinyali gelmezse sessiz Offline Sınıf Yedeği butonunu göster
    setTimeout(() => {
      if (!receivedHostSignal && currentClassMode === 'class-synced') {
        renderClassWaiting(
          roomId,
          'Host sinyali henüz alınmadı. Sunucu henüz başlatmadıysa bekleyin; internet/senkron yoksa aşağıdaki offline yedeği açabilirsiniz.',
          true
        );
      }
    }, 3500);

    sync.onRoomState((roomState) => {
      if (currentClassMode !== 'class-synced') return;
      receivedHostSignal = true;
      handleSyncedRoomState(roomState);
    });
  }

  function renderClassWaiting(roomId, msg, showOfflineSwitch) {
    setTheme('');
    root.innerHTML = `
      <div class="card" style="text-align:center">
        <span class="badge badge-cyan" style="margin-bottom:10px">Sınıf Modu — Telefon Sessiz</span>
        <h2>Oda: ${esc(roomId)}</h2>
        <p class="muted" style="margin-bottom:16px">${esc(msg)}</p>
        <div class="card-subtle small muted" style="margin-bottom:14px">
          Sesler yalnızca sınıfın ortak hoparlöründen verilecektir. Telefonunuzu sessizde tutabilirsiniz.
        </div>
        ${
          showOfflineSwitch
            ? '<button type="button" id="btn-switch-offline-class" class="btn btn-secondary">Offline Sınıf Moduna Geç (Erişim Kodu + Manuel Başlat)</button>'
            : ''
        }
      </div>
    `;

    const offBtn = document.getElementById('btn-switch-offline-class');
    if (offBtn) {
      offBtn.addEventListener('click', () => startOfflineClassFallback(roomId));
    }
  }

  function handleSyncedRoomState(roomState) {
    if (!roomState) return;
    const phase = Number(roomState.phase || 1);
    const scenarioId = roomState.scenarioId;
    const status = roomState.status;
    const runKey = `${phase}_${scenarioId}_${roomState.runId || 1}`;

    if (status === 'locked') {
      clearRunner();
      renderClassWaiting(sync.roomId, 'Aşama henüz kilitli. Sunucu açtığında ekranınız otomatik güncellenecektir.', false);
      return;
    }

    if (status === 'ready') {
      clearRunner();
      setTheme(phase === 1 ? 'cover' : '');
      brandTitle.textContent = phase === 1 ? 'Hızlı Kriz & Liderlik Testi' : 'Aktif Dinleme — Final Testi';
      const sc = window.ActiveEngine.getScenarioById(scenariosData, scenarioId);
      root.innerHTML = `
        <div class="card" style="text-align:center">
          <span class="badge ${phase === 1 ? 'badge-gold' : 'badge-green'}" style="margin-bottom:10px">
            ${phase === 1 ? 'İletişim & Karar Simülasyonu' : 'Bölüm 2 — Aktif Dinleme Hazır'}
          </span>
          <h2>${sc ? esc(sc.title) : 'Hazırlanıyor'}</h2>
          <p class="muted" style="margin-bottom:14px">
            ${
              phase === 1
                ? 'Karşıdaki kişi konuşurken verebileceğiniz cevaplar ve aklınızdan geçen düşünceler ekranda belirecek. Doğru seçenekleri seçerek en yüksek puanı toplayın.'
                : 'Sunucu "Başlat" dediğinde ses ortak hoparlörden başlayacak ve ekranınız aynı anda açılacak.'
            }
          </p>
          <div class="card-subtle small muted">Telefon sessiz — hoparlöre odaklanın.</div>
        </div>
      `;
      return;
    }

    if (status === 'playing' && scenarioId) {
      const scenario = window.ActiveEngine.getScenarioById(scenariosData, scenarioId);
      if (!scenario) return;

      // Önceki günden kalma eski bir "playing" kaydıysa öğrenciyi yanlışlıkla zaman aşımına düşürme
      const startedAt = Number(roomState.startedAt || sync.getServerNow());
      const ageSec = (sync.getServerNow() - startedAt) / 1000;
      if (ageSec > scenario.durationSec + 65) {
        clearRunner();
        renderClassWaiting(sync.roomId, 'Sunucu yeni turu başlattığında ekranınız otomatik açılacaktır.', false);
        return;
      }

      if (lastRunKey === runKey && activeRunner) return;
      lastRunKey = runKey;
      clearRunner();

      const runnerMode = phase === 1 ? 'cover' : 'active';
      setTheme(runnerMode === 'cover' ? 'cover' : '');
      brandTitle.textContent = phase === 1 ? 'İletişim & Karar Testi' : 'Aktif Dinleme Testi';

      activeRunner = window.ActiveScenarioUI.mountScenarioRunner(root, {
        scenario,
        mode: runnerMode,
        audioController: audioCtrl,
        startedAtMs: startedAt,
        getNow: sync.getServerNow,
        onComplete: (result) => {
          sync.submitResult(phase, scenarioId, result);
          renderClassRoundDone(phase, scenario, result);
        }
      });
      return;
    }

    if (status === 'reveal') {
      if (activeRunner) {
        activeRunner.forceFinish();
      } else {
        setTheme('');
        root.innerHTML = `
          <div class="card" style="text-align:center">
            <span class="badge badge-cyan" style="margin-bottom:10px">Projektöre Bakın</span>
            <h2>Sınıf Sonuçları Ekranda</h2>
            <p class="muted">Anonim sınıf analizi şu an sunum ekranında gösteriliyor.</p>
          </div>
        `;
      }
    }
  }

  function renderClassRoundDone(phase, scenario, result) {
    clearRunner();
    if (phase === 1) {
      // Faz 1'de gerçek skor GİZLENİR! Yalnızca sahte liderlik skoru gösterilir.
      root.innerHTML = `
        <div class="card" style="text-align:center">
          <span class="badge badge-gold" style="margin-bottom:10px">Kayıt Alındı</span>
          <div class="muted small">Liderlik / Hız Puanın</div>
          <div class="score-big" style="color:#fcd34d">+${result.fakeScore}</div>
          <p class="muted small">Yanıtın anonim olarak kaydedildi. Sunucunun bir sonraki komutu bekleniyor...</p>
        </div>
      `;
    } else {
      // Faz 3'te gerçek karne + tam ekran Renk Kartı
      root.innerHTML = `
        <div class="card">
          <div class="color-banner tier-${result.colorTier}">
            <div class="small" style="opacity:0.9">Aktif Dinleme Sonucun</div>
            <div class="score-big">${result.activeScore} / 100</div>
            <div style="font-weight:700">${esc(window.ActiveEngine.tierDisplayName(result.colorTier))}</div>
          </div>
          <div class="meter-list">
            ${window.ActiveEngine.renderBreakdownBarsHtml(result.breakdown)}
          </div>
          ${window.ActiveEngine.renderCognitiveLoadBarHtml(result.speakerCognitiveLoadPct)}
          <div class="card-subtle small" style="margin-bottom:10px">
            <strong>Seçimin:</strong> ${esc(window.ActiveEngine.styleDisplayName(result.choiceStyle))}<br/>
            <strong>Alt Metin:</strong> ${esc(scenario.feedbackNote)}
          </div>
          <p class="muted small" style="text-align:center">Sonuç sınıf karşılaştırma grafiğine eklendi — projektöre bakabilirsiniz.</p>
        </div>
      `;
    }
  }

  // ==========================================================================
  // 4. OFFLINE SINIF YEDEĞİ (Daima Sessiz + Erişim Kodları KRIZ1/DINLE3 + Renk Kartı)
  // ==========================================================================
  function startOfflineClassFallback(roomId) {
    clearRunner();
    currentClassMode = 'class-offline';
    audioCtrl = window.ActiveAudio.createAudioController({ muted: true });
    modePill.textContent = 'Offline Sınıf (Sessiz)';
    brandTitle.textContent = 'Offline Sınıf Yedeği';

    const codes = scenariosData.accessCodes || { '1': 'KRIZ1', '3': 'DINLE3' };
    renderOfflineCodeGate(roomId, codes);
  }

  function renderOfflineCodeGate(roomId, codes) {
    setTheme('');
    root.innerHTML = `
      <div class="card">
        <span class="badge badge-yellow" style="margin-bottom:10px">Offline Yedek Mod — Telefon Sessiz</span>
        <h2>Aşama Erişim Kodu</h2>
        <p class="muted small" style="margin-bottom:12px">
          Sunucunun ekranda paylaştığı aşama kodunu girin (Faz 1: <code>${esc(codes['1'])}</code>, Faz 3: <code>${esc(codes['3'])}</code>).
        </p>
        <input id="offline-code-input" class="input" placeholder="Erişim Kodu" style="margin-bottom:10px;text-transform:uppercase" />
        <div id="offline-code-err" class="small" style="color:#fca5a5;margin-bottom:10px"></div>
        <button type="button" id="btn-offline-unlock" class="btn">Aşamayı Aç</button>
      </div>
    `;

    document.getElementById('btn-offline-unlock').addEventListener('click', () => {
      const val = (document.getElementById('offline-code-input').value || '').trim().toUpperCase();
      if (val === String(codes['1']).toUpperCase()) {
        renderOfflineScenarioPicker(1, ['s1', 's2'], roomId, codes);
      } else if (val === String(codes['3']).toUpperCase()) {
        renderOfflineScenarioPicker(3, ['s3', 's4', 's5'], roomId, codes);
      } else {
        document.getElementById('offline-code-err').textContent = 'Geçersiz kod. Sunucunun paylaştığı kodu kontrol edin.';
      }
    });
  }

  function renderOfflineScenarioPicker(phase, ids, roomId, codes) {
    setTheme(phase === 1 ? 'cover' : '');
    root.innerHTML = `
      <div class="card">
        <span class="badge ${phase === 1 ? 'badge-gold' : 'badge-green'}" style="margin-bottom:8px">
          Faz ${phase} — Manuel "3-2-1 Başla" (Sessiz)
        </span>
        <h2>Sunucu "Başla" Deyince Dokun</h2>
        <p class="muted small" style="margin-bottom:14px">
          Ses ortak hoparlörden çalacaktır. Sunucu 3-2-1 dediğinde ilgili senaryoyu başlatın.
        </p>
        <div class="choice-list">
          ${ids
            .map((id) => {
              const s = window.ActiveEngine.getScenarioById(scenariosData, id);
              return `<button type="button" class="btn ${phase === 1 ? 'btn-gold' : 'btn-green'}" data-id="${id}">Başlat: ${esc(s.title)}</button>`;
            })
            .join('')}
        </div>
        <div class="divider"></div>
        <button type="button" id="btn-offline-back-code" class="btn btn-ghost">Yeni Erişim Kodu Gir</button>
      </div>
    `;

    root.querySelectorAll('[data-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scenario = window.ActiveEngine.getScenarioById(scenariosData, btn.dataset.id);
        activeRunner = window.ActiveScenarioUI.mountScenarioRunner(root, {
          scenario,
          mode: phase === 1 ? 'cover' : 'active',
          audioController: audioCtrl,
          allowFallbackCaption: false,
          onComplete: (result) => {
            renderOfflineColorCard(phase, scenario, result, () => renderOfflineScenarioPicker(phase, ids, roomId, codes));
          }
        });
      });
    });

    document.getElementById('btn-offline-back-code').addEventListener('click', () => renderOfflineCodeGate(roomId, codes));
  }

  function renderOfflineColorCard(phase, scenario, result, onBack) {
    root.innerHTML = `
      <div class="card">
        <div class="color-banner tier-${result.colorTier}" style="padding:36px 18px">
          <div class="small" style="opacity:0.95">Sunucu istediğinde telefon ekranını havaya kaldır!</div>
          <div class="score-big" style="font-size:3rem">${result.colorTier === 'green' ? 'YEŞİL' : result.colorTier === 'yellow' ? 'SARI' : 'KIRMIZI'}</div>
          <div style="font-weight:700;margin-bottom:6px">${esc(window.ActiveEngine.tierDisplayName(result.colorTier))}</div>
          <div class="small">Gerçek Aktif Dinleme: ${result.activeScore}/100${phase === 1 ? ' (Sahte Skor: +' + result.fakeScore + ')' : ''}</div>
        </div>
        <button type="button" id="btn-offline-done-back" class="btn btn-secondary">Senaryo Listesine Dön</button>
      </div>
    `;
    document.getElementById('btn-offline-done-back').addEventListener('click', onBack);
  }

  // ==========================================================================
  // BOOTSTRAP
  // ==========================================================================
  async function init() {
    try {
      scenariosData = await window.ActiveEngine.loadScenarios();
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      if (roomParam) {
        startClassMode(roomParam.trim().toUpperCase());
      } else {
        renderLanding();
      }
    } catch (err) {
      root.innerHTML = `<div class="card"><h2>Başlatma Hatası</h2><p class="muted">${esc(err.message)}</p></div>`;
    }
  }

  init();
})();
