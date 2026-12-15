import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { music } from "../js/audio.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const CHIME_FREQS = [587.33, 659.25, 783.99, 880.0, 1046.5];

// Individual luxury card themes & custom SVG emblems
const CARD_THEMES = [
  {
    key: "rose",
    name: "Rose Pink",
    emblem: `<svg viewBox="0 0 64 64" class="sc-emblem-svg" aria-hidden="true">
      <defs><linearGradient id="scG0" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0f6"/><stop offset="100%" stop-color="#ff6b9d"/></linearGradient></defs>
      <path d="M32 52S11 38 11 23.5C11 16.2 16.8 11 23.5 11c3.8 0 7.2 1.9 8.5 4.9 1.3-3 4.7-4.9 8.5-4.9C47.2 11 53 16.2 53 23.5 53 38 32 52 32 52z" fill="url(#scG0)" stroke="#ffd27a" stroke-width="1.6"/>
    </svg>`,
  },
  {
    key: "lavender",
    name: "Lavender",
    emblem: `<svg viewBox="0 0 64 64" class="sc-emblem-svg" aria-hidden="true">
      <defs><linearGradient id="scG1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5efff"/><stop offset="100%" stop-color="#b784f7"/></linearGradient></defs>
      <path d="M32 31 C22 14, 9 18, 12 31 C14 38, 24 39, 32 34 C40 39, 50 38, 52 31 C55 18, 42 14, 32 31 Z" fill="url(#scG1)" stroke="#ffd27a" stroke-width="1.4"/>
      <path d="M32 34 C24 38, 16 48, 22 52 C27 55, 31 44, 32 37 C33 44, 37 55, 42 52 C48 48, 40 38, 32 34 Z" fill="url(#scG1)" opacity="0.88" stroke="#ffd27a" stroke-width="1.2"/>
      <line x1="32" y1="22" x2="32" y2="48" stroke="#ffd27a" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    key: "champagne",
    name: "Champagne Gold",
    emblem: `<svg viewBox="0 0 64 64" class="sc-emblem-svg" aria-hidden="true">
      <defs><linearGradient id="scG2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="100%" stop-color="#f5c364"/></linearGradient></defs>
      <path d="M32 10 L36.5 25 L52 29.5 L36.5 34 L32 49 L27.5 34 L12 29.5 L27.5 25 Z" fill="url(#scG2)" stroke="#fff7d6" stroke-width="1.3"/>
      <circle cx="48" cy="16" r="2.8" fill="#fff7d6"/>
      <circle cx="16" cy="46" r="2.2" fill="#ffd27a"/>
    </svg>`,
  },
  {
    key: "peach",
    name: "Soft Peach",
    emblem: `<svg viewBox="0 0 64 64" class="sc-emblem-svg" aria-hidden="true">
      <defs><linearGradient id="scG3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff4eb"/><stop offset="100%" stop-color="#ffad87"/></linearGradient></defs>
      <g fill="url(#scG3)" stroke="#ffd27a" stroke-width="1.2">
        <ellipse cx="32" cy="19" rx="6" ry="10"/>
        <ellipse cx="32" cy="45" rx="6" ry="10"/>
        <ellipse cx="19" cy="32" rx="10" ry="6"/>
        <ellipse cx="45" cy="32" rx="10" ry="6"/>
      </g>
      <circle cx="32" cy="32" r="5.5" fill="#ffd27a"/>
    </svg>`,
  },
  {
    key: "pearl",
    name: "Pearl Pink",
    emblem: `<svg viewBox="0 0 64 64" class="sc-emblem-svg" aria-hidden="true">
      <defs><linearGradient id="scG4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#f9b4cf"/></linearGradient></defs>
      <path d="M38 12 A18 18 0 1 0 51 44 A14 14 0 1 1 38 12 Z" fill="url(#scG4)" stroke="#ffd27a" stroke-width="1.4"/>
      <circle cx="45" cy="20" r="2.2" fill="#ffd27a"/>
    </svg>`,
  },
];

const CORNER_FILIGREE = `
  <svg class="sc-corner sc-corner--tl" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 14 C2 6, 6 2, 14 2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="16" cy="2" r="1.4" fill="currentColor"/></svg>
  <svg class="sc-corner sc-corner--tr" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 14 C22 6, 18 2, 10 2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="2" r="1.4" fill="currentColor"/></svg>
  <svg class="sc-corner sc-corner--bl" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10 C2 18, 6 22, 14 22" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="16" cy="22" r="1.4" fill="currentColor"/></svg>
  <svg class="sc-corner sc-corner--br" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 10 C22 18, 18 22, 10 22" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="22" r="1.4" fill="currentColor"/></svg>
`;

/**
 * Chapter 5: Five Secret Compliments — Luxury Love-Note Experience
 */
export function renderWishCards(container, { onNext }) {
  const { wishCards } = CONFIG;
  const discovered = new Set();
  const sceneLayer = document.getElementById("scene-layer");
  const isMobile = window.innerWidth < 768;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  // Populate dreamy pastel-dusk scene in #scene-layer
  if (sceneLayer) {
    const butterflyCount = isMobile ? 2 : 4;
    const petalCount = isMobile ? 5 : 10;

    sceneLayer.innerHTML = `
      <div class="sc-sky-scene">
        <div class="sc-mesh-blob sc-mesh-blob--1"></div>
        <div class="sc-mesh-blob sc-mesh-blob--2"></div>
        <div class="sc-mesh-blob sc-mesh-blob--3"></div>
        <div id="sc-scene-particles" class="sc-scene-particles"></div>
      </div>
    `;

    const pHost = sceneLayer.querySelector("#sc-scene-particles");
    if (pHost && !prefersReducedMotion()) {
      for (let i = 0; i < butterflyCount; i++) {
        const bf = document.createElement("span");
        bf.className = "sc-bg-butterfly";
        bf.innerHTML = CARD_THEMES[1].emblem;
        bf.style.left = `${12 + i * (76 / butterflyCount)}%`;
        bf.style.top = `${22 + (i % 2) * 30}%`;
        pHost.appendChild(bf);

        gsap.to(bf, {
          x: (i % 2 === 0 ? 1 : -1) * 45,
          y: -24,
          rotation: i % 2 === 0 ? 8 : -8,
          duration: 5 + i * 1.2,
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

  container.innerHTML = `
    <section class="chapter sc-section" aria-labelledby="cards-heading">
      <header class="chapter-header sc-header" data-reveal>
        <div class="sc-heading-ornament" aria-hidden="true">
          <span class="sc-orn-star">${iconSvg(ICONS.Sparkles, 16)}</span>
          <span class="sc-orn-flower">${CARD_THEMES[3].emblem}</span>
          <span class="sc-orn-star">${iconSvg(ICONS.Sparkles, 16)}</span>
        </div>

        <h1 id="cards-heading" class="sc-title">
          ${wishCards.title} <span class="sc-title-accent">${wishCards.titleAccent}</span>
        </h1>
        <p id="cards-sub" class="sc-subtitle">${wishCards.subtitle}</p>
      </header>

      <div class="sc-grid" data-reveal>
        ${wishCards.cards
          .map((c, i) => {
            const theme = CARD_THEMES[i % CARD_THEMES.length];
            return `
          <div class="sc-card-slot ${i === 4 ? "sc-card-slot--fifth" : ""}">
            <button
              type="button"
              class="sc-card sc-card--${theme.key}"
              data-cidx="${i}"
              aria-label="Secret compliment card ${c.front}: ${c.title}. Tap to reveal"
              aria-pressed="false"
            >
              <span class="sc-hover-hearts" aria-hidden="true">
                <span>${iconSvg(ICONS.Heart, 11)}</span>
                <span>${iconSvg(ICONS.Sparkles, 11)}</span>
                <span>${iconSvg(ICONS.Heart, 10)}</span>
              </span>

              <div class="sc-card-inner">
                <!-- Front Face -->
                <div class="sc-face sc-front">
                  ${CORNER_FILIGREE}
                  <span class="sc-sheen" aria-hidden="true"></span>
                  <span class="sc-roman">${c.front}</span>
                  <div class="sc-emblem-wrap">${theme.emblem}</div>
                  <span class="sc-tap-hint">Tap to reveal</span>
                </div>

                <!-- Back Face -->
                <div class="sc-face sc-back">
                  ${CORNER_FILIGREE}
                  <span class="sc-sheen" aria-hidden="true"></span>
                  <div class="sc-back-emblem">${theme.emblem}</div>
                  <h2 class="sc-back-title">${c.title}</h2>
                  <p class="sc-back-text">${c.text}</p>
                </div>
              </div>
            </button>
          </div>`;
          })
          .join("")}
      </div>

      <!-- Progress Indicator -->
      <div id="sc-progress-box" class="sc-progress-box glass-surface" aria-live="polite" data-reveal>
        <div class="sc-progress-dots" id="sc-progress-dots" aria-hidden="true">
          ${wishCards.cards.map((_, i) => `<span class="sc-pdot" data-pdot="${i}"></span>`).join("")}
        </div>
        <p id="sc-progress-text" class="sc-progress-text">0 of 5 little secrets discovered</p>
      </div>

      <!-- Redesigned Next Button -->
      <div class="sc-cta-wrap" data-reveal>
        <button id="cards-next" type="button" class="sc-next-btn" hidden>
          <span class="sc-btn-shimmer" aria-hidden="true"></span>
          <svg class="sc-gift-svg" viewBox="0 0 28 28" aria-hidden="true">
            <rect x="4" y="12" width="20" height="13" rx="3" fill="currentColor" opacity="0.9"/>
            <rect x="3" y="8" width="22" height="5" rx="2" fill="currentColor"/>
            <rect x="12.5" y="8" width="3" height="17" fill="#fff7e6"/>
            <path class="sc-ribbon-bow" d="M14 8 C10 2, 5 5, 9 8 Z M14 8 C18 2, 23 5, 19 8 Z" fill="#fff7e6"/>
          </svg>
          <span class="sc-next-label">${wishCards.cta}</span>
        </button>
      </div>
    </section>
  `;

  // Web Audio chime respecting mute state
  let chimeCtx = null;
  const playCardChime = (idx) => {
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
      osc.frequency.setValueAtTime(CHIME_FREQS[idx % CHIME_FREQS.length], now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.065, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(chimeCtx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    } catch {
      // Ignore audio errors
    }
  };

  const slots = container.querySelectorAll(".sc-card-slot");
  const cards = container.querySelectorAll(".sc-card");
  const progressText = container.querySelector("#sc-progress-text");
  const progressDots = container.querySelectorAll(".sc-pdot");
  const nextBtn = container.querySelector("#cards-next");

  // Smooth staggered float on card slots
  const floatTweens = [];
  if (!prefersReducedMotion()) {
    slots.forEach((slot, i) => {
      floatTweens.push(
        gsap.to(slot, {
          y: -7 - (i % 2) * 3,
          duration: 2.5 + i * 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        })
      );
    });
  }

  cards.forEach((card) => {
    const idx = Number(card.dataset.cidx);

    // Desktop 3D tilt + moving light reflection
    if (!isTouch && !prefersReducedMotion()) {
      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = -(py - 0.5) * 14;
        const ry = (px - 0.5) * 14;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        gsap.to(card, { rotateX: rx, rotateY: ry, duration: 0.25, ease: "power2.out" });
      });

      card.addEventListener("pointerleave", () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.4, ease: "power2.out" });
      });
    }

    card.addEventListener("click", () => {
      haptic(14);
      const willOpen = !card.classList.contains("is-flipped");
      card.classList.toggle("is-flipped", willOpen);
      card.setAttribute("aria-pressed", String(willOpen));

      if (willOpen) {
        playCardChime(idx);
        card.classList.add("is-revealed");

        const backText = card.querySelector(".sc-back-text");
        if (backText && !prefersReducedMotion()) {
          gsap.fromTo(
            backText,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.45, delay: 0.2, ease: "power2.out" }
          );
        }

        const isFirstDiscovery = !discovered.has(idx);
        discovered.add(idx);

        // Sparkle, heart & petal burst from the card
        if (!prefersReducedMotion()) {
          const rect = card.getBoundingClientRect();
          confetti({
            particleCount: isFirstDiscovery ? 26 : 12,
            spread: 55,
            startVelocity: 22,
            origin: {
              x: (rect.left + rect.width / 2) / window.innerWidth,
              y: (rect.top + rect.height / 2) / window.innerHeight,
            },
            colors: ["#ffd27a", "#ff8fab", "#f7bfa8", "#e0aaff"],
          });
        }

        // Update progress indicator
        const count = discovered.size;
        progressDots.forEach((d, dIdx) => d.classList.toggle("is-lit", discovered.has(dIdx)));

        if (count < wishCards.cards.length) {
          progressText.textContent = `${count} of 5 little secrets discovered`;
        } else {
          progressText.textContent = "Five little secrets, one truly special person. ♡";
          if (nextBtn.hidden) {
            nextBtn.hidden = false;
            confetti({
              particleCount: 75,
              spread: 80,
              origin: { y: 0.68 },
              colors: ["#ffd27a", "#ff8fab", "#f7bfa8", "#e0aaff"],
            });
            if (!prefersReducedMotion()) {
              gsap.fromTo(
                nextBtn,
                { opacity: 0, y: 14, scale: 0.92 },
                { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" }
              );
            }
          }
        }
      }
    });
  });

  nextBtn.addEventListener("click", () => {
    haptic(16);
    onNext();
  });

  return () => {
    floatTweens.forEach((t) => t.kill());
    if (chimeCtx) chimeCtx.close().catch(() => {});
  };
}
