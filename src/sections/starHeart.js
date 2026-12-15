import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { music } from "../js/audio.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const HEART_STARS = [
  { x: 160, y: 88 },
  { x: 112, y: 42 },
  { x: 52, y: 66 },
  { x: 42, y: 132 },
  { x: 96, y: 200 },
  { x: 160, y: 256 },
  { x: 224, y: 200 },
  { x: 278, y: 132 },
  { x: 268, y: 66 },
  { x: 208, y: 42 },
];

const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51, 1567.98];

/**
 * Chapter 1: The Star Heart
 * - Full-viewport night sky rendered in #scene-layer (no seams)
 * - 10 ordered stars with ring ripple, chime, haptic & stroke-dashoffset line draw
 * - Silent fallback: 10s gentle pulse on next star -> 15s slow auto-draw
 * - Completion: heartbeat + shockwave -> heart scales down smoothly -> visible letter-by-letter
 *   "Happy Birthday Khushi" -> Quote -> Countdown strip -> Cake CTA (fits 100dvh, no scroll)
 */
export function renderStarHeart(container, { onNext }) {
  const { starHeart } = CONFIG;
  const sceneLayer = document.getElementById("scene-layer");

  const closedPoints = [...HEART_STARS, HEART_STARS[0]].map((p) => `${p.x},${p.y}`).join(" ");
  const heartPathD =
    `M ${HEART_STARS[0].x},${HEART_STARS[0].y} ` +
    HEART_STARS.slice(1).map((p) => `L ${p.x},${p.y}`).join(" ") +
    " Z";

  const topLetters = Array.from(starHeart.titleTop)
    .map((ch) =>
      ch === " "
        ? `<span class="sh-char sh-char--space">&nbsp;</span>`
        : `<span class="sh-char sh-char--top">${ch}</span>`
    )
    .join("");

  const nameLetters = Array.from(starHeart.titleName)
    .map((ch) => `<span class="sh-char sh-char--name">${ch}</span>`)
    .join("");

  // Full-viewport night sky in #scene-layer
  if (sceneLayer) {
    sceneLayer.innerHTML = `
      <div class="night-scene">
        <div class="nebula-blob nebula-blob--1"></div>
        <div class="nebula-blob nebula-blob--2"></div>

        <svg class="crescent-moon" viewBox="0 0 80 80">
          <defs>
            <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="rgba(255, 241, 224, 0.35)" />
              <stop offset="100%" stop-color="transparent" />
            </radialGradient>
          </defs>
          <circle cx="40" cy="40" r="38" fill="url(#moonHalo)" />
          <path d="M46,16 A22,22 0 1,0 64,52 A17,17 0 1,1 46,16 Z" fill="#fff6e3" />
        </svg>

        <div id="star-parallax-1" class="star-layer"></div>
        <div id="star-parallax-2" class="star-layer"></div>
        <div id="star-parallax-3" class="star-layer"></div>

        <div id="sh-shooting-star" class="shooting-star"></div>

        <svg class="garden-silhouette" viewBox="0 0 1440 180" preserveAspectRatio="none">
          <path d="M0,130 C220,90 420,140 680,108 C940,76 1180,135 1440,104 L1440,180 L0,180 Z" fill="rgba(11, 7, 22, 0.58)" />
          <path d="M0,152 Q120,120 220,148 T440,142 T660,150 T900,136 T1160,148 T1440,138 L1440,180 L0,180 Z" fill="rgba(8, 4, 16, 0.88)" />
        </svg>
      </div>
    `;
  }

  container.innerHTML = `
    <section class="chapter star-heart-chapter" aria-labelledby="sh-badge">
      <span id="sh-badge" class="pill-tag" data-reveal>
        ${iconSvg(ICONS.Sparkles, 14)}
        <span>${starHeart.badge}</span>
      </span>

      <div id="sh-hero-wrap" class="sh-hero-wrap" data-no-stage-swipe data-reveal>
        <div id="sh-shockwave" class="sh-shockwave" aria-hidden="true"></div>

        <svg id="const-svg" class="sh-constellation-svg" viewBox="0 0 320 290" role="img" aria-label="Interactive heart constellation">
          <defs>
            <linearGradient id="shLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ffd27a" />
              <stop offset="100%" stop-color="#ff8fab" />
            </linearGradient>
            <radialGradient id="shFillGrad" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stop-color="rgba(255, 143, 171, 0.38)" />
              <stop offset="65%" stop-color="rgba(255, 210, 122, 0.16)" />
              <stop offset="100%" stop-color="rgba(255, 143, 171, 0.04)" />
            </radialGradient>
          </defs>

          <polyline class="sh-guide-line" points="${closedPoints}" />
          <path id="sh-heart-fill" class="sh-heart-fill" d="${heartPathD}" fill="url(#shFillGrad)" />
          <g id="sh-segments"></g>

          ${HEART_STARS.map(
            (s, i) => `
            <g class="sh-star-node ${i === 0 ? "is-next" : ""}" data-star="${i}" tabindex="0" role="button" aria-label="Connect star ${i + 1}">
              <circle cx="${s.x}" cy="${s.y}" r="24" fill="transparent" />
              <circle class="sh-star-ripple" cx="${s.x}" cy="${s.y}" r="8" />
              <circle class="sh-star-dot" cx="${s.x}" cy="${s.y}" r="5.5" />
            </g>`
          ).join("")}
        </svg>
      </div>

      <p id="sh-hint" class="sh-handwritten-hint font-script" data-reveal>
        ${starHeart.hint}
      </p>

      <button id="sh-connect-btn" type="button" class="btn-secondary sh-connect-btn" data-reveal>
        ${iconSvg(ICONS.Wand2, 17)}
        <span>${starHeart.connectBtn}</span>
      </button>

      <div id="sh-reveal-stack" class="sh-reveal-stack" hidden>
        <h1 class="sh-title-top" id="sh-title-top">${topLetters}</h1>
        <div class="sh-title-name" id="sh-title-name">
          <span>${nameLetters}</span>
          <span class="sh-title-heart" aria-hidden="true">${iconSvg(ICONS.Heart, 24)}</span>
        </div>

        <p id="sh-quote" class="sh-quote">“${starHeart.quote}”</p>

        <div id="sh-countdown" class="glass-surface sh-countdown-strip" aria-live="off"></div>

        <button id="sh-cta" type="button" class="btn-primary btn-primary--pulse sh-cta-btn">
          ${iconSvg(ICONS.Flame, 19)}
          <span>${starHeart.cta}</span>
        </button>
      </div>
    </section>
  `;

  // Populate 3 parallax star layers inside #scene-layer
  const isMobile = window.innerWidth < 768;
  const layerCounts = isMobile ? [10, 8, 5] : [18, 12, 8];
  const layers = [
    document.getElementById("star-parallax-1"),
    document.getElementById("star-parallax-2"),
    document.getElementById("star-parallax-3"),
  ].filter(Boolean);

  if (!prefersReducedMotion()) {
    layers.forEach((layerEl, lIdx) => {
      for (let i = 0; i < layerCounts[lIdx]; i++) {
        const dot = document.createElement("span");
        dot.className = "ns-star";
        const size = 1.2 + lIdx * 0.9;
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${Math.random() * 98}%`;
        dot.style.top = `${Math.random() * 76}%`;
        layerEl.appendChild(dot);

        gsap.fromTo(
          dot,
          { opacity: 0.2 },
          {
            opacity: 0.95,
            duration: 1.5 + Math.random() * 2 + lIdx * 0.6,
            delay: Math.random() * 2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }
        );
      }
    });
  }

  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    layers.forEach((l, i) => {
      gsap.to(l, { x: nx * (i + 1) * 10, y: ny * (i + 1) * 8, duration: 0.6, ease: "power2.out" });
    });
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  // Soft Web Audio chime per star
  let chimeCtx = null;
  const playStarChime = (idx) => {
    if (music.isMuted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!chimeCtx) chimeCtx = new Ctx();
      if (chimeCtx.state === "suspended") chimeCtx.resume();
      const now = chimeCtx.currentTime;
      const osc = chimeCtx.createOscillator();
      const gain = chimeCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(CHIME_NOTES[idx % CHIME_NOTES.length], now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(chimeCtx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    } catch {
      // Ignore audio errors
    }
  };

  const heroWrap = container.querySelector("#sh-hero-wrap");
  const svg = container.querySelector("#const-svg");
  const segmentsGroup = container.querySelector("#sh-segments");
  const starNodes = container.querySelectorAll(".sh-star-node");
  const heartFill = container.querySelector("#sh-heart-fill");
  const shockwave = container.querySelector("#sh-shockwave");
  const hintEl = container.querySelector("#sh-hint");
  const connectBtn = container.querySelector("#sh-connect-btn");
  const revealStack = container.querySelector("#sh-reveal-stack");
  const shootingStar = document.getElementById("sh-shooting-star");

  let nextExpected = 0;
  let dragging = false;
  let finished = false;
  let nudgeTimer = null;
  let autoTimer = null;
  let autoInterval = null;

  const scheduleIdleFallbacks = () => {
    clearTimeout(nudgeTimer);
    clearTimeout(autoTimer);
    if (finished) return;

    // 10s: gently pulse the next star harder
    nudgeTimer = setTimeout(() => {
      if (finished) return;
      starNodes[nextExpected]?.classList.add("is-urgent");
    }, 10000);

    // 15s: slowly auto-draw remaining stars
    autoTimer = setTimeout(() => {
      if (finished) return;
      autoInterval = setInterval(() => {
        if (finished) {
          clearInterval(autoInterval);
          return;
        }
        connectNextStar(nextExpected);
      }, 220);
    }, 15000);
  };

  const drawSegment = (from, to) => {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", from.x);
    line.setAttribute("y1", from.y);
    line.setAttribute("x2", to.x);
    line.setAttribute("y2", to.y);
    line.setAttribute("class", "sh-glow-segment");
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    line.style.strokeDasharray = String(len);
    line.style.strokeDashoffset = prefersReducedMotion() ? "0" : String(len);
    segmentsGroup.appendChild(line);

    if (!prefersReducedMotion()) {
      gsap.to(line, { strokeDashoffset: 0, duration: 0.27, ease: "power2.out" });

      // Comet spark travelling along the drawn line
      const comet = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      comet.setAttribute("r", "4");
      comet.setAttribute("cx", from.x);
      comet.setAttribute("cy", from.y);
      comet.setAttribute("fill", "#fff8e7");
      comet.setAttribute("style", "filter: drop-shadow(0 0 8px #ffd27a); pointer-events:none;");
      segmentsGroup.appendChild(comet);

      gsap.to(comet, {
        attr: { cx: to.x, cy: to.y },
        opacity: 0,
        duration: 0.28,
        ease: "power2.out",
        onComplete: () => comet.remove(),
      });
    }
  };

  const completeHeart = () => {
    if (finished) return;
    finished = true;
    clearTimeout(nudgeTimer);
    clearTimeout(autoTimer);
    clearInterval(autoInterval);
    haptic([18, 30, 18]);

    drawSegment(HEART_STARS[HEART_STARS.length - 1], HEART_STARS[0]);
    starNodes.forEach((n) => {
      n.classList.remove("is-next", "is-urgent");
      n.classList.add("is-connected");
    });

    hintEl.hidden = true;
    if (connectBtn) {
      gsap.to(connectBtn, {
        opacity: 0,
        duration: 0.25,
        onComplete: () => { connectBtn.hidden = true; },
      });
    }
    revealStack.hidden = false;

    if (!prefersReducedMotion()) {
      // a. Heartbeat glow + shockwave + shooting star
      gsap.to(heartFill, { opacity: 1, duration: 0.55, ease: "power2.out" });
      gsap.fromTo(
        shockwave,
        { scale: 0.4, opacity: 0.85 },
        { scale: 2.1, opacity: 0, duration: 0.85, ease: "power2.out" }
      );

      // b. Smoothly scale down & settle heart (~30dvh) to fit everything in one screen
      heroWrap.classList.add("is-compact");
      gsap.to(svg, {
        scale: 1.04,
        duration: 0.72,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      if (shootingStar) {
        gsap.fromTo(
          shootingStar,
          { x: 0, y: 0, opacity: 0 },
          {
            x: window.innerWidth + 240,
            y: 160,
            opacity: 1,
            duration: 1.4,
            ease: "power2.out",
            onComplete: () => gsap.set(shootingStar, { opacity: 0 }),
          }
        );
      }

      // c. Letter-by-letter title with blur-in
      gsap.fromTo(
        revealStack.querySelectorAll(".sh-char"),
        { opacity: 0, y: 10, scale: 0.85, filter: "blur(6px)" },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          stagger: 0.035,
          duration: 0.45,
          delay: 0.25,
          ease: "back.out(1.5)",
          clearProps: "filter",
        }
      );

      // d. Quote -> Countdown -> CTA staggered 0.25s apart
      gsap.fromTo(
        [
          container.querySelector("#sh-quote"),
          container.querySelector("#sh-countdown"),
          container.querySelector("#sh-cta"),
        ],
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.25,
          duration: 0.5,
          delay: 0.75,
          ease: "power2.out",
        }
      );
    } else {
      heroWrap.classList.add("is-compact");
      heartFill.style.opacity = "1";
    }

    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.35 },
      colors: ["#ffd27a", "#ff8fab", "#fff1e0"],
    });
  };

  const connectNextStar = (idx) => {
    if (finished || idx !== nextExpected) return;

    const node = starNodes[idx];
    node.classList.remove("is-next", "is-urgent");
    node.classList.add("is-connected");
    haptic(10);
    playStarChime(idx);

    const ripple = node.querySelector(".sh-star-ripple");
    if (ripple && !prefersReducedMotion()) {
      gsap.fromTo(
        ripple,
        { scale: 1, opacity: 0.9 },
        { scale: 2.6, opacity: 0, duration: 0.55, ease: "power2.out" }
      );
    }

    if (idx > 0) {
      drawSegment(HEART_STARS[idx - 1], HEART_STARS[idx]);
    }

    nextExpected += 1;
    if (nextExpected < HEART_STARS.length) {
      starNodes[nextExpected].classList.add("is-next");
      scheduleIdleFallbacks();

  connectBtn?.addEventListener("click", () => {
    if (finished) return;
    connectBtn.disabled = true;
    connectBtn.style.opacity = "0.6";
    clearTimeout(nudgeTimer);
    clearTimeout(autoTimer);
    clearInterval(autoInterval);

    if (prefersReducedMotion()) {
      while (nextExpected < HEART_STARS.length) connectNextStar(nextExpected);
      return;
    }

    connectNextStar(nextExpected);
    autoInterval = setInterval(() => {
      if (finished) {
        clearInterval(autoInterval);
        return;
      }
      connectNextStar(nextExpected);
    }, 280);
  });
    } else {
      completeHeart();
    }
  };

  scheduleIdleFallbacks();

  connectBtn?.addEventListener("click", () => {
    if (finished) return;
    connectBtn.disabled = true;
    connectBtn.style.opacity = "0.6";
    clearTimeout(nudgeTimer);
    clearTimeout(autoTimer);
    clearInterval(autoInterval);

    if (prefersReducedMotion()) {
      while (nextExpected < HEART_STARS.length) connectNextStar(nextExpected);
      return;
    }

    connectNextStar(nextExpected);
    autoInterval = setInterval(() => {
      if (finished) {
        clearInterval(autoInterval);
        return;
      }
      connectNextStar(nextExpected);
    }, 280);
  });

  starNodes.forEach((node) => {
    const idx = Number(node.dataset.star);
    node.addEventListener("pointerdown", () => {
      dragging = true;
      connectNextStar(idx);
    });
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        connectNextStar(idx);
      }
    });
  });

  svg.addEventListener("pointermove", (e) => {
    if (!dragging || finished) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 320;
    const py = ((e.clientY - rect.top) / rect.height) * 290;
    const target = HEART_STARS[nextExpected];
    if (target && Math.hypot(px - target.x, py - target.y) < 30) {
      connectNextStar(nextExpected);
    }
  });
  window.addEventListener("pointerup", () => { dragging = false; });

  // Single Glass Countdown Strip
  const cdEl = container.querySelector("#sh-countdown");
  const updateCd = () => {
    const now = new Date();
    const isToday =
      now.getMonth() + 1 === CONFIG.birthdayMonth &&
      now.getDate() === CONFIG.birthdayDay;

    if (isToday) {
      cdEl.innerHTML = `<span class="sh-cd-today text-gradient">${starHeart.countdownLabels.todayTitle}</span>`;
      return;
    }

    let yr = now.getFullYear();
    const candidate = new Date(yr, CONFIG.birthdayMonth - 1, CONFIG.birthdayDay, 0, 0, 0);
    if (now > candidate) yr += 1;
    const target = new Date(yr, CONFIG.birthdayMonth - 1, CONFIG.birthdayDay, 0, 0, 0);
    const diff = Math.max(0, target.getTime() - now.getTime());

    const vals = [
      { v: Math.floor(diff / 86400000), l: starHeart.countdownLabels.days },
      { v: Math.floor((diff / 3600000) % 24), l: starHeart.countdownLabels.hours },
      { v: Math.floor((diff / 60000) % 60), l: starHeart.countdownLabels.mins },
      { v: Math.floor((diff / 1000) % 60), l: starHeart.countdownLabels.secs },
    ];
    cdEl.innerHTML = vals
      .map(
        (u, idx) => `
        <div class="sh-cd-cell">
          <span class="sh-cd-num">${String(u.v).padStart(2, "0")}</span>
          <span class="sh-cd-lbl">${u.l}</span>
        </div>${idx < 3 ? `<span class="sh-cd-sep" aria-hidden="true">:</span>` : ""}`
      )
      .join("");
  };
  updateCd();
  const cdTimer = setInterval(updateCd, 1000);

  container.querySelector("#sh-cta").addEventListener("click", onNext);

  return () => {
    clearTimeout(nudgeTimer);
    clearTimeout(autoTimer);
    clearInterval(autoInterval);
    clearInterval(cdTimer);
    window.removeEventListener("pointermove", onPointerMove);
    if (chimeCtx) chimeCtx.close().catch(() => {});
  };
}
