import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const REASON_ICONS = [ICONS.Heart, ICONS.Sparkles, ICONS.Crown, ICONS.Scale, ICONS.Star];
const LANTERN_ACCENTS = [
  { name: "rose", c1: "#fff2f6", c2: "#ff8fab", c3: "#e11d48" },
  { name: "gold", c1: "#fff9db", c2: "#ffd27a", c3: "#d97706" },
  { name: "peach", c1: "#fff3eb", c2: "#ffd1a6", c3: "#ea580c" },
  { name: "lavender", c1: "#f5f0ff", c2: "#c084fc", c3: "#7c3aed" },
  { name: "coral", c1: "#fff1f2", c2: "#fb7185", c3: "#be123c" },
];

/**
 * Chapter 3: Five Lanterns — Magical Night-Sky Scene
 * - #scene-layer: faint fairy-light string, distant tiny drifting lanterns, fireflies
 * - 5 staggered illustrated SVG lanterns (ribs, tassels, halos) with colored glass tags
 * - Counter "X of 5 lit" with 5 dots; lighter frosted-glass message card with quote ornament
 * - When all 5 are lit, sky brightens, lanterns lift, and "Walk Under the Memory String" appears
 */
export function renderFloatingLanterns(container, { onNext }) {
  const { lanterns } = CONFIG;
  const sceneLayer = document.getElementById("scene-layer");
  const isMobile = window.innerWidth < 768;

  if (sceneLayer) {
    const distantCount = isMobile ? 4 : 8;
    const distantHtml = Array.from({ length: distantCount })
      .map(
        (_, i) =>
          `<span class="distant-lantern" style="left:${10 + i * (80 / distantCount)}%; top:${18 + (i % 3) * 18}%; animation-delay:${i * 0.6}s"></span>`
      )
      .join("");

    sceneLayer.innerHTML = `
      <div id="lantern-sky-scene" class="lantern-sky-scene">
        <svg class="lantern-bg-wire" viewBox="0 0 1200 90" preserveAspectRatio="none">
          <path d="M0,18 Q300,72 600,20 T1200,18" fill="none" stroke="rgba(255,210,122,0.22)" stroke-width="1.5" />
        </svg>
        ${distantHtml}
      </div>
    `;
  }

  let activeIdx = 0;
  const litSet = new Set([0]);

  container.innerHTML = `
    <section class="chapter chapter--wide lanterns-chapter" aria-labelledby="lanterns-heading">
      <header class="chapter-header" data-reveal>
        <h1 id="lanterns-heading" class="chapter-title">
          ${lanterns.title} <span class="text-gradient">${lanterns.titleAccent}</span>
        </h1>
        <p class="chapter-subtitle">${lanterns.subtitle}</p>

        <div class="lantern-counter glass-surface" aria-live="polite">
          <span id="lantern-count-text" class="lantern-count-text">1 of 5 lit</span>
          <span class="lantern-count-dots" id="lantern-count-dots">
            ${lanterns.reasons
              .map((_, i) => `<span class="lc-dot ${i === 0 ? "is-lit" : ""}"></span>`)
              .join("")}
          </span>
        </div>
      </header>

      <div class="lanterns-arc" data-reveal>
        ${lanterns.reasons
          .map((r, i) => {
            const acc = LANTERN_ACCENTS[i % LANTERN_ACCENTS.length];
            return `
          <button
            type="button"
            class="sky-lantern-btn lantern-pos--${i} ${i === 0 ? "is-lit" : ""}"
            data-lidx="${i}"
            data-accent="${acc.name}"
            aria-pressed="${i === 0}"
          >
            <span class="lantern-halo" style="background: radial-gradient(circle, ${acc.c2}55, transparent 70%);" aria-hidden="true"></span>
            <svg class="sky-lantern-svg" viewBox="0 0 90 122" aria-hidden="true">
              <defs>
                <radialGradient id="lGrad${i}" cx="50%" cy="52%" r="55%">
                  <stop offset="0%" stop-color="${acc.c1}" />
                  <stop offset="52%" stop-color="${acc.c2}" />
                  <stop offset="100%" stop-color="${acc.c3}" />
                </radialGradient>
              </defs>
              <line x1="45" y1="2" x2="45" y2="12" stroke="rgba(255,210,122,0.55)" stroke-width="1.6" />
              <rect x="30" y="12" width="30" height="6" rx="3" fill="#4c1d6e" />
              <path d="M 20,18 Q 6,52 24,88 L 66,88 Q 84,52 70,18 Z" fill="url(#lGrad${i})" stroke="rgba(255,241,224,0.55)" stroke-width="1.5" />
              <!-- Ribs -->
              <path d="M 34,18 Q 26,52 36,88" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.3" />
              <path d="M 56,18 Q 64,52 54,88" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.3" />
              <rect x="28" y="88" width="34" height="6" rx="3" fill="#4c1d6e" />
              <!-- Tassel -->
              <line x1="45" y1="94" x2="45" y2="116" stroke="#ffd27a" stroke-width="2" stroke-linecap="round" />
              <circle cx="45" cy="98" r="3" fill="#ffd27a" />
            </svg>
            <span class="lantern-tag glass-surface">${r.label}</span>
          </button>`;
          })
          .join("")}
      </div>

      <article id="lantern-bubble" class="frosted-reason-card" aria-live="polite" data-reveal>
        <span class="quote-ornament" aria-hidden="true">“</span>
        <span id="lb-tag" class="pill-tag"></span>
        <h2 id="lb-title" class="chapter-title" style="font-size:var(--text-xl);"></h2>
        <p id="lb-text" class="frosted-reason-text"></p>
      </article>

      <button id="lanterns-next" type="button" class="btn-primary btn-primary--pulse" hidden>
        ${iconSvg(ICONS.Sparkles, 18)}
        <span>${lanterns.cta}</span>
      </button>
    </section>
  `;

  const btns = container.querySelectorAll(".sky-lantern-btn");
  const bubble = container.querySelector("#lantern-bubble");
  const tagEl = container.querySelector("#lb-tag");
  const titleEl = container.querySelector("#lb-title");
  const textEl = container.querySelector("#lb-text");
  const countText = container.querySelector("#lantern-count-text");
  const countDots = container.querySelectorAll(".lc-dot");
  const nextBtn = container.querySelector("#lanterns-next");
  const skyScene = document.getElementById("lantern-sky-scene");

  if (!prefersReducedMotion()) {
    btns.forEach((btn, i) => {
      gsap.to(btn, {
        y: -8 - (i % 2) * 5,
        rotation: i % 2 === 0 ? 1.5 : -1.5,
        duration: 2.8 + i * 0.35,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });
  }

  const showReason = (idx, animate = true) => {
    activeIdx = idx;
    litSet.add(idx);

    const r = lanterns.reasons[idx];
    const iconDef = REASON_ICONS[idx % REASON_ICONS.length];

    btns.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(i === idx));
      if (litSet.has(i)) b.classList.add("is-lit");
    });

    countText.textContent = `${litSet.size} of ${lanterns.reasons.length} lit`;
    countDots.forEach((d, i) => d.classList.toggle("is-lit", litSet.has(i)));

    const update = () => {
      tagEl.innerHTML = `${iconSvg(iconDef, 14)}<span>${r.tag}</span>`;
      titleEl.innerHTML = `${iconSvg(ICONS.Heart, 18)} <span>${r.label}</span>`;
      textEl.textContent = r.text;
    };

    if (!animate || prefersReducedMotion()) {
      update();
    } else {
      gsap.to(bubble, {
        opacity: 0,
        y: 8,
        scale: 0.97,
        duration: 0.16,
        onComplete: () => {
          update();
          gsap.to(bubble, { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "back.out(1.4)" });
        },
      });
    }

    if (litSet.size === lanterns.reasons.length && nextBtn.hidden) {
      nextBtn.hidden = false;
      if (skyScene) skyScene.classList.add("is-bright");
      confetti({
        particleCount: 55,
        spread: 70,
        origin: { y: 0.5 },
        colors: ["#ffd27a", "#ff8fab", "#fff1e0"],
      });
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          nextBtn,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)" }
        );
      }
    }
  };

  showReason(0, false);

  btns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = Number(btn.dataset.lidx);
      haptic(12);
      if (!prefersReducedMotion()) {
        const rect = btn.getBoundingClientRect();
        confetti({
          particleCount: 16,
          spread: 45,
          startVelocity: 18,
          origin: {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          },
          colors: ["#ffd27a", "#ff8fab", "#fff1e0"],
        });
      }
      if (idx !== activeIdx || !litSet.has(idx)) {
        showReason(idx, true);
      }
    });
  });

  nextBtn.addEventListener("click", onNext);
}
