// ============================================================================
// Hibrit Ses Motoru: Gerçek TTS .mp3 -> Yoksa Tarayıcı Türkçe TTS Yedeği
// + Web Audio API Bildirim ("dı-dı-dıt") ve İç Ses ("tınkkk") Efektleri
// Sınıf Oyuncu Modunda (`muted: true`) ASLA ses çıkarmaz (yalnızca titreşim).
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

  // Telefon mesaj bildirimi: belirgin "dı-dı-dıt!" (3 hızlı nota)
  function synthDididit() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 987.77, t: 0.0, d: 0.085 },   // B5
      { f: 1174.66, t: 0.11, d: 0.085 }, // D6
      { f: 1567.98, t: 0.22, d: 0.16 }   // G6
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

  // İç ses / cevap provası / düşünce uyaranı: çınlayan "tınkkk!" (kristal zil)
  function synthTinkkk() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [1318.51, 2637.02]; // E6 + üst harmonik E7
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

    function playTrapSound(trapType) {
      // Mobilde destekleniyorsa kısa titreşim (sınıf modunda sessiz dikkat çekici)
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
        return;
      }

      // Kullanıcı etkileşimi sırasında AudioContext'i uyandır (bildirim sesleri için)
      getAudioCtx();

      // Önce gerçek TTS .mp3 dosyasını dene; yoksa anında tarayıcı TTS yedeğine geç
      const audio = new Audio(scenario.audioUrl);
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
          if (cb.onMode) cb.onMode('mp3');
        },
        { once: true }
      );

      timers.push(
        setTimeout(() => {
          if (!settled && active && audio.readyState < 2) {
            try { audio.pause(); } catch (_e) {}
            fallback();
          }
        }, 3500)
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
