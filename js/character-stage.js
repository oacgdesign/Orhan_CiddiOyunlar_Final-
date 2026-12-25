// ============================================================================
// 6 Durumlu Karakter Mimik Sahnesi (Sprite Öncelikli + Ekspresif SVG Yedeği)
// Durumlar: 'talking' | 'hesitate' | 'vulnerable' | 'withdrawn'
// Gerçek .webp kareler klasörde varsa otomatik onları oynatır; yoksa her
// karaktere özel göz kırpan, konuşan, tereddütte göz kaçıran SVG portre çizer.
// ============================================================================
(function () {
  function hairBackSvg(style, color) {
    if (style === 'long') {
      return `<path d="M58 95 C50 140 52 195 66 218 L174 218 C188 195 190 140 182 95 Z" fill="${color}" />`;
    }
    if (style === 'wavy') {
      return `<path d="M56 96 C44 132 54 176 62 212 L178 212 C186 176 196 132 184 96 Z" fill="${color}" />`;
    }
    if (style === 'bob') {
      return `<path d="M60 95 C52 135 58 175 72 184 L168 184 C182 175 188 135 180 95 Z" fill="${color}" />`;
    }
    return '';
  }

  function hairFrontSvg(style, color) {
    if (style === 'receding') {
      return `
        <path d="M74 96 C74 68 92 56 120 56 C148 56 166 68 166 96 C158 76 144 72 120 74 C96 72 82 76 74 96 Z" fill="${color}" />
        <path d="M72 98 C70 112 72 124 76 128 L79 102 Z" fill="${color}" />
        <path d="M168 98 C170 112 168 124 164 128 L161 102 Z" fill="${color}" />
      `;
    }
    if (style === 'long' || style === 'wavy') {
      return `<path d="M68 106 C68 62 92 48 120 48 C148 48 172 62 172 106 C156 80 140 74 114 78 C92 80 80 90 68 106 Z" fill="${color}" />`;
    }
    if (style === 'bob') {
      return `<path d="M69 104 C70 60 94 50 120 50 C146 50 170 60 171 104 C156 82 132 76 108 78 C88 80 78 90 69 104 Z" fill="${color}" />`;
    }
    // short
    return `<path d="M72 102 C72 62 94 50 120 50 C146 50 168 62 168 102 C154 80 138 74 120 76 C100 76 84 82 72 102 Z" fill="${color}" />`;
  }

  function buildPortraitSvg(charCfg) {
    const c = charCfg || {};
    const skin = c.skin || '#f1c29b';
    const hair = c.hair || '#2b2420';
    const shirt = c.shirt || '#334155';
    const accent = c.accent || '#60a5fa';
    const hairStyle = c.hairStyle || 'short';

    const glassesSvg = c.glasses
      ? `<g class="char-glasses" stroke="#cbd5e1" stroke-width="2.4" fill="rgba(255,255,255,0.06)">
           <rect x="85" y="110" width="26" height="17" rx="5" />
           <rect x="129" y="110" width="26" height="17" rx="5" />
           <line x1="111" y1="118" x2="129" y2="118" />
         </g>`
      : '';

    const mustacheSvg = c.mustache
      ? `<path d="M104 148 Q120 141 136 148 Q128 153 120 150 Q112 153 104 148 Z" fill="${hair}" />`
      : '';

    return `
      <svg class="char-svg" viewBox="0 0 240 240" aria-hidden="true">
        <defs>
          <radialGradient id="charHalo" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stop-color="${accent}" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#0b1020" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="240" fill="url(#charHalo)" />
        <!-- Omuz & Gövde -->
        <path d="M44 240 C50 192 80 176 120 176 C160 176 190 192 196 240 Z" fill="${shirt}" />
        <path d="M102 178 L120 198 L138 178" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="3" stroke-linecap="round" />

        <!-- Hareketli Baş Grubu -->
        <g class="char-head-group">
          ${hairBackSvg(hairStyle, hair)}
          <!-- Boyun -->
          <rect x="107" y="156" width="26" height="28" rx="10" fill="${skin}" />
          <path d="M107 166 Q120 174 133 166" fill="rgba(0,0,0,0.12)" />
          <!-- Kulaklar -->
          <ellipse cx="74" cy="122" rx="7" ry="11" fill="${skin}" />
          <ellipse cx="166" cy="122" rx="7" ry="11" fill="${skin}" />
          <!-- Yüz -->
          <path d="M76 112 C76 74 96 62 120 62 C144 62 164 74 164 112 C164 148 144 168 120 168 C96 168 76 148 76 112 Z" fill="${skin}" />
          ${hairFrontSvg(hairStyle, hair)}

          <!-- Kaşlar (dinamik) -->
          <path class="char-brow-l" d="M88 106 Q98 102 108 106" stroke="${hair}" stroke-width="3.6" fill="none" stroke-linecap="round" />
          <path class="char-brow-r" d="M132 106 Q142 102 152 106" stroke="${hair}" stroke-width="3.6" fill="none" stroke-linecap="round" />

          <!-- Gözler -->
          <g class="char-eyes">
            <ellipse cx="98" cy="119" rx="8.5" ry="6.2" fill="#ffffff" />
            <ellipse cx="142" cy="119" rx="8.5" ry="6.2" fill="#ffffff" />
            <g class="char-pupils">
              <circle cx="98" cy="119" r="3.8" fill="#1e293b" />
              <circle cx="142" cy="119" r="3.8" fill="#1e293b" />
              <circle cx="99.4" cy="117.6" r="1.2" fill="#ffffff" />
              <circle cx="143.4" cy="117.6" r="1.2" fill="#ffffff" />
            </g>
            <!-- Göz kapakları (blink / withdrawn için) -->
            <rect class="char-eyelid" x="87" y="111" width="22" height="0" rx="4" fill="${skin}" />
            <rect class="char-eyelid" x="131" y="111" width="22" height="0" rx="4" fill="${skin}" />
          </g>

          ${glassesSvg}

          <!-- Burun -->
          <path d="M120 120 L118 135 Q120 138 124 136" stroke="rgba(120,70,40,0.35)" stroke-width="2.2" fill="none" stroke-linecap="round" />
          ${mustacheSvg}

          <!-- Ağız (dinamik) -->
          <path class="char-mouth" d="M107 151 Q120 153 133 151" stroke="#7c2d12" stroke-width="3.2" fill="none" stroke-linecap="round" />
        </g>
      </svg>
    `;
  }

  function mountCharacterStage(container, scenario) {
    const charCfg = scenario.character || {};
    const sprites = charCfg.sprites || {};
    const loadedSprites = {};
    let currentState = 'talking'; // 'talking' | 'hesitate' | 'vulnerable' | 'withdrawn'
    let mouthOpen = false;
    let destroyed = false;
    let mouthTimer = null;
    let blinkTimer = null;

    container.innerHTML = `
      <div class="char-stage state-talking">
        <img class="char-sprite-img hidden" alt="${scenario.speakerName}" />
        <div class="char-svg-wrap">${buildPortraitSvg(charCfg)}</div>
        <div class="char-speaking-ring"></div>
      </div>
    `;

    const stageEl = container.querySelector('.char-stage');
    const imgEl = container.querySelector('.char-sprite-img');
    const svgWrap = container.querySelector('.char-svg-wrap');
    const browL = container.querySelector('.char-brow-l');
    const browR = container.querySelector('.char-brow-r');
    const pupils = container.querySelector('.char-pupils');
    const mouth = container.querySelector('.char-mouth');
    const eyelids = container.querySelectorAll('.char-eyelid');

    // Gerçek .webp/.png sprite dosyaları mevcutsa arka planda önyükle
    Object.keys(sprites).forEach((key) => {
      const img = new Image();
      img.onload = () => {
        if (destroyed) return;
        loadedSprites[key] = sprites[key];
        applyVisual();
      };
      img.src = sprites[key];
    });

    function pickSpriteKey() {
      if (currentState === 'hesitate') return 'hesitate';
      if (currentState === 'withdrawn') return 'withdrawn';
      if (currentState === 'vulnerable') {
        return mouthOpen && loadedSprites.vulnerable ? 'vulnerable' : (loadedSprites.vulnerable ? 'vulnerable' : 'talk_closed');
      }
      // talking
      if (mouthOpen && loadedSprites.talk_open) return 'talk_open';
      if (!mouthOpen && loadedSprites.talk_closed) return 'talk_closed';
      return 'tense';
    }

    function applyVisual() {
      if (destroyed) return;
      stageEl.className = 'char-stage state-' + currentState + (mouthOpen ? ' mouth-open' : '');

      const spriteKey = pickSpriteKey();
      if (loadedSprites[spriteKey]) {
        imgEl.src = loadedSprites[spriteKey];
        imgEl.classList.remove('hidden');
        svgWrap.classList.add('hidden');
        return;
      }

      imgEl.classList.add('hidden');
      svgWrap.classList.remove('hidden');

      const initialMood = charCfg.initialMood || 'tense';

      if (currentState === 'hesitate') {
        // 4 saniyelik sessizlik: gözlerini aşağı/yana kaçırır, tereddüt eder, ağzı kapalı
        browL.setAttribute('d', 'M88 106 Q99 101 109 107');
        browR.setAttribute('d', 'M131 107 Q141 101 152 106');
        pupils.setAttribute('transform', 'translate(-3.2, 2.2)');
        mouth.setAttribute('d', 'M110 152 Q120 150 130 152');
        mouth.setAttribute('fill', 'none');
      } else if (currentState === 'vulnerable') {
        // Sessizlik sonrası kırılgan itiraf: iç kaşlar hafif kalkık, yumuşak göz teması
        browL.setAttribute('d', 'M87 109 Q99 104 109 101');
        browR.setAttribute('d', 'M131 101 Q141 104 153 109');
        pupils.setAttribute('transform', 'translate(0, 0.8)');
        if (mouthOpen) {
          mouth.setAttribute('d', 'M109 151 Q120 158 131 151 Q120 147 109 151 Z');
          mouth.setAttribute('fill', '#5b1f18');
        } else {
          mouth.setAttribute('d', 'M109 153 Q120 149 131 153');
          mouth.setAttribute('fill', 'none');
        }
      } else if (currentState === 'withdrawn') {
        // Söz kesildi: baş eğik, gözler kapalı/aşağıda, kapanmış ifade
        browL.setAttribute('d', 'M88 108 Q98 107 108 108');
        browR.setAttribute('d', 'M132 108 Q142 107 152 108');
        pupils.setAttribute('transform', 'translate(0, 3.2)');
        mouth.setAttribute('d', 'M111 153 L129 153');
        mouth.setAttribute('fill', 'none');
      } else {
        // Konuşma başlangıcı (karakterin yüzeysel ruh hali)
        pupils.setAttribute('transform', 'translate(0, 0)');
        if (initialMood === 'angry') {
          browL.setAttribute('d', 'M87 102 Q99 106 109 109');
          browR.setAttribute('d', 'M131 109 Q141 106 153 102');
        } else if (initialMood === 'forced_smile') {
          browL.setAttribute('d', 'M88 104 Q98 100 108 104');
          browR.setAttribute('d', 'M132 104 Q142 100 152 104');
        } else {
          // tense / defensive
          browL.setAttribute('d', 'M88 106 Q98 103 108 106');
          browR.setAttribute('d', 'M132 106 Q142 103 152 106');
        }

        if (mouthOpen) {
          mouth.setAttribute('d', 'M106 149 Q120 160 134 149 Q120 145 106 149 Z');
          mouth.setAttribute('fill', '#5b1f18');
        } else if (initialMood === 'forced_smile') {
          mouth.setAttribute('d', 'M106 149 Q120 156 134 149');
          mouth.setAttribute('fill', 'none');
        } else {
          mouth.setAttribute('d', 'M107 151 Q120 152 133 151');
          mouth.setAttribute('fill', 'none');
        }
      }
    }

    // Doğal konuşma ritmi (ağız aç/kapa)
    function scheduleMouth() {
      if (destroyed) return;
      const delay = 140 + Math.floor(Math.random() * 140);
      mouthTimer = setTimeout(() => {
        if (destroyed) return;
        if (currentState === 'talking' || currentState === 'vulnerable') {
          mouthOpen = !mouthOpen;
        } else {
          mouthOpen = false;
        }
        applyVisual();
        scheduleMouth();
      }, delay);
    }

    // Doğal göz kırpma
    function scheduleBlink() {
      if (destroyed) return;
      const delay = 2200 + Math.floor(Math.random() * 2400);
      blinkTimer = setTimeout(() => {
        if (destroyed) return;
        if (currentState !== 'withdrawn') {
          eyelids.forEach((el) => el.setAttribute('height', '15'));
          setTimeout(() => {
            if (!destroyed) eyelids.forEach((el) => el.setAttribute('height', '0'));
          }, 130);
        }
        scheduleBlink();
      }, delay);
    }

    applyVisual();
    scheduleMouth();
    scheduleBlink();

    return {
      setState(nextState) {
        if (currentState === nextState) return;
        currentState = nextState;
        if (nextState === 'hesitate' || nextState === 'withdrawn') {
          mouthOpen = false;
        }
        applyVisual();
      },
      destroy() {
        destroyed = true;
        if (mouthTimer) clearTimeout(mouthTimer);
        if (blinkTimer) clearTimeout(blinkTimer);
      }
    };
  }

  window.ActiveCharacterStage = {
    mountCharacterStage
  };
})();
