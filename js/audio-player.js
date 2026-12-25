// ============================================================================
// Hibrit Ses Motoru:
//   - RAM Önyükleme (preloadAll / Blob URL önbelleği) -> 0 ms başlangıç gecikmesi
//   - onActualStart geri bildirimi -> Host sesi tam başladığı milisaniyede telefonları tetikler
//   - Web Audio API Bildirim ("dı-dı-dıt") ve İç Ses ("tınkkk") Efektleri
//   - Sınıf Oyuncu Modunda (`muted: true`) ASLA ses çıkarmaz (yalnızca titreşim)
// ============================================================================
(function () {
  let sharedCtx = null;

  function getAudioCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx) sharedCtx = new AudioCtx();
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  }

  function synthDididit() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 987.77, t: 0.0, d: 0.085 },
      { f: 1174.66, t: 0.11, d: 0.085 },
      { f: 1567.98, t: 0.22, d: 0.16 }
    ];
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.22, now + n.t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }

  function synthTinkkk() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [1318.51, 2637.02];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const peak = idx === 0 ? 0.2 : 0.07;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.68);
    });
  }

  function pickTurkishVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('tr')) ||
      voices.find((v) => v.name && v.name.toLowerCase().includes('turkish')) ||
      null
    );
  }

  function createAudioController(options) {
    const muted = Boolean(options && options.muted);
    let htmlAudio = null;
    let timers = [];
    let active = false;

    // Önyüklenmiş ses önbelleği (scenarioId -> blobUrl veya orijinal url)
    const preloadedUrlMap = new Map();
    const readyIds = new Set();

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function stop() {
      active = false;
      clearTimers();
      if (htmlAudio) {
        try {
          htmlAudio.pause();
          htmlAudio.currentTime = 0;
        } catch (_e) {}
        htmlAudio = null;
      }
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (_e) {}
      }
    }

    async function preloadScenario(scenario) {
      if (muted || !scenario || !scenario.audioUrl) return true;
      if (readyIds.has(scenario.id)) return true;

      // HTTP/HTTPS ortamında tüm .wav baytlarını RAM'e indir (Blob URL -> 0 ms gecikme!)
      if (window.location.protocol !== 'file:') {
        try {
          const res = await fetch(scenario.audioUrl);
          if (res.ok) {
            const blob = await res.blob();
            const blobUrl = URL.createObjectURL(blob);
            preloadedUrlMap.set(scenario.id, blobUrl);
            readyIds.add(scenario.id);
            return true;
          }
        } catch (_err) {
          // Aşağıdaki <audio> önyükleme yedeğine düş
        }
      }

      // file:// veya fetch yedeği: tarayıcı Audio nesnesiyle canplaythrough bekle
      return new Promise((resolve) => {
        const probe = new Audio();
        probe.preload = 'auto';
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          preloadedUrlMap.set(scenario.id, scenario.audioUrl);
          readyIds.add(scenario.id);
          resolve(true);
        };
        probe.addEventListener('canplaythrough', finish, { once: true });
        probe.addEventListener('loadeddata', finish, { once: true });
        probe.addEventListener('error', finish, { once: true });
        setTimeout(finish, 4000);
        probe.src = scenario.audioUrl;
        probe.load();
      });
    }

    async function preloadAll(scenarios, onProgress) {
      const list = Array.isArray(scenarios) ? scenarios : [];
      let loaded = 0;
      if (onProgress) onProgress(loaded, list.length);
      for (const sc of list) {
        await preloadScenario(sc);
        loaded += 1;
        if (onProgress) onProgress(loaded, list.length, sc.id);
      }
      return true;
    }

    function isLoaded(scenarioId) {
      return muted || readyIds.has(scenarioId);
    }

    function playTrapSound(trapType) {
      if (navigator.vibrate) {
        try {
          if (trapType === 'external_notification') navigator.vibrate([70, 50, 70, 50, 90]);
          else navigator.vibrate([110]);
        } catch (_e) {}
      }
      if (muted) return;
      if (trapType === 'external_notification') synthDididit();
      else synthTinkkk();
    }

    function playFallbackTTS(scenario, callbacks) {
      const cb = callbacks || {};
      if (cb.onMode) cb.onMode('tts-fallback');
      if (cb.onActualStart) cb.onActualStart('tts-fallback');

      const sw = scenario.silenceWindow || (scenario.silenceWindows && scenario.silenceWindows[0]) || null;
      const silenceStartMs = sw ? Math.round((sw.startSec || 16) * 1000) : null;
      const silenceEndMs = sw ? Math.round((sw.endSec || 22) * 1000) : null;

      const speakText = (text) => {
        if (!active || !('speechSynthesis' in window)) return;
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = 'tr-TR';
          utter.rate = 0.94;
          const trVoice = pickTurkishVoice();
          if (trVoice) utter.voice = trVoice;
          window.speechSynthesis.speak(utter);
        } catch (_e) {}
      };

      speakText(scenario.scriptParts.beforeSilence + (sw ? '' : ' ' + scenario.scriptParts.afterSilence));

      if (sw) {
        timers.push(
          setTimeout(() => {
            if (!active) return;
            if ('speechSynthesis' in window) {
              try { window.speechSynthesis.cancel(); } catch (_e) {}
            }
          }, silenceStartMs)
        );

        timers.push(
          setTimeout(() => {
            if (!active) return;
            speakText(scenario.scriptParts.afterSilence);
          }, silenceEndMs)
        );
      }
    }

    function playScenario(scenario, callbacks) {
      stop();
      active = true;
      const cb = callbacks || {};

      if (muted) {
        if (cb.onMode) cb.onMode('muted-class');
        if (cb.onActualStart) cb.onActualStart('muted-class');
        return;
      }

      getAudioCtx();

      const src = preloadedUrlMap.get(scenario.id) || scenario.audioUrl;
      const audio = new Audio(src);
      htmlAudio = audio;
      let settled = false;

      const fallback = () => {
        if (settled || !active) return;
        settled = true;
        htmlAudio = null;
        playFallbackTTS(scenario, cb);
      };

      audio.addEventListener('error', fallback, { once: true });
      audio.addEventListener(
        'playing',
        () => {
          if (settled || !active) return;
          settled = true;
          if (cb.onMode) cb.onMode('audio');
          if (cb.onActualStart) cb.onActualStart('audio');
        },
        { once: true }
      );

      timers.push(
        setTimeout(() => {
          if (!settled && active && audio.readyState < 2) {
            try { audio.pause(); } catch (_e) {}
            fallback();
          }
        }, 4500)
      );

      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(fallback);
        }
      } catch (_e) {
        fallback();
      }
    }

    return {
      preloadScenario,
      preloadAll,
      isLoaded,
      playScenario,
      playTrapSound,
      stop,
      isMuted: () => muted
    };
  }

  window.ActiveAudio = {
    createAudioController
  };
})();
