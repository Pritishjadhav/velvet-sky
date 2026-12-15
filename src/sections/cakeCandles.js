import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { music } from "../js/audio.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

/**
 * Chapter 2: Cake and Candles — Cosy Candlelit Birthday Table Scene
 * - #scene-layer holds starry night backdrop, soft bokeh, and draped twinkling fairy lights
 * - Table with rose satin/lace cloth, small gifts, law book & coffee cup, petals
 * - Large 3-tier cute cake (~40dvh) with "Khushi" topper & 4 flickering candles
 * - Warm radial glow that dims as candles go out; "poof" sound + smoke wisp + haptic
 * - 0.6s dark beat -> golden confetti -> "Make a wish… ✨" -> 2.5s CTA "Release the Lanterns"
 */
export function renderCakeCandles(container, { onNext }) {
  const { cake } = CONFIG;
  const sceneLayer = document.getElementById("scene-layer");

  if (sceneLayer) {
    sceneLayer.innerHTML = `
      <div class="cosy-night-room" id="cosy-room">
        <div class="room-bokeh room-bokeh--1"></div>
        <div class="room-bokeh room-bokeh--2"></div>
        <div class="room-bokeh room-bokeh--3"></div>

        <!-- Draped Fairy Lights across top -->
        <svg class="fairy-lights-drape" viewBox="0 0 1200 110" preserveAspectRatio="none">
          <path d="M0,18 Q200,92 400,22 Q600,94 800,22 Q1000,92 1200,18" fill="none" stroke="rgba(255, 210, 122, 0.35)" stroke-width="1.8" />
          ${[70, 180, 290, 410, 530, 650, 770, 890, 1010, 1130]
            .map((cx, i) => {
              const cy = 22 + 54 * Math.sin(((cx % 400) / 400) * Math.PI);
              const color = i % 2 === 0 ? "#ffd27a" : "#ff8fab";
              return `<circle class="fairy-bulb" cx="${cx}" cy="${cy}" r="4.5" fill="${color}" style="animation-delay:${(i % 4) * 0.35}s" />`;
            })
            .join("")}
        </svg>

        <div id="room-dim-veil" class="room-dim-veil"></div>
      </div>
    `;
  }

  const candleXs = [86, 112, 138, 164];

  container.innerHTML = `
    <section class="chapter cake-chapter" aria-labelledby="cake-heading">
      <header class="chapter-header cake-header" data-reveal>
        <h1 id="cake-heading" class="cake-title">
          ${cake.title} <span class="text-gradient">${cake.titleAccent}</span>
        </h1>
        <p id="cake-status" class="cake-hint-script font-script">${cake.prompt}</p>
      </header>

      <!-- Cosy Table & Cake Composition -->
      <div class="table-scene-wrap" data-reveal>
        <div id="candle-warm-glow" class="candle-warm-glow" aria-hidden="true"></div>

        <!-- 3-Tier Cute Cake + Table Props SVG -->
        <svg class="table-cake-svg" viewBox="0 0 360 290" role="img" aria-label="Candlelit birthday cake on a rose table with a book, coffee cup, and gifts">
          <defs>
            <linearGradient id="tableRose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#a8326e" />
              <stop offset="100%" stop-color="#4e1338" />
            </linearGradient>
            <linearGradient id="cakePlateGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fff1e0" />
              <stop offset="100%" stop-color="#ffd1a6" />
            </linearGradient>
            <linearGradient id="tier1Grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ff8fab" />
              <stop offset="100%" stop-color="#c2488d" />
            </linearGradient>
            <linearGradient id="tier2Grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e0aaff" />
              <stop offset="100%" stop-color="#7b2cbf" />
            </linearGradient>
            <linearGradient id="tier3Grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffd27a" />
              <stop offset="100%" stop-color="#f48c06" />
            </linearGradient>
            <linearGradient id="flameGrad3" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#ff4d4d" />
              <stop offset="45%" stop-color="#ff9900" />
              <stop offset="85%" stop-color="#ffd27a" />
              <stop offset="100%" stop-color="#fffbeb" />
            </linearGradient>
          </defs>

          <!-- Rose Satin Tablecloth + Lace Trim -->
          <path d="M 10,235 Q 180,222 350,235 L 360,290 L 0,290 Z" fill="url(#tableRose)" />
          <path d="M 10,235 Q 30,245 50,235 Q 70,245 90,235 Q 110,245 130,235 Q 150,245 170,235 Q 190,245 210,235 Q 230,245 250,235 Q 270,245 290,235 Q 310,245 330,235 Q 350,245 360,235" fill="none" stroke="rgba(255, 241, 224, 0.45)" stroke-width="2" />

          <!-- Small Wrapped Gifts (Left Side) -->
          <g transform="translate(26, 204)">
            <rect x="0" y="10" width="38" height="32" rx="5" fill="#e04bd8" />
            <rect x="16" y="10" width="6" height="32" fill="#ffd27a" />
            <rect x="-2" y="6" width="42" height="8" rx="3" fill="#ff8fab" />
            <circle cx="19" cy="4" r="4" fill="#ffd27a" />
          </g>
          <g transform="translate(56, 220)">
            <rect x="0" y="6" width="26" height="22" rx="4" fill="#7c3aed" />
            <rect x="10" y="6" width="5" height="22" fill="#ffd27a" />
          </g>

          <!-- Law Book & Coffee Cup (Right Side) -->
          <g transform="translate(274, 214)">
            <rect x="0" y="14" width="56" height="14" rx="3" fill="#5b2a86" stroke="#ffd27a" stroke-width="1" />
            <rect x="4" y="18" width="48" height="6" rx="1.5" fill="#fff1e0" opacity="0.85" />
            <rect x="4" y="2" width="48" height="12" rx="3" fill="#8b1e5a" stroke="#ffd27a" stroke-width="0.8" />
          </g>
          <g transform="translate(292, 186)">
            <path d="M4,8 L24,8 L22,26 Q14,29 6,26 Z" fill="#fff1e0" />
            <path d="M24,11 C30,11 30,21 23,21" fill="none" stroke="#fff1e0" stroke-width="2.5" />
            <path d="M10,3 Q12,-2 10,-6 M17,3 Q19,-2 17,-6" fill="none" stroke="rgba(255,241,224,0.5)" stroke-width="1.5" stroke-linecap="round" />
          </g>

          <!-- Scattered Rose Petals on Table -->
          <ellipse cx="95" cy="262" rx="6" ry="3" fill="#ff8fab" transform="rotate(-18 95 262)" opacity="0.85" />
          <ellipse cx="255" cy="264" rx="6" ry="3" fill="#ffd27a" transform="rotate(24 255 264)" opacity="0.85" />
          <ellipse cx="145" cy="272" rx="5" ry="2.5" fill="#ff4d94" transform="rotate(12 145 272)" opacity="0.85" />

          <!-- Cake Stand & Plate (Centered at x=180) -->
          <g transform="translate(55, 0)">
            <path d="M 55,232 Q 125,246 195,232 L 184,244 Q 125,254 66,244 Z" fill="#cbd5e1" />
            <rect x="117" y="224" width="16" height="18" fill="#94a3b8" />
            <ellipse cx="125" cy="224" rx="82" ry="12" fill="url(#cakePlateGrad)" />

            <!-- Tier 1 (Bottom) -->
            <path d="M 56,174 L 56,214 Q 125,230 194,214 L 194,174 Z" fill="url(#tier1Grad)" />
            <ellipse cx="125" cy="174" rx="69" ry="12" fill="#ff9ebb" />
            <path d="M 56,174 Q 68,190 80,174 Q 92,192 104,174 Q 116,190 128,174 Q 140,192 152,174 Q 164,190 176,174 Q 186,188 194,174" fill="#fff1e0" />

            <!-- Tier 2 (Middle) -->
            <path d="M 72,130 L 72,166 Q 125,180 178,166 L 178,130 Z" fill="url(#tier2Grad)" />
            <ellipse cx="125" cy="130" rx="53" ry="10" fill="#e0aaff" />
            <path d="M 72,130 Q 84,144 96,130 Q 108,146 120,130 Q 132,145 144,130 Q 156,144 168,130 Q 174,140 178,130" fill="#fff1e0" />

            <!-- Cute Face on Middle Tier -->
            <circle cx="109" cy="151" r="2.8" fill="#2c0e24" />
            <circle cx="141" cy="151" r="2.8" fill="#2c0e24" />
            <path d="M 121,154 Q 125,158 129,154" stroke="#2c0e24" stroke-width="2" fill="none" stroke-linecap="round" />
            <ellipse cx="102" cy="154" rx="4" ry="2" fill="#ff8fab" />
            <ellipse cx="148" cy="154" rx="4" ry="2" fill="#ff8fab" />

            <!-- Tier 3 (Top) -->
            <path d="M 88,94 L 88,124 Q 125,134 162,124 L 162,94 Z" fill="url(#tier3Grad)" />
            <ellipse cx="125" cy="94" rx="37" ry="8" fill="#ffe099" />

            <!-- Sprinkles & Little Hearts -->
            <circle cx="88" cy="198" r="2.8" fill="#ffd27a" />
            <circle cx="162" cy="198" r="2.8" fill="#e0aaff" />
            <circle cx="125" cy="204" r="3" fill="#fff1e0" />

            <!-- Tiny Topper Banner -->
            <text x="125" y="114" text-anchor="middle" font-family="Dancing Script, cursive" font-size="13" font-weight="700" fill="#5b1038">${cake.cakeTopper}</text>

            <!-- 4 Candles -->
            ${candleXs
              .map(
                (cx, i) => `
              <rect x="${cx - 3}" y="66" width="6" height="26" rx="2" fill="${
                  i % 2 === 0 ? "#ff8fab" : "#a66cff"
                }" />
              <path class="smoke-wisp" data-smoke="${i}" d="M ${cx},60 Q ${cx - 5},48 ${cx + 2},36 Q ${cx + 6},26 ${cx},16" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2.4" stroke-linecap="round" />
              <g class="flame-hit" data-candle="${i}" role="button" tabindex="0" aria-label="Blow out candle ${i + 1}">
                <circle cx="${cx}" cy="52" r="16" fill="transparent" />
                <path class="flame-flicker" style="animation-delay:${i * 0.16}s" d="M ${cx},65 C ${cx - 6},57 ${cx - 6},47 ${cx},38 C ${cx + 6},47 ${cx + 6},57 ${cx},65 Z" fill="url(#flameGrad3)" />
              </g>`
              )
              .join("")}
          </g>
        </svg>
      </div>

      <!-- Mic Button below table (24px+ spacing, pulsing ring) -->
      <button id="mic-blow-btn" type="button" class="btn-secondary mic-pill-btn" data-reveal>
        <span class="mic-pulse-ring" aria-hidden="true"></span>
        ${iconSvg(ICONS.Mic, 18)}
        <span>${cake.micBtn}</span>
      </button>

      <!-- Wish Overlay + Delayed Lanterns CTA -->
      <div id="wish-moment" class="cake-wish-overlay" hidden>
        <p class="cake-wish-script font-script">${cake.doneHint}</p>
        <button id="cake-next-btn" type="button" class="btn-primary btn-primary--pulse" hidden>
          ${iconSvg(ICONS.Sparkles, 18)}
          <span>${cake.cta}</span>
        </button>
      </div>
    </section>
  `;

  const statusEl = container.querySelector("#cake-status");
  const micBtn = container.querySelector("#mic-blow-btn");
  const warmGlow = container.querySelector("#candle-warm-glow");
  const dimVeil = document.getElementById("room-dim-veil");
  const wishMoment = container.querySelector("#wish-moment");
  const nextBtn = container.querySelector("#cake-next-btn");
  const flames = container.querySelectorAll(".flame-hit");

  const blown = [false, false, false, false];
  let micStream = null;
  let micRaf = null;
  let audioCtx = null;
  let poofCtx = null;
  let lastBlowAt = 0;
  let delayTimer = null;

  const playPoof = () => {
    if (music.isMuted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!poofCtx) poofCtx = new Ctx();
      if (poofCtx.state === "suspended") poofCtx.resume();
      const bufferSize = poofCtx.sampleRate * 0.16;
      const buffer = poofCtx.createBuffer(1, bufferSize, poofCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = poofCtx.createBufferSource();
      noise.buffer = buffer;
      const filter = poofCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 520;
      const gain = poofCtx.createGain();
      gain.gain.value = 0.12;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(poofCtx.destination);
      noise.start();
    } catch {
      // Ignore audio errors
    }
  };

  const stopMic = () => {
    if (micRaf) cancelAnimationFrame(micRaf);
    micRaf = null;
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  const extinguish = (idx) => {
    if (blown[idx]) return;
    blown[idx] = true;
    haptic(18);
    playPoof();

    const path = flames[idx].querySelector(".flame-flicker");
    gsap.to(path, {
      scaleX: 0.4,
      scaleY: 0,
      skewX: 16,
      opacity: 0,
      duration: 0.28,
      ease: "power2.in",
    });

    const smoke = container.querySelector(`[data-smoke="${idx}"]`);
    if (smoke && !prefersReducedMotion()) {
      gsap.fromTo(smoke, { opacity: 0.85, y: 4 }, { opacity: 0, y: -26, duration: 1.15, ease: "power1.out" });
    }

    // Dim warm radial glow proportionally as flames go out
    const remaining = blown.filter((b) => !b).length;
    gsap.to(warmGlow, { opacity: (remaining / blown.length) * 0.9, duration: 0.4 });

    if (blown.every(Boolean)) {
      stopMic();
      micBtn.hidden = true;
      statusEl.hidden = true;

      // Room goes dark for a beat (0.6s), then golden confetti & "Make a wish… ✨"
      if (dimVeil) gsap.to(dimVeil, { opacity: 0.65, duration: 0.55 });

      delayTimer = setTimeout(() => {
        if (dimVeil) gsap.to(dimVeil, { opacity: 0.25, duration: 0.8 });
        wishMoment.hidden = false;
        if (!prefersReducedMotion()) {
          gsap.fromTo(
            wishMoment.querySelector(".cake-wish-script"),
            { opacity: 0, scale: 0.88 },
            { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.5)" }
          );
        }

        confetti({
          particleCount: 110,
          spread: 90,
          origin: { y: 0.55 },
          colors: ["#ffd27a", "#fff1e0", "#ff8fab"],
        });

        // After 2.5s, reveal "Release the Lanterns" CTA
        delayTimer = setTimeout(() => {
          nextBtn.hidden = false;
          if (!prefersReducedMotion()) {
            gsap.fromTo(nextBtn, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
          }
        }, 2500);
      }, 600);
    }
  };

  flames.forEach((el) => {
    const idx = Number(el.dataset.candle);
    el.addEventListener("click", () => extinguish(idx));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        extinguish(idx);
      }
    });
  });

  micBtn.addEventListener("click", async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      statusEl.textContent = cake.micDenied;
      micBtn.hidden = true;
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
      const source = audioCtx.createMediaStreamSource(micStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      statusEl.textContent = cake.micListening;
      micBtn.hidden = true;

      const checkBlow = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const now = performance.now();

        if (avg > 42 && now - lastBlowAt > 520) {
          lastBlowAt = now;
          const nextIdx = blown.findIndex((b) => !b);
          if (nextIdx !== -1) extinguish(nextIdx);
        }
        if (!blown.every(Boolean)) micRaf = requestAnimationFrame(checkBlow);
      };
      micRaf = requestAnimationFrame(checkBlow);
    } catch {
      statusEl.textContent = cake.micDenied;
      micBtn.hidden = true;
    }
  });

  container.querySelector("#cake-next-btn").addEventListener("click", onNext);

  return () => {
    stopMic();
    clearTimeout(delayTimer);
    if (poofCtx) poofCtx.close().catch(() => {});
  };
}
