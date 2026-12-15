import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { music } from "../js/audio.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 987.77];

// Five individually designed lantern identities
const LANTERN_DESIGNS = [
  {
    key: "rose",
    c1: "#FFF2F6",
    c2: "#F8C8DC",
    c3: "#E15B8F",
    glow: "rgba(248, 200, 220, 0.85)",
    motif: `<path d="M45 58 C45 58 37 52 37 46.5 C37 43.2 39.5 41 42.3 41 C43.8 41 44.6 41.8 45 43 C45.4 41.8 46.2 41 47.7 41 C50.5 41 53 43.2 53 46.5 C53 52 45 58 45 58 Z" fill="#FFF8F5" stroke="#F4D9A6" stroke-width="1"/>`,
    badgeIcon: ICONS.Heart,
  },
  {
    key: "champagne",
    c1: "#FFFDF5",
    c2: "#F4D9A6",
    c3: "#D69E4E",
    glow: "rgba(244, 217, 166, 0.88)",
    motif: `<circle cx="45" cy="49" r="6" fill="#F8C8DC" stroke="#FFF8F5" stroke-width="1"/><circle cx="45" cy="49" r="2.5" fill="#F4D9A6"/>`,
    badgeIcon: ICONS.Sparkles,
  },
  {
    key: "pastel",
    c1: "#FFF8FB",
    c2: "#FFB8D2",
    c3: "#E882A8",
    glow: "rgba(255, 184, 210, 0.88)",
    motif: `<path d="M45 48 C38 41, 31 45, 37 50 Z M45 48 C52 41, 59 45, 53 50 Z" fill="#FFF8F5" stroke="#F4D9A6" stroke-width="1"/><circle cx="45" cy="48" r="2.4" fill="#F4D9A6"/>`,
    badgeIcon: ICONS.Crown,
  },
  {
    key: "lavender",
    c1: "#F8F3FF",
    c2: "#DCC6F5",
    c3: "#8E63C7",
    glow: "rgba(220, 198, 245, 0.88)",
    motif: `<path d="M45 38 L47.2 45.5 L54.5 47.8 L47.2 50 L45 57.5 L42.8 50 L35.5 47.8 L42.8 45.5 Z" fill="#FFF8F5" stroke="#F4D9A6" stroke-width="0.9"/>`,
    badgeIcon: ICONS.Scale,
  },
  {
    key: "peach",
    c1: "#FFF8F2",
    c2: "#FFD8C2",
    c3: "#E8B4A0",
    glow: "rgba(255, 216, 194, 0.9)",
    motif: `<path d="M45 48 C39 40, 32 42, 34 48 C35 52, 40 53, 45 50 C50 53, 55 52, 56 48 C58 42, 51 40, 45 48 Z" fill="#FFF8F5" stroke="#F4D9A6" stroke-width="1"/>`,
    badgeIcon: ICONS.Star,
  },
];

const CORNER_FLORAL = `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="#F8C8DC" stroke="#E8B4A0" stroke-width="1.1"/><circle cx="12" cy="12" r="1.8" fill="#F4D9A6"/></svg>`;

/**
 * Chapter 3: Five Lanterns For You
 * - Starts with 0 of 5 lanterns lit & all messages hidden
 * - Touching any lantern lights it, bursts sparkles/hearts/butterflies, plays chime,
 *   and reveals the pearl-pink glassmorphism message card
 * - Locks forward navigation until all 5 lanterns are discovered
 */
