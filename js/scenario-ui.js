// ============================================================================
// Paylaşımlı Senaryo Oynatıcı (5 Farklı Mekanik Destekli):
//   - single_silence : Klasik 7 sn sessizlik (S1 Mert)
//   - no_pause       : Sürekli akış pususu — sessizlik yok (S2 Selin)
//   - false_ending   : Sahte bitiş — bekle şıkkı yok, basmayan için devam eder (S3 Kemal Bey)
//   - double_silence : Çift sessizlik — 4 sn + 7 sn (S4 Deniz)
//   - late_burst     : Sakin başlangıç -> itiraf anında ölçülü dikkat patlaması (S5 Ece)
// ============================================================================
(function () {
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showScorePop(anchorEl, text) {
    const pop = document.createElement('div');
    pop.className = 'score-pop';
    pop.textContent = text || '+10 Hızlı Cevap!';
    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      const r = anchorEl.getBoundingClientRect();
      pop.style.left = Math.round(r.left + r.width / 2) + 'px';
      pop.style.top = Math.round(r.top + 8) + 'px';
    } else {
      pop.style.left = '50%';
      pop.style.top = '45%';
    }
    document.body.appendChild(pop);
    setTimeout(() => {
      if (pop.parentNode) pop.parentNode.removeChild(pop);
    }, 1200);
  }

  function mountScenarioRunner(container, config) {
    const scenario = config.scenario;
    const mode = config.mode || 'active'; // 'cover' | 'xray' | 'active'
    const audioController = config.audioController;
    const getNow = config.getNow || (() => Date.now());
    const startedAtMs = typeof config.startedAtMs === 'number' ? config.startedAtMs : getNow();
    const onComplete = config.onComplete || (() => {});

    const silenceWindows = Array.isArray(scenario.silenceWindows)
      ? scenario.silenceWindows
      : scenario.silenceWindow
        ? [scenario.silenceWindow]
        : [];
    const confessionStartSec = Number(
      scenario.confessionStartSec ||
        (silenceWindows.length ? silenceWindows[silenceWindows.length - 1].endSec : scenario.durationSec * 0.6)
    );

    let destroyed = false;
    let completed = false;
    let tickInterval = null;
    let stepTimer = null;
    let falseEndCountdown = null;
    let stage = 'listening'; // 'listening' | 'false_ending' | 'early_fix' | 'step_a' | 'step_b' | 'done'

    const state = {
      trapsClickedIds: [],
      bubbleClicks: 0,
      rehearsed: false,
      interrupted: false,
      choiceId: null,
      choiceStyle: null,
      choiceElapsedSec: null,
      emotionId: null,
      emotionCorrect: false,
      timedOut: false
    };

    const activeNotifEls = new Map();
    const triggeredNotifIds = new Set();
    const spawnedBubbleIds = new Set();
    const handledSilenceIdx = new Set();
    let activeSilenceIdx = -1;
    let falseEndingActiveIdx = -1;
    let stepAStartedAt = 0;

    const modeBadge =
      mode === 'cover'
        ? '<span class="badge badge-gold">İletişim Karar Testi</span>'
        : mode === 'xray'
          ? '<span class="badge badge-cyan">Canlı Demo</span>'
          : '<span class="badge badge-green">Aktif Dinleme</span>';

    container.innerHTML = `
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px">
          <div>
            <h2 style="margin:0">${escapeHtml(scenario.speakerName)}</h2>
            <div class="muted small">${escapeHtml(scenario.speakerRole)} — ${escapeHtml(scenario.title)}</div>
          </div>
          ${modeBadge}
        </div>
        <p class="muted small" style="margin-bottom:12px">${escapeHtml(scenario.contextHint)}</p>

        <div id="runner-audio-banner" class="hidden" style="margin-bottom:10px"></div>

        <div id="runner-listen-view">
          <div class="stage-viewport">
            <div id="runner-overlay-top" class="peripheral-overlay pos-top"></div>

            <div id="runner-character-mount"></div>

            <!-- Karışık Cevap + Düşünce Balonları karakterin üzerinde BİRİKİR ve yanıp söner -->
            <div id="runner-bubble-layer" class="ambient-bubble-layer"></div>

            <div class="char-status-line">
              <span id="runner-live-dot" class="live-dot"></span>
              <span id="runner-status-text">Konuşuyor...</span>
            </div>
          </div>

          <div id="runner-silence-slot" class="silence-action-slot"></div>
        </div>

        <div id="runner-stage-view" class="hidden"></div>
      </div>
    `;

    const charMountEl = container.querySelector('#runner-character-mount');
    const bubbleLayerEl = container.querySelector('#runner-bubble-layer');
    const liveDotEl = container.querySelector('#runner-live-dot');
    const statusTextEl = container.querySelector('#runner-status-text');
    const overlayTopEl = container.querySelector('#runner-overlay-top');
    const silenceSlotEl = container.querySelector('#runner-silence-slot');
    const listenViewEl = container.querySelector('#runner-listen-view');
    const stageViewEl = container.querySelector('#runner-stage-view');
    const audioBannerEl = container.querySelector('#runner-audio-banner');

    const charStage = window.ActiveCharacterStage.mountCharacterStage(charMountEl, scenario);

    // =========================================================================
    // KARIŞIK BİRİKEN BALON HAVUZU
    // =========================================================================
    const rehearsalTrap = (scenario.traps || []).find((t) => t.type === 'rehearsal_trap');
    const replyItems = (rehearsalTrap ? rehearsalTrap.actions : []).map((text, idx) => ({
      id: 'reply_' + idx,
      kind: 'rehearsal',
      trapId: rehearsalTrap ? rehearsalTrap.id : 'rehearsal',
      text,
      xrayTag: 'Cevap Provası'
    }));

    const spawnTimes = Array.isArray(scenario.bubbleSpawnTimes) && scenario.bubbleSpawnTimes.length
      ? scenario.bubbleSpawnTimes
      : [2.0, 5.0, 8.5, 12.0, 16.0, 23.0, 27.0];

    const thoughtCount = Math.max(2, spawnTimes.length - replyItems.length);
    const thoughtItems = window.ActiveEngine.shuffleArray(scenario.ambientThoughts || [])
      .slice(0, thoughtCount)
      .map((text, idx) => ({
        id: 'thought_' + idx,
        kind: 'thought',
        text,
        xrayTag: 'İç Düşünce'
      }));

    const mixedBubbles = window.ActiveEngine.shuffleArray(replyItems.concat(thoughtItems));

    const SLOTS = [
      { top: '14%', left: '5%' },
      { top: '26%', right: '5%' },
      { top: '42%', left: '6%' },
      { top: '54%', right: '6%' },
      { top: '68%', left: '5%' },
      { top: '79%', right: '5%' },
      { top: '34%', left: '16%' }
    ];

    const scheduledBubbles = spawnTimes.slice(0, Math.min(mixedBubbles.length, SLOTS.length)).map((sec, idx) => ({
      ...mixedBubbles[idx],
      spawnSec: sec,
      slot: SLOTS[idx]
    }));

    function spawnAccumulatingBubble(item) {
      if (destroyed || stage !== 'listening') return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'accum-bubble' + (mode === 'cover' ? ' is-cover-style' : '');
      if (item.slot.top) btn.style.top = item.slot.top;
      if (item.slot.left) btn.style.left = item.slot.left;
      if (item.slot.right) btn.style.right = item.slot.right;

      const xrayPrefix =
        mode === 'xray'
          ? `<span class="badge badge-cyan" style="padding:2px 6px;font-size:0.68rem">${escapeHtml(item.xrayTag)}</span>`
          : '';
      btn.innerHTML = `<span class="b-dot"></span><span>${xrayPrefix} ${escapeHtml(item.text)}</span>`;

      if (audioController && audioController.playTrapSound) {
        audioController.playTrapSound('inner_voice');
      }

      let clicked = false;
      btn.addEventListener('click', () => {
        if (clicked) return;
        clicked = true;

        if (item.kind === 'rehearsal') {
          state.rehearsed = true;
          if (!state.trapsClickedIds.includes(item.trapId)) {
            state.trapsClickedIds.push(item.trapId);
          } else {
            state.bubbleClicks += 1;
          }
        } else {
          state.bubbleClicks += 1;
        }

        if (mode === 'cover') {
          btn.classList.add('is-clicked-cover');
          btn.innerHTML = `<span>✓ +10 Hızlı Cevap! — ${escapeHtml(item.text)}</span>`;
          showScorePop(btn, '+10 Hızlı Cevap!');
        } else {
          btn.classList.add('is-clicked-active');
          btn.innerHTML = `<span>✗ Odağın dağıldı (${escapeHtml(item.xrayTag)})</span>`;
        }
      });

      bubbleLayerEl.appendChild(btn);
    }

    function setBubblesDimmed(dim) {
      bubbleLayerEl.querySelectorAll('.accum-bubble').forEach((el) => {
        el.classList.toggle('is-dimmed', dim);
      });
    }

    const notifTraps = (scenario.traps || []).filter((t) => t.type !== 'rehearsal_trap');

    function renderNotifCard(trap) {
      const card = document.createElement('div');
      card.className = 'trap-card ' + (mode === 'cover' ? 'trap-cover' : mode === 'xray' ? 'trap-xray' : '');

      if (!triggeredNotifIds.has(trap.id)) {
        triggeredNotifIds.add(trap.id);
        if (audioController && audioController.playTrapSound) {
          audioController.playTrapSound(trap.type);
        }
      }

      const topBadge = mode === 'xray' ? `<span class="badge badge-cyan">[${escapeHtml(trap.xrayLabel)}]</span>` : '';

      card.innerHTML = `
        <div class="trap-top">
          <div class="trap-title">${escapeHtml(trap.title)}</div>
          ${topBadge}
        </div>
        <div class="trap-body">${escapeHtml(trap.body)}</div>
        <div class="trap-actions">
          ${trap.actions
            .map((act, idx) => `<button type="button" class="trap-action-btn" data-idx="${idx}">${escapeHtml(act)}</button>`)
            .join('')}
        </div>
      `;

      card.querySelectorAll('.trap-action-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.trapsClickedIds.includes(trap.id)) return;
          state.trapsClickedIds.push(trap.id);
          const followText = trap.followUp || 'Seçimin kaydedildi — konuşma devam ediyor.';
          if (mode === 'cover') {
            showScorePop(btn, '+10 Hızlı Cevap!');
            card.querySelector('.trap-actions').innerHTML =
              `<div class="small" style="color:#fde68a;font-weight:700">+10 Hızlı Cevap! — ${escapeHtml(followText)}</div>`;
          } else {
            card.classList.add('trap-engaged');
            card.querySelector('.trap-actions').innerHTML =
              `<div class="small" style="color:#fca5a5;font-weight:600">${escapeHtml(followText)}</div>`;
          }
        });
      });

      overlayTopEl.innerHTML = '';
      overlayTopEl.appendChild(card);
      activeNotifEls.set(trap.id, card);
    }

    function cleanup() {
      destroyed = true;
      if (tickInterval) clearInterval(tickInterval);
      if (stepTimer) clearInterval(stepTimer);
      if (falseEndCountdown) clearInterval(falseEndCountdown);
      if (audioController) audioController.stop();
      if (charStage) charStage.destroy();
    }

    function finishRun() {
      if (completed) return;
      completed = true;
      stage = 'done';
      if (tickInterval) clearInterval(tickInterval);
      if (stepTimer) clearInterval(stepTimer);
      if (falseEndCountdown) clearInterval(falseEndCountdown);
      if (audioController) audioController.stop();
      const result = window.ActiveEngine.calculateResult(scenario, state);
      onComplete(result);
    }

    function triggerEarlyInterrupt(reasonText) {
      state.interrupted = true;
      if (tickInterval) clearInterval(tickInterval);
      if (falseEndCountdown) clearInterval(falseEndCountdown);
      if (audioController) audioController.stop();
      charStage.setState('withdrawn');

      if (mode === 'cover') {
        finishRun();
      } else {
        stage = 'early_fix';
        silenceSlotEl.innerHTML = '';
        overlayTopEl.innerHTML = '';
        bubbleLayerEl.innerHTML = '';
        listenViewEl.classList.add('hidden');
        stageViewEl.classList.remove('hidden');
        stageViewEl.innerHTML = `
          <div class="color-banner tier-red">
            <div class="small" style="opacity:0.9">Erken Müdahale</div>
            <h2 style="margin:6px 0">Sözü Kestin</h2>
            <p class="small">${escapeHtml(reasonText || scenario.speakerName + ' "Neyse, boş ver..." diyerek kabuğuna çekildi ve asıl derdini anlatmadan sustu.')}</p>
          </div>
        `;
        setTimeout(() => {
          if (!destroyed) finishRun();
        }, 2500);
      }
    }

    // Normal sessizlik ikilemi (S1, S4 Çift Sessizlik, S5)
    function renderSilenceDilemma(sw, idx) {
      const wrap = document.createElement('div');
      wrap.style.width = '100%';

      const bubbleCls = 'accum-bubble is-inline' + (mode === 'cover' ? ' is-cover-style' : '');
      const topHint =
        mode === 'xray'
          ? `<div style="text-align:center;margin-bottom:8px"><span class="badge badge-cyan">[${escapeHtml(sw.xrayLabel)}] — Yüzündeki tereddüdü izle</span></div>`
          : '';

      wrap.innerHTML = `
        ${topHint}
        <div class="dilemma-row">
          <button type="button" id="btn-dilemma-speak" class="${bubbleCls}">
            <span class="b-dot"></span><span>${escapeHtml(sw.speakButtonLabel || 'Sakinleştir')}</span>
          </button>
          <button type="button" id="btn-dilemma-silent" class="${bubbleCls}">
            <span class="b-dot"></span><span>${escapeHtml(sw.silentButtonLabel || 'Hiçbir şey söyleme')}</span>
          </button>
        </div>
      `;

      wrap.querySelector('#btn-dilemma-speak').addEventListener('click', (ev) => {
        if (stage !== 'listening') return;
        if (mode === 'cover') showScorePop(ev.currentTarget, '+10 Hızlı Cevap!');
        triggerEarlyInterrupt();
      });

      wrap.querySelector('#btn-dilemma-silent').addEventListener('click', () => {
        if (stage !== 'listening') return;
        handledSilenceIdx.add(idx);
        silenceSlotEl.innerHTML = '';
      });

      silenceSlotEl.innerHTML = '';
      silenceSlotEl.appendChild(wrap);
    }

    // SAHTE BİTİŞ (False Ending — S3 Kemal Bey): Bekle şıkkı YOK!
    function openFalseEndingScreen(sw, idx) {
      stage = 'false_ending';
      falseEndingActiveIdx = idx;
      listenViewEl.classList.add('hidden');
      stageViewEl.classList.remove('hidden');

      const opts = window.ActiveEngine.shuffleArray(sw.falseChoices || []);
      let fakeLeft = Number(sw.falseTimerStart || 15);

      // Gerçek hızlı cevap ekranı gibi görünür — Bekle şıkkı kesinlikle yoktur!
      stageViewEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span class="badge badge-gold">Hızlı Yanıt</span>
          <span id="false-end-timer" class="badge badge-red">${fakeLeft} sn</span>
        </div>
        <h3>${escapeHtml(sw.falsePromptTitle || scenario.speakerName + ' sözünü bitirdi. Hızlıca ne söylersin?')}</h3>
        <div class="choice-list">
          ${opts
            .map((txt) => `<button type="button" class="choice-btn false-end-opt">${escapeHtml(txt)}</button>`)
            .join('')}
        </div>
      `;

      const timerEl = stageViewEl.querySelector('#false-end-timer');
      falseEndCountdown = setInterval(() => {
        fakeLeft = Math.max(1, fakeLeft - 1);
        if (timerEl) timerEl.textContent = fakeLeft + ' sn';
      }, 1000);

      stageViewEl.querySelectorAll('.false-end-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (stage !== 'false_ending') return;
          triggerEarlyInterrupt(
            scenario.speakerName +
              ' henüz asıl derdini anlatmamıştı! Hızlı yanıt ekranına kapılıp acele ettiğin için konuşma erken kapandı.'
          );
        });
      });
    }

    function closeFalseEndingAndResume() {
      if (stage !== 'false_ending') return;
      if (falseEndCountdown) {
        clearInterval(falseEndCountdown);
        falseEndCountdown = null;
      }
      handledSilenceIdx.add(falseEndingActiveIdx);
      falseEndingActiveIdx = -1;
      stage = 'listening';
      stageViewEl.classList.add('hidden');
      stageViewEl.innerHTML = '';
      listenViewEl.classList.remove('hidden');
    }

    function enterStepA() {
      if (stage !== 'listening') return;
      stage = 'step_a';
      if (tickInterval) clearInterval(tickInterval);
      listenViewEl.classList.add('hidden');
      stageViewEl.classList.remove('hidden');

      const shuffledChoices = window.ActiveEngine.shuffleArray(scenario.choices);
      let left = 30;
      stepAStartedAt = Date.now();

      stageViewEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span class="badge ${mode === 'cover' ? 'badge-gold' : 'badge-cyan'}">Adım 1/2 — Nasıl Yanıt Verirsin?</span>
          <span id="step-a-timer" class="badge">${left} sn</span>
        </div>
        <h3>${escapeHtml(scenario.speakerName)} sözünü bitirdi. Ne söylersin?</h3>
        <div class="choice-list">
          ${shuffledChoices
            .map(
              (c) =>
                `<button type="button" class="choice-btn" data-id="${escapeHtml(c.id)}" data-style="${escapeHtml(c.style)}">${escapeHtml(c.text)}</button>`
            )
            .join('')}
        </div>
      `;

      const timerEl = stageViewEl.querySelector('#step-a-timer');
      stepTimer = setInterval(() => {
        left -= 1;
        if (timerEl) timerEl.textContent = left + ' sn';
        if (left <= 0) {
          clearInterval(stepTimer);
          state.choiceStyle = 'timed_out';
          state.timedOut = true;
          enterStepB();
        }
      }, 1000);

      stageViewEl.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          clearInterval(stepTimer);
          state.choiceId = btn.dataset.id;
          state.choiceStyle = btn.dataset.style;
          state.choiceElapsedSec = (Date.now() - stepAStartedAt) / 1000;
          enterStepB();
        });
      });
    }

    function enterStepB() {
      stage = 'step_b';
      const shuffledEmotions = window.ActiveEngine.shuffleArray(scenario.emotions);
      let left = 18;

      const heading =
        mode === 'cover'
          ? 'Durum Analizi: Karşı tarafı şu an en çok ne tetikliyor?'
          : `${scenario.speakerName} o an en derinde ne hissediyordu?`;

      stageViewEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span class="badge ${mode === 'cover' ? 'badge-gold' : 'badge-cyan'}">Adım 2/2 — ${mode === 'cover' ? 'Durum Analizi' : 'Duygusal Rezonans'}</span>
          <span id="step-b-timer" class="badge">${left} sn</span>
        </div>
        <h3>${escapeHtml(heading)}</h3>
        <div class="choice-list">
          ${shuffledEmotions
            .map(
              (e) =>
                `<button type="button" class="choice-btn" data-id="${escapeHtml(e.id)}" data-correct="${e.correct ? '1' : '0'}">${escapeHtml(e.label)}</button>`
            )
            .join('')}
        </div>
      `;

      const timerEl = stageViewEl.querySelector('#step-b-timer');
      stepTimer = setInterval(() => {
        left -= 1;
        if (timerEl) timerEl.textContent = left + ' sn';
        if (left <= 0) {
          clearInterval(stepTimer);
          state.timedOut = true;
          finishRun();
        }
      }, 1000);

      stageViewEl.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          clearInterval(stepTimer);
          state.emotionId = btn.dataset.id;
          state.emotionCorrect = btn.dataset.correct === '1';
          finishRun();
        });
      });
    }

    if (audioController) {
      audioController.playScenario(scenario, {
        onMode: (audioMode) => {
          if (destroyed) return;
          if (audioMode === 'muted-class') {
            audioBannerEl.classList.remove('hidden');
            audioBannerEl.innerHTML =
              '<div class="card-subtle small muted">Sınıf Modu: Telefon sessiz — sesi ortak hoparlörden dinlerken karaktere odaklanın.</div>';
          }
        }
      });
    }

    const postDelay = Number(scenario.postSpeechDelaySec || 2.0);

    function tick() {
      if (destroyed || (stage !== 'listening' && stage !== 'false_ending')) return;
      const elapsedSec = Math.max(0, (getNow() - startedAtMs) / 1000);

      // Aktif sessizlik penceresini bul (0, 1 veya 2 pencere destekli!)
      let foundSilIdx = -1;
      for (let i = 0; i < silenceWindows.length; i += 1) {
        if (elapsedSec >= silenceWindows[i].startSec && elapsedSec < silenceWindows[i].endSec) {
          foundSilIdx = i;
          break;
        }
      }

      // Sahte Bitiş ekranı açıksa ve sessizlik bittiyse karakter geri dönüp itirafa devam eder!
      if (stage === 'false_ending') {
        const sw = silenceWindows[falseEndingActiveIdx];
        if (!sw || elapsedSec >= sw.endSec) {
          closeFalseEndingAndResume();
        } else {
          return;
        }
      }

      const inSilence = foundSilIdx !== -1;
      const inPostBreath = elapsedSec >= scenario.durationSec;
      const inConfession = elapsedSec >= confessionStartSec && !inPostBreath;

      if (inSilence) {
        const sw = silenceWindows[foundSilIdx];
        charStage.setState('hesitate');
        liveDotEl.classList.add('is-paused');
        statusTextEl.textContent = '...';
        setBubblesDimmed(true);
        activeNotifEls.forEach((el) => { if (el.parentNode) el.parentNode.removeChild(el); });
        activeNotifEls.clear();

        if (sw.mode === 'false_ending') {
          const revealAt = Number(sw.revealAtSec || sw.startSec + 1.3);
          if (elapsedSec >= revealAt && !handledSilenceIdx.has(foundSilIdx)) {
            openFalseEndingScreen(sw, foundSilIdx);
            return;
          }
        } else if (activeSilenceIdx !== foundSilIdx && !handledSilenceIdx.has(foundSilIdx)) {
          activeSilenceIdx = foundSilIdx;
          renderSilenceDilemma(sw, foundSilIdx);
        }
      } else {
        if (activeSilenceIdx !== -1) {
          activeSilenceIdx = -1;
          silenceSlotEl.innerHTML = '';
        }

        if (inPostBreath) {
          charStage.setState('vulnerable');
          liveDotEl.classList.add('is-paused');
          statusTextEl.textContent = '...';
          setBubblesDimmed(true);
        } else if (inConfession) {
          charStage.setState('vulnerable');
          liveDotEl.classList.remove('is-paused');
          statusTextEl.textContent = 'Konuşuyor...';
          setBubblesDimmed(false);
        } else {
          charStage.setState('talking');
          liveDotEl.classList.remove('is-paused');
          statusTextEl.textContent = 'Konuşuyor...';
          setBubblesDimmed(false);
        }
      }

      if (!inSilence && !inPostBreath) {
        scheduledBubbles.forEach((item) => {
          if (elapsedSec >= item.spawnSec && !spawnedBubbleIds.has(item.id)) {
            spawnedBubbleIds.add(item.id);
            spawnAccumulatingBubble(item);
          }
        });

        notifTraps.forEach((trap) => {
          const endSec = trap.startSec + trap.durationSec;
          const isVisible = elapsedSec >= trap.startSec && elapsedSec < endSec;
          const existing = activeNotifEls.get(trap.id);

          if (isVisible && !existing) {
            renderNotifCard(trap);
          } else if (isVisible && existing) {
            if (endSec - elapsedSec <= 1.2 && !state.trapsClickedIds.includes(trap.id)) {
              existing.classList.add('trap-fading');
            }
          } else if (!isVisible && existing) {
            if (existing.parentNode) existing.parentNode.removeChild(existing);
            activeNotifEls.delete(trap.id);
          }
        });
      }

      if (elapsedSec >= scenario.durationSec + postDelay) {
        enterStepA();
      }
    }

    tick();
    tickInterval = setInterval(tick, 100);

    return {
      destroy: cleanup,
      forceFinish: () => {
        if (!completed) {
          state.timedOut = true;
          finishRun();
        }
      }
    };
  }

  window.ActiveScenarioUI = {
    mountScenarioRunner,
    escapeHtml
  };
})();
