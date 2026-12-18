import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { music } from "../js/audio.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

/**
 * Chapter 0: Magical Lantern Experience
 * - Dreamy lavender, midnight violet & blush-pink sky in #scene-layer with crescent moon,
 *   pastel clouds, heart constellations, floating butterflies, fireflies & glowing stars.
 * - Detailed rose-gold SVG lantern with pink ribbon bow, florals, tiny hearts & gentle float/sway.
 * - Hold-to-light ring + "Light Up Your Little Universe" shimmer button.
 */
export function renderLanternGate(container, { onNext }) {
  const { lanternGate } = CONFIG;
  const circumference = 2 * Math.PI * 94;
  const sceneLayer = document.getElementById("scene-layer");
  const isMobile = window.innerWidth < 768;

  if (sceneLayer) {
    const butterflyCount = isMobile ? 2 : 4;
    const fireflyCount = isMobile ? 6 : 12;

    sceneLayer.innerHTML = `
      <div class="lg-sky-scene">
        <div class="lg-nebula lg-nebula--1"></div>
        <div class="lg-nebula lg-nebula--2"></div>
        <div id="lg-golden-wash" class="lg-golden-wash"></div>

        <!-- Crescent Moon with Soft Glow -->
        <svg class="lg-moon" viewBox="0 0 100 100">
          <defs>
            <radialGradient id="lgMoonHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="rgba(255, 248, 245, 0.55)" />
              <stop offset="60%" stop-color="rgba(220, 198, 245, 0.22)" />
              <stop offset="100%" stop-color="transparent" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill="url(#lgMoonHalo)" />
          <path d="M58,20 A24,24 0 1,0 76,62 A19,19 0 1,1 58,20 Z" fill="#FFF8F5" />
        </svg>

        <!-- Dreamy Pastel Clouds -->
        <div class="lg-cloud lg-cloud--1"></div>
        <div class="lg-cloud lg-cloud--2"></div>

        <!-- Subtle Heart-Shaped Constellation -->
        <svg class="lg-heart-const" viewBox="0 0 140 120" aria-hidden="true">
          <polyline
            points="70,38 50,20 26,30 22,56 46,84 70,104 94,84 118,56 114,30 90,20 70,38"
            fill="none"
            stroke="rgba(244, 217, 166, 0.3)"
            stroke-width="1.2"
            stroke-dasharray="3 4"
          />
          ${[
            [70, 38], [50, 20], [26, 30], [22, 56], [46, 84],
            [70, 104], [94, 84], [118, 56], [114, 30], [90, 20],
          ]
            .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.2" fill="#FFF8F5" opacity="0.7" />`)
            .join("")}
        </svg>

        <div id="lg-particles" class="lg-particles"></div>
      </div>
    `;

    const pHost = sceneLayer.querySelector("#lg-particles");
    if (pHost && !prefersReducedMotion()) {
      for (let i = 0; i < butterflyCount; i++) {
        const bf = document.createElement("span");
        bf.className = "lg-butterfly";
        bf.innerHTML = `<svg viewBox="0 0 40 40" width="26" height="26"><path d="M20 20 C13 9, 4 12, 7 20 C8 25, 15 26, 20 22 C25 26, 32 25, 33 20 C36 12, 27 9, 20 20 Z" fill="#F8C8DC" stroke="#F4D9A6" stroke-width="1"/></svg>`;
        bf.style.left = `${14 + i * (72 / butterflyCount)}%`;
        bf.style.top = `${26 + (i % 2) * 28}%`;
        pHost.appendChild(bf);

        gsap.to(bf, {
          x: (i % 2 === 0 ? 1 : -1) * 40,
          y: -22,
          rotation: i % 2 === 0 ? 8 : -8,
          duration: 4.5 + i,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      for (let i = 0; i < fireflyCount; i++) {
        const ff = document.createElement("span");
        ff.className = "ambient-firefly";
        ff.style.width = `${3 + (i % 3)}px`;
        ff.style.height = `${3 + (i % 3)}px`;
        ff.style.left = `${Math.random() * 94 + 3}%`;
        ff.style.top = `${15 + Math.random() * 72}%`;
        pHost.appendChild(ff);

        gsap.to(ff, {
          x: (Math.random() - 0.5) * 60,
          y: (Math.random() - 0.5) * 60,
          opacity: 0.9,
          duration: 3.5 + Math.random() * 3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }
  }

  container.innerHTML = `
    <section class="chapter lg-chapter" aria-labelledby="lg-title">
      <!-- Detailed Rose-Gold Magical Lantern -->
      <button
        id="gate-hold-btn"
        type="button"
        class="lg-lantern-btn"
        aria-label="${lanternGate.holdPrompt}"
      >
        <svg class="lg-ring-svg" viewBox="0 0 212 212" aria-hidden="true">
          <circle cx="106" cy="106" r="94" fill="none" stroke="rgba(244, 217, 166, 0.22)" stroke-width="4.5" />
          <circle
            id="gate-progress-ring"
            cx="106"
            cy="106"
            r="94"
            fill="none"
            stroke="#F4D9A6"
            stroke-width="4.5"
            stroke-linecap="round"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${circumference}"
          />
        </svg>

        <div id="gate-lantern-wrap" class="lg-lantern-float">
          <svg id="gate-lantern" class="lg-lantern-svg" viewBox="0 0 130 165" aria-hidden="true">
            <defs>
              <radialGradient id="lgUnlitGrad" cx="50%" cy="52%" r="55%">
                <stop offset="0%" stop-color="#8b689f" />
                <stop offset="100%" stop-color="#452b63" />
              </radialGradient>
              <radialGradient id="lgLitGrad" cx="50%" cy="54%" r="58%">
                <stop offset="0%" stop-color="#FFF8F5" />
                <stop offset="40%" stop-color="#F4D9A6" />
                <stop offset="82%" stop-color="#E8B4A0" />
                <stop offset="100%" stop-color="#F8C8DC" />
              </radialGradient>
              <linearGradient id="lgRoseGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#F4D9A6" />
                <stop offset="50%" stop-color="#E8B4A0" />
                <stop offset="100%" stop-color="#F8C8DC" />
              </linearGradient>
            </defs>

            <!-- Hanging Cord & Top Crown -->
            <line x1="65" y1="4" x2="65" y2="20" stroke="#F4D9A6" stroke-width="2" />
            <circle cx="65" cy="20" r="4" fill="#F4D9A6" />
            <rect x="42" y="22" width="46" height="8" rx="4" fill="url(#lgRoseGold)" />

            <!-- Lantern Body -->
            <path
              id="gate-lantern-body"
              d="M 32,30 Q 14,76 36,122 L 94,122 Q 116,76 98,30 Z"
              fill="url(#lgUnlitGrad)"
              stroke="url(#lgRoseGold)"
              stroke-width="2.4"
            />
            <!-- Ribs & Tiny Hearts -->
            <path d="M 48,30 Q 38,76 48,122" fill="none" stroke="rgba(255,248,245,0.28)" stroke-width="1.4" />
            <path d="M 82,30 Q 92,76 82,122" fill="none" stroke="rgba(255,248,245,0.28)" stroke-width="1.4" />
            <path d="M65 86 C65 86 55 79 55 72 C55 68 58 65 61.5 65 C63.5 65 64.5 66 65 67.5 C65.5 66 66.5 65 68.5 65 C72 65 75 68 75 72 C75 79 65 86 65 86 Z" fill="#F8C8DC" opacity="0.88" />

            <!-- Cute Pink Ribbon & Bow -->
            <path d="M 31,42 Q 65,50 99,42" fill="none" stroke="#F8C8DC" stroke-width="4" stroke-linecap="round" />
            <path d="M65 45 C57 36, 48 41, 56 46 Z" fill="#F8C8DC" stroke="#E8B4A0" stroke-width="1" />
            <path d="M65 45 C73 36, 82 41, 74 46 Z" fill="#F8C8DC" stroke="#E8B4A0" stroke-width="1" />
            <circle cx="65" cy="45" r="3" fill="#F4D9A6" />

            <!-- Delicate Floral Accent -->
            <circle cx="42" cy="108" r="3" fill="#FFD8C2" />
            <circle cx="88" cy="108" r="3" fill="#F8C8DC" />

            <!-- Bottom Rim & Golden Tassel -->
            <rect x="38" y="122" width="54" height="8" rx="4" fill="url(#lgRoseGold)" />
            <line x1="65" y1="130" x2="65" y2="156" stroke="#F4D9A6" stroke-width="2.2" stroke-linecap="round" />
            <circle cx="65" cy="135" r="3.5" fill="#F8C8DC" />
          </svg>
        </div>
      </button>

      <div id="lg-touch-instruction" class="lg-touch-instruction" aria-live="polite">
        <span class="lg-touch-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="5" class="lg-touch-ripple" />
            <path d="M12 8v9" />
            <path d="M9.5 14.5 12 17l2.5-2.5" />
          </svg>
        </span>
        <span class="lg-touch-text">Press &amp; hold the lantern to unlock a little magic. ✨</span>
      </div>

      <h1 id="lg-title" class="lg-title">${lanternGate.title}</h1>
      <p id="lg-subtitle" class="lg-subtitle">${lanternGate.subtitle}</p>
      <p id="lg-hold-hint" class="lg-hold-hint font-script">${lanternGate.holdPrompt}</p>

      <button id="lg-cta-btn" type="button" class="lg-cta-btn">
        <span class="sc-btn-shimmer" aria-hidden="true"></span>
        <span class="lg-cta-icon" aria-hidden="true">${iconSvg(ICONS.Sparkles, 18)}</span>
        <span>${lanternGate.ctaBtn}</span>
        <span class="lg-cta-heart" aria-hidden="true">${iconSvg(ICONS.Heart, 17)}</span>
      </button>
    </section>
  `;

  const holdBtn = container.querySelector("#gate-hold-btn");
  const ctaBtn = container.querySelector("#lg-cta-btn");
  const ring = container.querySelector("#gate-progress-ring");
  const lanternWrap = container.querySelector("#gate-lantern-wrap");
  const lanternSvg = container.querySelector("#gate-lantern");
  const lanternBody = container.querySelector("#gate-lantern-body");
  const holdHint = container.querySelector("#lg-hold-hint");
  const touchInstruction = container.querySelector("#lg-touch-instruction");
  const goldenWash = document.getElementById("lg-golden-wash");

  if (!prefersReducedMotion()) {
    gsap.to(lanternWrap, {
      y: -10,
      rotation: 2.2,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
  }

  let progress = 0;
  let holding = false;
  let completed = false;
  let rafId = null;

  const finishGate = () => {
    if (completed) return;
    completed = true;
    holding = false;
    haptic([20, 30, 20]);
    music.unlockAndPlay(false);

    lanternSvg.classList.add("is-lit");
    lanternBody.setAttribute("fill", "url(#lgLitGrad)");
    holdHint.textContent = lanternGate.litMessage;
    if (touchInstruction) {
      touchInstruction.classList.add("is-hidden");
      touchInstruction.setAttribute("aria-hidden", "true");
    }
    ring.style.strokeDashoffset = "0";

    if (goldenWash) {
      gsap.to(goldenWash, { opacity: 0.9, duration: 0.75, ease: "power2.out" });
    }

    confetti({
      particleCount: 75,
      spread: 80,
      origin: { y: 0.45 },
      colors: ["#F4D9A6", "#F8C8DC", "#DCC6F5", "#FFF8F5"],
    });

    if (prefersReducedMotion()) {
      onNext();
      return;
    }

    gsap.to(lanternWrap, {
      y: -210,
      scale: 0.72,
      opacity: 0,
      duration: 1.05,
      ease: "power2.in",
      onComplete: onNext,
    });
  };

  const updateHold = () => {
    if (completed) return;
    if (holding) progress = Math.min(100, progress + 1.8);
    else progress = Math.max(0, progress - 2.2);

    ring.style.strokeDashoffset = String(circumference - (progress / 100) * circumference);

    if (progress > 18) {
      lanternSvg.classList.add("is-lit");
      lanternBody.setAttribute("fill", "url(#lgLitGrad)");
      if (goldenWash) goldenWash.style.opacity = String((progress / 100) * 0.55);
    } else {
      lanternSvg.classList.remove("is-lit");
      lanternBody.setAttribute("fill", "url(#lgUnlitGrad)");
      if (goldenWash) goldenWash.style.opacity = "0";
    }

    if (progress >= 100) {
      finishGate();
      return;
    }

    if (holding || progress > 0) rafId = requestAnimationFrame(updateHold);
    else rafId = null;
  };

  const startHold = (e) => {
    if (completed) return;
    e.preventDefault();
    holding = true;
    haptic(10);
    if (!rafId) rafId = requestAnimationFrame(updateHold);
  };
  const stopHold = () => { holding = false; };

  holdBtn.addEventListener("pointerdown", startHold);
  window.addEventListener("pointerup", stopHold);
  window.addEventListener("pointercancel", stopHold);

  ctaBtn.addEventListener("click", () => {
    progress = 100;
    finishGate();
  });

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("pointerup", stopHold);
    window.removeEventListener("pointercancel", stopHold);
  };
}