export function renderFloatingLanterns(container, { onNext, setForwardLocked }) {
  const { lanterns } = CONFIG;
  const sceneLayer = document.getElementById("scene-layer");
  const isMobile = window.innerWidth < 768;

  // Lock forward navigation until all 5 lanterns are lit
  setForwardLocked?.(true);

  if (sceneLayer) {
    const butterflyCount = isMobile ? 2 : 4;
    const petalCount = isMobile ? 5 : 10;

    sceneLayer.innerHTML = `
      <div id="fl-garden-scene" class="fl-garden-scene">
        <div class="fl-blob fl-blob--1"></div>
        <div class="fl-blob fl-blob--2"></div>
        <svg class="lantern-bg-wire" viewBox="0 0 1200 90" preserveAspectRatio="none">
          <path d="M0,18 Q300,72 600,20 T1200,18" fill="none" stroke="rgba(244,217,166,0.28)" stroke-width="1.6" />
        </svg>
        <div id="fl-scene-particles" class="fl-scene-particles"></div>
      </div>
    `;

    const pHost = sceneLayer.querySelector("#fl-scene-particles");
    if (pHost && !prefersReducedMotion()) {
      for (let i = 0; i < butterflyCount; i++) {
        const bf = document.createElement("span");
        bf.className = "lg-butterfly";
        bf.innerHTML = `<svg viewBox="0 0 40 40" width="24" height="24"><path d="M20 20 C13 9, 4 12, 7 20 C8 25, 15 26, 20 22 C25 26, 32 25, 33 20 C36 12, 27 9, 20 20 Z" fill="#DCC6F5" stroke="#F4D9A6" stroke-width="1"/></svg>`;
        bf.style.left = `${12 + i * (76 / butterflyCount)}%`;
        bf.style.top = `${20 + (i % 2) * 32}%`;
        pHost.appendChild(bf);

        gsap.to(bf, {
          x: (i % 2 === 0 ? 1 : -1) * 42,
          y: -22,
          rotation: i % 2 === 0 ? 8 : -8,
          duration: 5 + i,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      for (let i = 0; i < petalCount; i++) {
        const pt = document.createElement("span");
        pt.className = "sc-bg-petal";
        pt.innerHTML = iconSvg(i % 2 === 0 ? ICONS.Heart : ICONS.Sparkles, 12);
        pt.style.left = `${Math.random() * 94 + 3}%`;
        pt.style.bottom = "-20px";
        pHost.appendChild(pt);

        gsap.fromTo(
          pt,
          { y: 0, opacity: 0, rotation: 0 },
          {
            y: -(window.innerHeight + 60),
            x: (Math.random() - 0.5) * 60,
            opacity: 0.45,
            rotation: 160,
            duration: 9 + Math.random() * 6,
            delay: Math.random() * 5,
            repeat: -1,
            ease: "none",
          }
        );
      }
    }
  }

  let activeIdx = null;
  const litSet = new Set();

  container.innerHTML = `
    <section class="chapter chapter--wide fl-section" aria-labelledby="lanterns-heading">
      <header class="chapter-header" data-reveal>
        <h1 id="lanterns-heading" class="fl-title">
          ${lanterns.title} <span class="sc-title-accent">${lanterns.titleAccent}</span>
        </h1>
        <p class="fl-subtitle">${lanterns.subtitle}</p>

        <!-- 5 Miniature Lantern Indicators + Live Counter -->
        <div class="fl-progress-pill glass-surface" aria-live="polite">
          <div class="fl-mini-lanterns" id="fl-mini-lanterns" aria-hidden="true">
            ${lanterns.reasons
              .map(
                (_, i) => `
              <span class="fl-mini-item" data-mini="${i}">
                <svg viewBox="0 0 20 26" width="14" height="18">
                  <path d="M5 4 Q2 13 6 20 L14 20 Q18 13 15 4 Z" fill="currentColor" stroke="#F4D9A6" stroke-width="1.2"/>
                  <line x1="10" y1="20" x2="10" y2="25" stroke="#F4D9A6" stroke-width="1.2"/>
                </svg>
              </span>`
              )
              .join("")}
          </div>
          <span id="fl-count-text" class="fl-count-text">0 of 5 lanterns lit</span>
        </div>
      </header>

      <!-- 5 Handcrafted Unlit Lanterns -->
      <div class="fl-lanterns-row" data-reveal>
        ${lanterns.reasons
          .map((r, i) => {
            const d = LANTERN_DESIGNS[i % LANTERN_DESIGNS.length];
            return `
          <button
            type="button"
            class="fl-lantern-btn fl-pos--${i}"
            data-lidx="${i}"
            aria-label="Light lantern: ${r.label}"
            aria-pressed="false"
          >
            <span class="fl-halo" style="background: radial-gradient(circle, ${d.glow}, transparent 70%);" aria-hidden="true"></span>
            <svg class="fl-lantern-svg" viewBox="0 0 90 126" aria-hidden="true">
              <defs>
                <linearGradient id="flUnlit${i}" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#6c528c" />
                  <stop offset="100%" stop-color="#3e285c" />
                </linearGradient>
                <radialGradient id="flLit${i}" cx="50%" cy="52%" r="58%">
                  <stop offset="0%" stop-color="${d.c1}" />
                  <stop offset="52%" stop-color="${d.c2}" />
                  <stop offset="100%" stop-color="${d.c3}" />
                </radialGradient>
              </defs>
              <line x1="45" y1="2" x2="45" y2="12" stroke="#F4D9A6" stroke-width="1.6" />
              <rect x="30" y="12" width="30" height="6" rx="3" fill="#F4D9A6" />
              <path
                class="fl-lantern-body"
                d="M 20,18 Q 6,54 24,90 L 66,90 Q 84,54 70,18 Z"
                fill="url(#flUnlit${i})"
                stroke="#F4D9A6"
                stroke-width="1.8"
              />
              <path d="M 33,18 Q 25,54 35,90" fill="none" stroke="rgba(255,248,245,0.28)" stroke-width="1.2" />
              <path d="M 57,18 Q 65,54 55,90" fill="none" stroke="rgba(255,248,245,0.28)" stroke-width="1.2" />
              ${d.motif}
              <rect x="28" y="90" width="34" height="6" rx="3" fill="#F4D9A6" />
              <line x1="45" y1="96" x2="45" y2="118" stroke="#F4D9A6" stroke-width="2" stroke-linecap="round" />
              <circle cx="45" cy="100" r="3" fill="#F8C8DC" />
            </svg>
            <span class="fl-label glass-surface">${r.label}</span>
            <span class="fl-touch-dot" aria-hidden="true"></span>
          </button>`;
          })
          .join("")}
      </div>

      <!-- Prompt before any lantern is lit / Completion message -->
      <p id="fl-status-prompt" class="fl-status-prompt font-script" data-reveal>
        ${lanterns.prompt}
      </p>

      <!-- Pearl-Pink Glassmorphism Message Card (hidden until first lantern is touched) -->
      <article id="fl-message-card" class="fl-pearl-card" hidden aria-live="polite">
        <span class="paper-corner paper-corner--tl" aria-hidden="true">${CORNER_FLORAL}</span>
        <span class="paper-corner paper-corner--tr" aria-hidden="true">${CORNER_FLORAL}</span>
        <span class="paper-corner paper-corner--bl" aria-hidden="true">${CORNER_FLORAL}</span>
        <span class="paper-corner paper-corner--br" aria-hidden="true">${CORNER_FLORAL}</span>

        <div class="fl-card-top">
          <span id="fl-card-badge" class="fl-card-badge"></span>
          <span id="fl-card-emblem" class="fl-card-emblem" aria-hidden="true"></span>
        </div>
        <h2 id="fl-card-title" class="fl-card-title"></h2>
        <p id="fl-card-text" class="fl-card-text"></p>
      </article>

      <!-- Locked / Unlocked Next Chapter Button -->
      <button
        id="fl-next-btn"
        type="button"
        class="fl-lock-btn is-locked"
        disabled
        aria-disabled="true"
        data-reveal
      >
        <span class="sc-btn-shimmer" aria-hidden="true"></span>
        <span id="fl-btn-icon" class="fl-btn-icon" aria-hidden="true">${iconSvg(ICONS.Lock, 17)}</span>
        <span id="fl-btn-label">${lanterns.lockedCta}</span>
      </button>
    </section>
  `;

  // Web Audio chime
  let chimeCtx = null;
  const playChime = (idx) => {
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

  const btns = container.querySelectorAll(".fl-lantern-btn");
  const minis = container.querySelectorAll(".fl-mini-item");
  const countText = container.querySelector("#fl-count-text");
  const statusPrompt = container.querySelector("#fl-status-prompt");
  const msgCard = container.querySelector("#fl-message-card");
  const cardBadge = container.querySelector("#fl-card-badge");
  const cardEmblem = container.querySelector("#fl-card-emblem");
  const cardTitle = container.querySelector("#fl-card-title");
  const cardText = container.querySelector("#fl-card-text");
  const nextBtn = container.querySelector("#fl-next-btn");
  const btnIcon = container.querySelector("#fl-btn-icon");
  const btnLabel = container.querySelector("#fl-btn-label");

  const floatTweens = [];
  if (!prefersReducedMotion()) {
    btns.forEach((btn, i) => {
      floatTweens.push(
        gsap.to(btn, {
          y: -8 - (i % 2) * 4,
          rotation: i % 2 === 0 ? 1.8 : -1.8,
          duration: 2.6 + i * 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        })
      );
    });
  }

  const unlockNextChapter = () => {
    setForwardLocked?.(false);
    statusPrompt.hidden = false;
    statusPrompt.textContent = lanterns.allLitMessage;

    confetti({
      particleCount: 95,
      spread: 85,
      origin: { y: 0.55 },
      colors: ["#F4D9A6", "#F8C8DC", "#DCC6F5", "#FFF8F5"],
    });

    nextBtn.disabled = false;
    nextBtn.setAttribute("aria-disabled", "false");
    nextBtn.classList.remove("is-locked");
    nextBtn.classList.add("is-unlocked");
    btnIcon.innerHTML = iconSvg(ICONS.LockOpen, 17);
    btnLabel.textContent = lanterns.cta;

    if (!prefersReducedMotion()) {
      gsap.fromTo(
        nextBtn,
        { scale: 0.94 },
        { scale: 1, duration: 0.5, ease: "back.out(1.7)" }
      );
    }
  };

  const revealLantern = (idx) => {
    const isFirstOverall = litSet.size === 0;
    const isNew = !litSet.has(idx);
    litSet.add(idx);
    activeIdx = idx;

    const r = lanterns.reasons[idx];
    const d = LANTERN_DESIGNS[idx % LANTERN_DESIGNS.length];

    btns.forEach((b, i) => {
      const isLit = litSet.has(i);
      const isActive = i === idx;
      b.classList.toggle("is-lit", isLit);
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
      const bodyPath = b.querySelector(".fl-lantern-body");
      if (bodyPath) {
        bodyPath.setAttribute("fill", isLit ? `url(#flLit${i})` : `url(#flUnlit${i})`);
      }
    });

    minis.forEach((m, i) => m.classList.toggle("is-lit", litSet.has(i)));
    countText.textContent = `${litSet.size} of ${lanterns.reasons.length} lanterns lit`;

    if (litSet.size < lanterns.reasons.length) {
      statusPrompt.hidden = true;
    }

    const updateCard = () => {
      cardBadge.innerHTML = `${iconSvg(d.badgeIcon, 14)}<span>${r.tag}</span>`;
      cardEmblem.innerHTML = iconSvg(idx === 4 ? ICONS.Sparkles : ICONS.Heart, 20);
      cardTitle.textContent = r.label;
      cardText.textContent = r.text;
    };

    if (isFirstOverall) {
      updateCard();
      msgCard.hidden = false;
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          msgCard,
          { opacity: 0, y: 14, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: "back.out(1.4)" }
        );
      }
    } else if (!prefersReducedMotion()) {
      gsap.to(msgCard, {
        opacity: 0,
        y: 6,
        duration: 0.16,
        onComplete: () => {
          updateCard();
          gsap.to(msgCard, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" });
        },
      });
    } else {
      updateCard();
    }

    if (isNew && litSet.size === lanterns.reasons.length) {
      unlockNextChapter();
    }
  };

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.lidx);
      haptic(14);
      playChime(idx);

      if (!prefersReducedMotion()) {
        const rect = btn.getBoundingClientRect();
        confetti({
          particleCount: 20,
          spread: 50,
          startVelocity: 20,
          origin: {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          },
          colors: ["#F4D9A6", "#F8C8DC", "#DCC6F5", "#FFF8F5"],
        });
      }

      if (idx !== activeIdx || !litSet.has(idx)) {
        revealLantern(idx);
      }
    });
  });

  nextBtn.addEventListener("click", () => {
    if (litSet.size < lanterns.reasons.length) return;
    haptic(16);
    onNext();
  });

  return () => {
    setForwardLocked?.(false);
    floatTweens.forEach((t) => t.kill());
    if (chimeCtx) chimeCtx.close().catch(() => {});
  };
}
