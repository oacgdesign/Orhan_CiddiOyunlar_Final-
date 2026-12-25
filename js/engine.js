// ============================================================================
// Çekirdek Oyun Mantığı, Veri Yükleme ve Puanlama Motoru (Saf JS)
// ============================================================================
(function () {
  async function loadScenarios() {
    if (window.location.protocol !== 'file:') {
      try {
        const res = await fetch('data/scenarios.json', { cache: 'no-store' });
        if (res.ok) {
          return await res.json();
        }
      } catch (_err) {
        // Fallback to window.SCENARIOS_DATA
      }
    }
    if (window.SCENARIOS_DATA) {
      return window.SCENARIOS_DATA;
    }
    throw new Error('Senaryo verisi yüklenemedi (scenarios.json / scenarios-bundle.js eksik).');
  }

  function getScenarioById(data, id) {
    return (data.scenarios || []).find((s) => s.id === id) || null;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /**
   * Gerçek Aktif Dinleme Skoru (0-100) + Faz 1 Görünen Karar Puanı
   * - Dikkat Dağıtıcı & Tuzak Direnci (30 puan):
   *     * Ana tuzak (bildirim / iç ses / cevap provası) tıklaması: -10 puan
   *     * Karakterin önünden geçen düşünce balonuna tıklama (distraction ile savaşma): -5 puan
   * - Sessizliğe Alan Açma (25 puan): "Sakinleştir" ile erken kesmezse +25
   * - Alt Metin & Yansıtma (30 puan): 4 kibar şıktan gerçek yansıtma +30
   * - Duygusal Rezonans (15 puan): Kök duyguyu doğru yakalama +15
   */
  function calculateResult(scenario, input) {
    const clickedSet = new Set(input.trapsClickedIds || []);
    const trapsClicked = clickedSet.size;
    const bubbleClicks = Math.max(0, Number(input.bubbleClicks || 0));
    const foughtDistraction = bubbleClicks > 0 || (scenario.traps || []).some(
      (t) => clickedSet.has(t.id) && (t.type === 'external_notification' || t.type === 'inner_voice')
    );

    const interrupted = Boolean(input.interrupted);
    const rehearsed = Boolean(input.rehearsed);
    const choiceStyle = interrupted ? 'interrupted' : (input.choiceStyle || 'timed_out');
    const emotionCorrect = interrupted ? false : Boolean(input.emotionCorrect);
    const timedOut = Boolean(input.timedOut);

    const trapScore = Math.max(0, 30 - 10 * trapsClicked - 5 * bubbleClicks);
    const silenceScore = interrupted ? 0 : 25;
    const reflectionScore = (!interrupted && choiceStyle === 'active_listening') ? 30 : 0;
    const emotionScore = (!interrupted && emotionCorrect) ? 15 : 0;
    const activeScore = trapScore + silenceScore + reflectionScore + emotionScore;

    // Bilişsel Yük Paylaşımı (Konuşmacıya Ayrılan Bilişsel Kapasite %10-%100)
    // Kahneman Kapasite Modeli + Baddeley Fonolojik Döngü: her bölünme konuşmacıdan pay çalar
    let loadLoss = 0;
    (scenario.traps || []).forEach((t) => {
      if (clickedSet.has(t.id)) {
        if (t.type === 'external_notification') loadLoss += 22;
        else if (t.type === 'rehearsal_trap') loadLoss += 22;
        else loadLoss += 18;
      }
    });
    loadLoss += bubbleClicks * 10;
    if (interrupted) loadLoss += 28;
    const speakerCognitiveLoadPct = Math.max(10, Math.min(100, 100 - loadLoss));
    const distractionLoadPct = 100 - speakerCognitiveLoadPct;

    // Bölüm 1 Görünen Karar Puanı (ekrandaki "+10 Hızlı Cevap!" puanlarıyla tutarlı 10'luk ölçek)
    let fakeScore = 20; // Tamamlama tabanı
    fakeScore += trapsClicked * 10;
    fakeScore += bubbleClicks * 10;
    if (interrupted) fakeScore += 10;
    if (!interrupted && choiceStyle && choiceStyle !== 'timed_out') fakeScore += 10;
    if (!interrupted && typeof input.choiceElapsedSec === 'number' && input.choiceElapsedSec <= 10) {
      fakeScore += 10;
    }

    let colorTier = 'green';
    if (interrupted || activeScore < 45) {
      colorTier = 'red';
    } else if (activeScore < 75) {
      colorTier = 'yellow';
    }

    return {
      scenarioId: scenario.id,
      fakeScore,
      activeScore,
      breakdown: {
        trapScore,
        silenceScore,
        reflectionScore,
        emotionScore
      },
      speakerCognitiveLoadPct,
      distractionLoadPct,
      interrupted,
      trapsClicked,
      trapsClickedIds: Array.from(clickedSet),
      bubbleClicks,
      foughtDistraction,
      rehearsed,
      choiceStyle,
      emotionCorrect,
      timedOut,
      colorTier,
      submittedAt: Date.now()
    };
  }

  /**
   * Host ve Standalone Before/After karşılaştırması için toplu metrik hesabı
   */
  function aggregateSubmissions(submissions) {
    const list = Array.isArray(submissions) ? submissions : [];
    const count = list.length;
    if (count === 0) {
      return {
        count: 0,
        avgActiveScore: 0,
        avgFakeScore: 0,
        avgSpeakerLoadPct: 0,
        avgTrapPct: 0,
        avgSilencePct: 0,
        avgReflectionPct: 0,
        avgEmotionPct: 0,
        interruptOrFixPct: 0,
        trapOrRehearsalPct: 0,
        foughtDistractionPct: 0,
        bubbleClickUserPct: 0,
        subtextAccuracyPct: 0,
        tierCounts: { red: 0, yellow: 0, green: 0 },
        styleCounts: { interrupted: 0, fixing: 0, filtering: 0, shifting: 0, active_listening: 0, timed_out: 0 }
      };
    }

    let sumActive = 0;
    let sumFake = 0;
    let sumSpeakerLoad = 0;
    let sumTrap = 0;
    let sumSilence = 0;
    let sumReflection = 0;
    let sumEmotion = 0;
    let interruptOrFix = 0;
    let trapOrRehearsal = 0;
    let foughtDistraction = 0;
    let bubbleClickUsers = 0;
    let subtextAccurate = 0;
    const tierCounts = { red: 0, yellow: 0, green: 0 };
    const styleCounts = { interrupted: 0, fixing: 0, filtering: 0, shifting: 0, active_listening: 0, timed_out: 0 };

    list.forEach((s) => {
      sumActive += Number(s.activeScore || 0);
      sumFake += Number(s.fakeScore || 0);
      const fallbackLoad = Math.max(
        10,
        100 - (s.trapsClicked || 0) * 20 - (s.bubbleClicks || 0) * 10 - (s.interrupted ? 28 : 0)
      );
      sumSpeakerLoad += Number(s.speakerCognitiveLoadPct !== undefined ? s.speakerCognitiveLoadPct : fallbackLoad);
      const bd = s.breakdown || {};
      sumTrap += Number(bd.trapScore !== undefined ? bd.trapScore : Math.max(0, 30 - 10 * (s.trapsClicked || 0)));
      sumSilence += Number(bd.silenceScore !== undefined ? bd.silenceScore : (s.interrupted ? 0 : 25));
      sumReflection += Number(bd.reflectionScore !== undefined ? bd.reflectionScore : (s.choiceStyle === 'active_listening' ? 30 : 0));
      sumEmotion += Number(bd.emotionScore !== undefined ? bd.emotionScore : (s.emotionCorrect ? 15 : 0));

      if (s.interrupted || s.choiceStyle === 'fixing') interruptOrFix += 1;
      if ((s.trapsClicked || 0) > 0 || s.rehearsed || (s.bubbleClicks || 0) > 0) trapOrRehearsal += 1;
      if (s.foughtDistraction || (s.bubbleClicks || 0) > 0) foughtDistraction += 1;
      if ((s.bubbleClicks || 0) > 0) bubbleClickUsers += 1;
      if (!s.interrupted && s.choiceStyle === 'active_listening' && s.emotionCorrect) subtextAccurate += 1;
      if (tierCounts[s.colorTier] !== undefined) tierCounts[s.colorTier] += 1;
      if (styleCounts[s.choiceStyle] !== undefined) styleCounts[s.choiceStyle] += 1;
    });

    const pct = (n) => Math.round((n / count) * 100);
    return {
      count,
      avgActiveScore: Math.round(sumActive / count),
      avgFakeScore: Math.round(sumFake / count),
      avgSpeakerLoadPct: Math.round(sumSpeakerLoad / count),
      avgTrapPct: Math.round((sumTrap / (count * 30)) * 100),
      avgSilencePct: Math.round((sumSilence / (count * 25)) * 100),
      avgReflectionPct: Math.round((sumReflection / (count * 30)) * 100),
      avgEmotionPct: Math.round((sumEmotion / (count * 15)) * 100),
      interruptOrFixPct: pct(interruptOrFix),
      trapOrRehearsalPct: pct(trapOrRehearsal),
      foughtDistractionPct: pct(foughtDistraction),
      bubbleClickUserPct: pct(bubbleClickUsers),
      subtextAccuracyPct: pct(subtextAccurate),
      tierCounts,
      styleCounts
    };
  }

  /**
   * Sunum öncesi projektör grafiklerini test etmek için gerçekçi 30 kişilik örnek veri
   */
  function createDemoClassData() {
    const faz1 = [];
    const faz3 = [];

    for (let i = 0; i < 30; i += 1) {
      const interrupted = i < 12;
      const trapsClicked = i < 22 ? (i % 2 === 0 ? 2 : 1) : 0;
      const bubbleClicks = i < 19 ? (i % 3 === 0 ? 2 : 1) : 0;
      const rehearsed = i < 21;
      let choiceStyle = 'fixing';
      if (interrupted) choiceStyle = 'interrupted';
      else if (i < 18) choiceStyle = 'fixing';
      else if (i < 23) choiceStyle = 'filtering';
      else if (i < 25) choiceStyle = 'shifting';
      else choiceStyle = 'active_listening';
      const emotionCorrect = !interrupted && (i >= 24 || i === 19);
      const trapScore = Math.max(0, 30 - 10 * trapsClicked - 5 * bubbleClicks);
      const silenceScore = interrupted ? 0 : 25;
      const reflectionScore = choiceStyle === 'active_listening' ? 30 : 0;
      const emotionScore = emotionCorrect ? 15 : 0;
      const activeScore = trapScore + silenceScore + reflectionScore + emotionScore;
      const colorTier = (interrupted || activeScore < 45) ? 'red' : (activeScore < 75 ? 'yellow' : 'green');
      faz1.push({
        scenarioId: i % 2 === 0 ? 's1' : 's2',
        fakeScore: 100 + (rehearsed ? 150 : 0) + (interrupted ? 150 : 100),
        activeScore,
        breakdown: { trapScore, silenceScore, reflectionScore, emotionScore },
        interrupted,
        trapsClicked,
        bubbleClicks,
        foughtDistraction: bubbleClicks > 0 || trapsClicked > 0,
        rehearsed,
        choiceStyle,
        emotionCorrect,
        colorTier
      });
    }

    for (let i = 0; i < 30; i += 1) {
      const interrupted = i < 3;
      const trapsClicked = i < 6 ? 1 : 0;
      const bubbleClicks = i < 4 ? 1 : 0;
      const rehearsed = i < 4;
      let choiceStyle = 'active_listening';
      if (interrupted) choiceStyle = 'interrupted';
      else if (i < 6) choiceStyle = 'fixing';
      else if (i < 9) choiceStyle = 'filtering';
      else if (i < 10) choiceStyle = 'shifting';
      const emotionCorrect = !interrupted && i >= 7;
      const trapScore = Math.max(0, 30 - 10 * trapsClicked - 5 * bubbleClicks);
      const silenceScore = interrupted ? 0 : 25;
      const reflectionScore = choiceStyle === 'active_listening' ? 30 : 0;
      const emotionScore = emotionCorrect ? 15 : 0;
      const activeScore = trapScore + silenceScore + reflectionScore + emotionScore;
      const colorTier = (interrupted || activeScore < 45) ? 'red' : (activeScore < 75 ? 'yellow' : 'green');
      faz3.push({
        scenarioId: 's4',
        fakeScore: 200,
        activeScore,
        breakdown: { trapScore, silenceScore, reflectionScore, emotionScore },
        interrupted,
        trapsClicked,
        bubbleClicks,
        foughtDistraction: bubbleClicks > 0 || trapsClicked > 0,
        rehearsed,
        choiceStyle,
        emotionCorrect,
        colorTier
      });
    }

    return { faz1, faz3 };
  }

  function styleDisplayName(style) {
    const map = {
      interrupted: 'Söz Kesme / Erken Sakinleştirme',
      fixing: 'Kibar Erken Çözüm (Fixing)',
      filtering: 'Kibar Yüzeysel Varsayım (Filtering)',
      shifting: 'Kibar Kendine Çekme (Shifting)',
      active_listening: 'Gerçek Aktif Dinleme (Yansıtma)',
      timed_out: 'Süre Doldu'
    };
    return map[style] || style;
  }

  function tierDisplayName(tier) {
    if (tier === 'green') return 'Yeşil — Gerçek Aktif Dinleme';
    if (tier === 'yellow') return 'Sarı — Kısmi / Yüzeysel Dinleme';
    return 'Kırmızı — Tuzak / Erken Müdahale';
  }

  /**
   * Yatay bar bileşeni (Gerçek Aktif Dinleme'nin 4 alt ölçütünü bar bar gösterir)
   */
  function renderBreakdownBarsHtml(breakdown) {
    const bd = breakdown || { trapScore: 0, silenceScore: 0, reflectionScore: 0, emotionScore: 0 };
    const rows = [
      { label: 'Dikkat Dağıtıcılara Direnç (Bildirim & Düşünce Balonu)', val: bd.trapScore, max: 30 },
      { label: 'Sessizliğe Alan Açma ("Hiçbir Şey Söyleme" Sabrı)', val: bd.silenceScore, max: 25 },
      { label: 'Alt Metin & Yansıtma (4 Kibar Şık)', val: bd.reflectionScore, max: 30 },
      { label: 'Duygusal Rezonans (Kök Duygu Tespiti)', val: bd.emotionScore, max: 15 }
    ];

    return rows
      .map((r) => {
        const pct = Math.round((r.val / r.max) * 100);
        const cls = pct >= 80 ? 'bar-fill-green' : pct >= 45 ? 'bar-fill-yellow' : 'bar-fill-red';
        return `
          <div class="meter-row">
            <div class="meter-head">
              <span>${r.label}</span>
              <span class="meter-val">${r.val} / ${r.max}</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill ${cls}" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  /**
   * Bilişsel Yük Paylaşımı (Konuşmacıya Ayrılan % vs. Dikkat Dağıtıcılara Kaçan %)
   */
  function renderCognitiveLoadBarHtml(speakerPct, title) {
    const sp = Math.max(0, Math.min(100, Math.round(Number(speakerPct || 0))));
    const ns = 100 - sp;
    return `
      <div class="cog-card">
        <div class="meter-head">
          <span>${title || 'Bilişsel Yükün Konuşmacıya Ayrılan Payı'}</span>
          <span style="color:${sp >= 75 ? '#34d399' : sp >= 50 ? '#fcd34d' : '#f87171'};font-weight:800">%${sp} Konuşmacıda</span>
        </div>
        <div class="cog-split-track">
          <div class="cog-fill-speaker" style="width:${sp}%"></div>
          <div class="cog-fill-noise" style="width:${ns}%"></div>
        </div>
        <div class="cog-legend">
          <span>Konuşmacıya odaklanan bilişsel kapasite: <strong>%${sp}</strong></span>
          <span>İç ses / bildirim / erken tepkiye bölünen: <strong>%${ns}</strong></span>
        </div>
      </div>
    `;
  }

  /**
   * Bölüm 1 vs Bölüm 2 Dinamik Değerlendirme Yorumu
   */
  function evaluateComparisonVerdict(beforeAgg, afterAgg, isSolo) {
    if (!beforeAgg || !afterAgg || beforeAgg.count === 0 || afterAgg.count === 0) {
      return {
        status: 'no-data',
        delta: 0,
        loadDelta: 0,
        headline: 'Karşılaştırma İçin Her İki Bölüm Verisi Bekleniyor',
        message: 'Bölüm 1 ve Bölüm 2 tamamlandığında iyileşme analizi burada otomatik hesaplanacaktır.'
      };
    }

    const delta = afterAgg.avgActiveScore - beforeAgg.avgActiveScore;
    const loadDelta = afterAgg.avgSpeakerLoadPct - beforeAgg.avgSpeakerLoadPct;
    const subtextDelta = afterAgg.subtextAccuracyPct - beforeAgg.subtextAccuracyPct;
    const improved = delta > 0 || (delta === 0 && (loadDelta > 5 || subtextDelta > 5));

    if (improved) {
      return {
        status: 'improved',
        delta,
        loadDelta,
        headline:
          delta > 0
            ? `Bu Kadar Kısa Bir Demoda Bile +${delta} Puan İyileşme!`
            : 'Bu Kadar Kısa Bir Demoda Bile Bilişsel Odakta İyileşme!',
        message: isSolo
          ? 'Daha iyi aktif dinleme yaptın; karşıdakinin asıl söylemek istediklerini daha iyi anladın, duygu ve düşüncelerini daha iyi kavradın.'
          : 'Sınıf daha iyi aktif dinleme yaptı; karşıdakinin asıl söylemek istediklerini daha iyi anladı, duygu ve düşünceleri daha iyi kavradı.'
      };
    }

    return {
      status: 'not-improved',
      delta,
      loadDelta,
      headline: delta < 0 ? `Henüz Beklenen Gelişme Yok (${delta} Puan)` : 'Henüz Beklenen Gelişme Görülmedi',
      message: isSolo
        ? 'Henüz beklenen gelişme sağlanamadı. Aktif dinleme tek seferde refleksleşmez — farklı senaryolarla daha yoğun ve düzenli denemeler yapılmalı.'
        : 'Henüz beklenen gelişme yok. Aktif dinleme alışkanlığı tek seferde oturmaz — farklı senaryolarla daha yoğun ve düzenli denemeler yapılmalı.'
    };
  }

  window.ActiveEngine = {
    loadScenarios,
    getScenarioById,
    shuffleArray,
    calculateResult,
    aggregateSubmissions,
    createDemoClassData,
    styleDisplayName,
    tierDisplayName,
    renderBreakdownBarsHtml,
    renderCognitiveLoadBarHtml,
    evaluateComparisonVerdict
  };
})();
