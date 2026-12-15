import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { music } from "../js/audio.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const FW_COLORS = ["#ff4d94", "#e04bd8", "#a66cff", "#ffd27a", "#ffffff"];
const FW_TYPES = ["peony", "ring", "heart", "willow", "starburst", "crackle"];

/**
 * Chapter 7: "CELEBRATE NOW" Finale
 * - #scene-layer: Milky Way, aurora ribbons, moonlit clouds, glowing moon, 3 star layers,
 *   tiny rising lanterns, hill/tree silhouettes with warm lit windows & calm lake reflection.
 * - Full-screen fireworks canvas (z-index: 3, behind text layer) with 6 burst types.
 * - Two-line title: "Happy Birthday" / "Khushi" revealed word-by-word with blur-to-sharp & shimmer.
 */
export function renderCelebrateFinale(container, { onReset }) {
  const { finale } = CONFIG;
  const sceneLayer = document.getElementById("scene-layer");
  const isMobile = window.innerWidth < 768;

  if (sceneLayer) {
    const lanternCount = isMobile ? 5 : 10;
    const tinyLanterns = Array.from({ length: lanternCount })
      .map(
        (_, i) =>
          `<span class="finale-tiny-lantern" style="left:${8 + i * (84 / lanternCount)}%; bottom:${16 + (i % 3) * 12}%; animation-delay:${i * 0.7}s"></span>`
      )
      .join("");

    sceneLayer.innerHTML = `
      <div class="finale-sky-scene">
        <div class="milky-way-band"></div>
        <div class="aurora-ribbon aurora-ribbon--rose"></div>
        <div class="aurora-ribbon aurora-ribbon--violet"></div>

        <!-- Large Glowing Moon -->
        <svg class="finale-moon" viewBox="0 0 120 120">
          <defs>
            <radialGradient id="finMoonHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="rgba(255, 246, 224, 0.55)" />
              <stop offset="55%" stop-color="rgba(255, 210, 122, 0.16)" />
              <stop offset="100%" stop-color="transparent" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#finMoonHalo)" />
          <circle cx="60" cy="60" r="24" fill="#fff7e6" />
        </svg>

        <div class="moon-cloud moon-cloud--1"></div>
        <div class="moon-cloud moon-cloud--2"></div>

        <div id="fin-stars-1" class="star-layer"></div>
        <div id="fin-stars-2" class="star-layer"></div>
        <div id="fin-stars-3" class="star-layer"></div>

        ${tinyLanterns}

        <!-- Hills, Trees & Lit Windows + Calm Lake Reflection -->
        <svg class="finale-horizon-svg" viewBox="0 0 1440 240" preserveAspectRatio="none">
          <path d="M0,120 C240,70 460,130 720,96 C980,62 1220,122 1440,92 L1440,175 L0,175 Z" fill="#130a2b" />
          <path d="M0,148 Q160,114 320,146 T640,142 T960,138 T1280,146 L1440,140 L1440,175 L0,175 Z" fill="#090516" />
          <!-- Tiny glowing cottage windows -->
          <rect x="260" y="138" width="4" height="5" fill="#ffd27a" opacity="0.85" />
          <rect x="268" y="138" width="4" height="5" fill="#ffd27a" opacity="0.7" />
          <rect x="1110" y="134" width="4" height="5" fill="#ffd27a" opacity="0.85" />
          <rect x="1118" y="134" width="4" height="5" fill="#ffd27a" opacity="0.65" />
          <!-- Calm Lake -->
          <rect x="0" y="175" width="1440" height="65" fill="rgba(10, 6, 26, 0.85)" />
          <ellipse cx="1180" cy="202" rx="90" ry="12" fill="rgba(255, 241, 224, 0.14)" />
          <ellipse cx="720" cy="208" rx="340" ry="18" fill="rgba(255, 77, 148, 0.1)" />
        </svg>
      </div>
      <canvas id="fireworks-canvas" class="finale-canvas"></canvas>
    `;
  }

  const topWords = finale.skyTitleTop
    .split(" ")
    .map((w) => `<span class="sky-word sky-word--gold">${w}</span>`)
    .join(" ");

  container.innerHTML = `
    <section class="chapter finale-chapter" aria-labelledby="finale-arrival-title">
      <!-- Stage 1: Arrival -->
      <div id="finale-stage-1" class="finale-arrival">
        <div class="arrival-heart-orb" aria-hidden="true">
          <span class="arrival-ring"></span>
          <span class="arrival-ring arrival-ring--2"></span>
          <div class="arrival-heart-core">
            ${iconSvg(ICONS.Heart, 42)}
          </div>
        </div>

        <h1 id="finale-arrival-title" class="chapter-title arrival-title">
          ${finale.arrivalTitle}
        </h1>

        <button id="btn-celebrate-now" type="button" class="btn-primary btn-primary--pulse btn-celebrate-xl">
          ${iconSvg(ICONS.Sparkles, 20)}
          <span>${finale.celebrateBtn}</span>
        </button>
      </div>

      <!-- Countdown Overlay (3, 2, 1) -->
      <div id="finale-countdown" class="finale-countdown" hidden aria-live="assertive">
        <span id="countdown-num" class="countdown-num">3</span>
      </div>

      <!-- Stage 2: Two-Line Sky Title & Controls -->
      <div id="finale-stage-2" class="finale-sky-overlay" hidden>
        <div class="sky-vignette-wrap">
          <h1 id="sky-hero-top" class="sky-hero-top">${topWords}</h1>
          <div id="sky-hero-name" class="sky-hero-name">
            <span class="sky-word sky-word--rose">${finale.skyTitleName}</span>
            <span class="sky-hero-heart" aria-hidden="true">${iconSvg(ICONS.Heart, 34)}</span>
          </div>
          <p class="sky-handwritten font-script">${finale.handwrittenLine}</p>
        </div>

        <div id="finale-end-actions" class="finale-end-actions" hidden>
          <button id="btn-replay-fw" type="button" class="btn-secondary">
            ${iconSvg(ICONS.Sparkles, 17)}
            <span>${finale.replayFireworksBtn}</span>
          </button>
          <button id="btn-relive" type="button" class="btn-ghost finale-ghost-btn">
            ${iconSvg(ICONS.RotateCcw, 16)}
            <span>${finale.reliveBtn}</span>
          </button>
        </div>
      </div>
    </section>
  `;

  // Twinkling star layers in finale sky
  const starLayers = [
    document.getElementById("fin-stars-1"),
    document.getElementById("fin-stars-2"),
    document.getElementById("fin-stars-3"),
  ].filter(Boolean);

  if (!prefersReducedMotion()) {
    const counts = isMobile ? [10, 7, 4] : [18, 12, 8];
    starLayers.forEach((layerEl, lIdx) => {
      for (let i = 0; i < counts[lIdx]; i++) {
        const dot = document.createElement("span");
        dot.className = "ns-star";
        const size = 1.2 + lIdx * 0.85;
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${Math.random() * 98}%`;
        dot.style.top = `${Math.random() * 64}%`;
        layerEl.appendChild(dot);

        gsap.fromTo(
          dot,
          { opacity: 0.2 },
          { opacity: 0.95, duration: 1.4 + Math.random() * 2, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );
      }
    });
  }

  const stage1 = container.querySelector("#finale-stage-1");
  const cdWrap = container.querySelector("#finale-countdown");
  const cdNum = container.querySelector("#countdown-num");
  const stage2 = container.querySelector("#finale-stage-2");
  const endActions = container.querySelector("#finale-end-actions");
  const celebrateBtn = container.querySelector("#btn-celebrate-now");
  const replayFwBtn = container.querySelector("#btn-replay-fw");
  const reliveBtn = container.querySelector("#btn-relive");

  const canvas = document.getElementById("fireworks-canvas");
  const ctx = canvas.getContext("2d");

  const maxParticles = isMobile ? 250 : 600;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  let sfxCtx = null;
  const playPop = () => {
    if (music.isMuted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!sfxCtx) sfxCtx = new Ctx();
      if (sfxCtx.state === "suspended") sfxCtx.resume();
      const now = sfxCtx.currentTime;
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(175 + Math.random() * 95, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch {
      // Ignore audio errors
    }
  };

  let rockets = [];
  let sparks = [];
  let rafId = null;
  let showTimers = [];
  let running = false;

  const clearTimers = () => {
    showTimers.forEach((id) => clearTimeout(id));
    showTimers = [];
  };

  const explode = (x, y, type, color) => {
    if (sparks.length >= maxParticles) return;
    playPop();

    const baseCount = isMobile ? 30 : 52;
    const addSpark = (vx, vy, opts = {}) => {
      if (sparks.length >= maxParticles) return;
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx,
        vy,
        alpha: 1,
        decay: opts.decay ?? (0.011 + Math.random() * 0.009),
        gravity: opts.gravity ?? 0.042,
        drag: opts.drag ?? 0.983,
        color: opts.color ?? color,
        size: opts.size ?? (2.3 + Math.random() * 1.8),
        crackle: Boolean(opts.crackle),
      });
    };

    if (type === "ring") {
      for (let i = 0; i < baseCount; i++) {
        const a = (Math.PI * 2 * i) / baseCount;
        addSpark(Math.cos(a) * 4.8, Math.sin(a) * 4.8, { decay: 0.013 });
      }
    } else if (type === "heart") {
      for (let i = 0; i < baseCount; i++) {
        const t = (Math.PI * 2 * i) / baseCount;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        addSpark(hx * 0.27, hy * 0.27, { color: "#ff4d94", gravity: 0.024, decay: 0.011 });
      }
    } else if (type === "willow") {
      for (let i = 0; i < baseCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.8 + Math.random() * 4.4;
        addSpark(Math.cos(a) * spd, Math.sin(a) * spd, {
          color: "#ffd27a",
          gravity: 0.075,
          drag: 0.968,
          decay: 0.008,
          size: 2.5,
        });
      }
    } else if (type === "starburst") {
      const arms = 5;
      for (let i = 0; i < baseCount; i++) {
        const arm = i % arms;
        const a = (Math.PI * 2 * arm) / arms + (Math.random() - 0.5) * 0.14;
        const spd = 2 + Math.random() * 5.2;
        addSpark(Math.cos(a) * spd, Math.sin(a) * spd, { decay: 0.013 });
      }
    } else if (type === "crackle") {
      for (let i = 0; i < baseCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 4.8;
        addSpark(Math.cos(a) * spd, Math.sin(a) * spd, { crackle: true, decay: 0.015 });
      }
    } else {
      for (let i = 0; i < baseCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.8 + Math.random() * 5;
        addSpark(Math.cos(a) * spd, Math.sin(a) * spd);
      }
    }
  };

  const launchRocket = (forcedType = null) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = w * (0.1 + Math.random() * 0.8);
    const targetY = h * (0.12 + Math.random() * 0.36);
    const color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    const type = forcedType || FW_TYPES[Math.floor(Math.random() * FW_TYPES.length)];

    rockets.push({
      x,
      y: h + 10,
      px: x,
      py: h + 10,
      vx: (Math.random() - 0.5) * 1.8,
      vy: -(9.6 + Math.random() * 3.6),
      targetY,
      color,
      type,
    });
  };

  const tickCanvas = () => {
    if (!running) return;
    if (!document.hidden) {
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.11;

        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(r.px, r.py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          explode(r.x, r.y, r.type, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.crackle && Math.random() > 0.5 ? 0.35 : 1;
        ctx.globalAlpha = s.alpha * flicker;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(tickCanvas);
  };

  const spawnBalloonsAndHearts = () => {
    if (prefersReducedMotion()) return;
    const count = isMobile ? 12 : 20;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "finale-balloon-heart";
      el.innerHTML = iconSvg(ICONS.Heart, 18 + (i % 3) * 5);
      el.style.left = `${5 + Math.random() * 90}%`;
      el.style.bottom = "-40px";
      el.style.color = FW_COLORS[i % 3];
      document.body.appendChild(el);

      gsap.to(el, {
        y: -(window.innerHeight + 120),
        x: (Math.random() - 0.5) * 80,
        opacity: 0,
        duration: 4 + Math.random() * 2.5,
        delay: Math.random() * 1.4,
        ease: "power1.out",
        onComplete: () => el.remove(),
      });
    }
  };

  const runFireworksWaves = () => {
    clearTimers();
    if (prefersReducedMotion()) return;

    running = true;
    if (!rafId) rafId = requestAnimationFrame(tickCanvas);

    confetti({
      particleCount: 95,
      angle: 60,
      spread: 65,
      origin: { x: 0, y: 0.92 },
      colors: ["#ffd27a", "#ff4d94", "#ffffff"],
    });
    confetti({
      particleCount: 95,
      angle: 120,
      spread: 65,
      origin: { x: 1, y: 0.92 },
      colors: ["#ffd27a", "#e04bd8", "#ffffff"],
    });

    spawnBalloonsAndHearts();

    // Wave 1 (0–10s)
    for (let t = 0; t < 10000; t += 680) {
      showTimers.push(setTimeout(() => launchRocket(), t));
    }

    // Wave 2 (10–21s)
    for (let t = 10200; t < 21000; t += 500) {
      showTimers.push(
        setTimeout(() => {
          launchRocket();
          if (Math.random() > 0.4) launchRocket("heart");
        }, t)
      );
    }

    // Grand Finale Volley (21.5s): 10 simultaneous bursts
    showTimers.push(
      setTimeout(() => {
        for (let k = 0; k < 10; k++) {
          setTimeout(() => launchRocket(k % 2 === 0 ? "willow" : "heart"), k * 85);
        }
        confetti({
          particleCount: 140,
          spread: 100,
          origin: { y: 0.65 },
          colors: ["#ffd27a", "#ff4d94", "#a66cff", "#ffffff"],
        });
        spawnBalloonsAndHearts();
      }, 21500)
    );

    // Gentle ongoing celebration (25–45s)
    for (let t = 25000; t < 45000; t += 1500) {
      showTimers.push(setTimeout(() => launchRocket(), t));
    }
  };

  const revealSkyTitle = () => {
    stage2.hidden = false;
    const words = stage2.querySelectorAll(".sky-word");
    const hand = stage2.querySelector(".sky-handwritten");

    if (prefersReducedMotion()) {
      endActions.hidden = false;
      return;
    }

    gsap.fromTo(
      words,
      { opacity: 0, y: 18, filter: "blur(8px)" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        stagger: 0.22,
        duration: 0.65,
        ease: "power2.out",
        clearProps: "filter",
      }
    );

    gsap.fromTo(
      hand,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.6, delay: 0.85, ease: "power2.out" }
    );

    showTimers.push(
      setTimeout(() => {
        endActions.hidden = false;
        gsap.fromTo(
          endActions,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
        );
      }, 8000)
    );
  };

  const startCountdownAndShow = () => {
    stage1.hidden = true;

    if (prefersReducedMotion()) {
      revealSkyTitle();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 }, colors: FW_COLORS });
      return;
    }

    cdWrap.hidden = false;
    ["3", "2", "1"].forEach((n, idx) => {
      showTimers.push(
        setTimeout(() => {
          cdNum.textContent = n;
          haptic(30);
          gsap.fromTo(
            cdNum,
            { scale: 0.5, opacity: 0 },
            { scale: 1.1, opacity: 1, duration: 0.35, ease: "back.out(1.8)" }
          );
        }, idx * 850)
      );
    });

    showTimers.push(
      setTimeout(() => {
        cdWrap.hidden = true;
        revealSkyTitle();
        runFireworksWaves();
      }, 2600)
    );
  };

  celebrateBtn.addEventListener("click", startCountdownAndShow);
  replayFwBtn.addEventListener("click", () => {
    haptic(20);
    runFireworksWaves();
  });
  reliveBtn.addEventListener("click", onReset);

  return () => {
    running = false;
    clearTimers();
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    if (sfxCtx) sfxCtx.close().catch(() => {});
  };
}
