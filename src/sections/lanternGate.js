import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { music } from "../js/audio.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

/**
 * Chapter 0: Lantern Gate — Handcrafted SVG paper lantern with hold-to-light ring
 * and accessible tap fallback.
 */
export function renderLanternGate(container, { onNext }) {
  const { lanternGate } = CONFIG;
  const circumference = 2 * Math.PI * 84;

  container.innerHTML = `
    <section class="gate-wrap" aria-labelledby="gate-prompt">
      <button
        id="gate-hold-btn"
        type="button"
        class="gate-ring-btn"
        aria-label="${lanternGate.prompt}"
      >
        <svg class="gate-ring-svg" viewBox="0 0 190 190" aria-hidden="true">
          <circle
            cx="95"
            cy="95"
            r="84"
            fill="none"
            stroke="rgba(255, 210, 122, 0.18)"
            stroke-width="5"
          />
          <circle
            id="gate-progress-ring"
            cx="95"
            cy="95"
            r="84"
            fill="none"
            stroke="#ffd27a"
            stroke-width="5"
            stroke-linecap="round"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${circumference}"
          />
        </svg>

        <svg id="gate-lantern" class="gate-lantern" viewBox="0 0 100 130" aria-hidden="true">
          <defs>
            <radialGradient id="lanternGlowGrad" cx="50%" cy="55%" r="55%">
              <stop offset="0%" stop-color="#fff8dc" />
              <stop offset="45%" stop-color="#ffd27a" />
              <stop offset="100%" stop-color="#c2488d" />
            </radialGradient>
            <linearGradient id="lanternUnlitGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3b2458" />
              <stop offset="100%" stop-color="#1b1040" />
            </linearGradient>
          </defs>
          <line x1="50" y1="4" x2="50" y2="18" stroke="rgba(255,210,122,0.5)" stroke-width="2" />
          <rect x="34" y="18" width="32" height="6" rx="3" fill="#5b2a86" />
          <path
            id="gate-lantern-body"
            d="M 24,24 Q 10,62 28,100 L 72,100 Q 90,62 76,24 Z"
            fill="url(#lanternUnlitGrad)"
            stroke="rgba(255,210,122,0.5)"
            stroke-width="2"
          />
          <path d="M 38,24 Q 32,62 40,100" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" />
          <path d="M 62,24 Q 68,62 60,100" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" />
          <rect x="32" y="100" width="36" height="7" rx="3" fill="#5b2a86" />
          <line x1="50" y1="107" x2="50" y2="124" stroke="#ffd27a" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>

      <h1 id="gate-prompt" class="chapter-title" style="font-size: var(--text-xl);">
        ${lanternGate.prompt}
      </h1>

      <button id="gate-fallback-btn" type="button" class="btn-secondary">
        ${iconSvg(ICONS.Sparkles, 17)}
        <span>${lanternGate.fallbackBtn.replace("✨", "").trim()}</span>
      </button>
    </section>
  `;

  const holdBtn = container.querySelector("#gate-hold-btn");
  const fallbackBtn = container.querySelector("#gate-fallback-btn");
  const ring = container.querySelector("#gate-progress-ring");
  const lantern = container.querySelector("#gate-lantern");
  const lanternBody = container.querySelector("#gate-lantern-body");
  const promptEl = container.querySelector("#gate-prompt");

  let progress = 0;
  let holding = false;
  let completed = false;
  let rafId = null;

  const finishGate = () => {
    if (completed) return;
    completed = true;
    holding = false;
    haptic([20, 30, 20]);
    music.unlockAndPlay();

    lantern.classList.add("is-lit");
    lanternBody.setAttribute("fill", "url(#lanternGlowGrad)");
    promptEl.textContent = lanternGate.litMessage;
    ring.style.strokeDashoffset = "0";

    confetti({
      particleCount: 65,
      spread: 70,
      origin: { y: 0.5 },
      colors: ["#ffd27a", "#ff8fab", "#fff1e0"],
    });

    if (prefersReducedMotion()) {
      onNext();
      return;
    }

    gsap.to(lantern, {
      y: -180,
      scale: 0.72,
      opacity: 0,
      duration: 0.9,
      ease: "power2.in",
      onComplete: onNext,
    });
  };

  const updateHold = () => {
    if (completed) return;
    if (holding) progress = Math.min(100, progress + 1.8);
    else progress = Math.max(0, progress - 2.4);

    ring.style.strokeDashoffset = String(circumference - (progress / 100) * circumference);

    if (progress > 20) {
      lantern.classList.add("is-lit");
      lanternBody.setAttribute("fill", "url(#lanternGlowGrad)");
    } else {
      lantern.classList.remove("is-lit");
      lanternBody.setAttribute("fill", "url(#lanternUnlitGrad)");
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

  fallbackBtn.addEventListener("click", () => {
    progress = 100;
    finishGate();
  });

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("pointerup", stopHold);
    window.removeEventListener("pointercancel", stopHold);
  };
}
