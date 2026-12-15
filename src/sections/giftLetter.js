import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

/**
 * Chapter 6: Gift & Letter
 * - Centered 3D envelope with glowing wax-seal heart & "Tap the seal" pulse hint
 * - Seal cracks with heart burst, flap opens in 3D, cream paper slides out smoothly
 * - Full-height readable paper (no cut-off on 360px phones), 0.4s paragraph stagger,
 *   corner SVG hearts, and "Step Into the Celebration" CTA revealed at the end.
 */
export function renderGiftLetter(container, { onNext }) {
  const { giftLetter } = CONFIG;

  container.innerHTML = `
    <section class="chapter letter-chapter" aria-labelledby="gift-heading">
      <header class="chapter-header" data-reveal>
        <h1 id="gift-heading" class="chapter-title">
          ${giftLetter.giftTitle} <span class="text-gradient">${giftLetter.giftAccent}</span>
        </h1>
        <p id="gift-sub" class="chapter-subtitle">${giftLetter.giftHint}</p>
      </header>

      <button id="gift-box-btn" type="button" class="gift-box-btn" data-reveal aria-label="${giftLetter.giftHint}">
        <svg class="gift-svg" viewBox="0 0 110 100" aria-hidden="true">
          <defs>
            <linearGradient id="giftBaseGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ff8fab" />
              <stop offset="100%" stop-color="#c2488d" />
            </linearGradient>
            <linearGradient id="giftLidGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#ffd1a6" />
              <stop offset="100%" stop-color="#ff8fab" />
            </linearGradient>
          </defs>
          <rect x="16" y="38" width="78" height="54" rx="10" fill="url(#giftBaseGrad)" />
          <rect x="48" y="38" width="14" height="54" fill="#ffd27a" />
          <g id="gift-lid-group">
            <rect x="10" y="22" width="90" height="20" rx="7" fill="url(#giftLidGrad)" />
            <rect x="48" y="22" width="14" height="20" fill="#ffd27a" />
            <path d="M55,22 C42,6 28,12 36,22 Z" fill="#ffd27a" />
            <path d="M55,22 C68,6 82,12 74,22 Z" fill="#ffd27a" />
          </g>
        </svg>
        <span class="pill-tag">
          ${iconSvg(ICONS.Gift, 14)}
          <span>${giftLetter.giftHint}</span>
        </span>
      </button>

      <div id="envelope-stage" class="envelope-stage" hidden>
        <div id="envelope-shell" class="envelope-shell">
          <div class="envelope-back"></div>
          <div class="envelope-flap"></div>
          <div class="envelope-pocket"></div>

          <button id="wax-seal-btn" type="button" class="wax-seal-btn" aria-label="${giftLetter.sealHint}">
            ${iconSvg(ICONS.Heart, 26)}
          </button>
          <span id="seal-hint-pill" class="seal-hint-pill">${giftLetter.sealHint}</span>
        </div>

        <div class="letter-paper-wrap" id="letter-paper-wrap" hidden>
          <div class="letter-float-sparkles" aria-hidden="true">
            <span class="lf-spark lf-spark--1">${iconSvg(ICONS.Heart, 14)}</span>
            <span class="lf-spark lf-spark--2">${iconSvg(ICONS.Sparkles, 15)}</span>
            <span class="lf-spark lf-spark--3">${iconSvg(ICONS.Heart, 13)}</span>
          </div>

          <article id="letter-paper" class="letter-paper" tabindex="0" aria-label="Birthday letter">
            <span class="paper-corner paper-corner--tl" aria-hidden="true">${iconSvg(ICONS.Heart, 14)}</span>
            <span class="paper-corner paper-corner--tr" aria-hidden="true">${iconSvg(ICONS.Sparkles, 14)}</span>
            <span class="paper-corner paper-corner--bl" aria-hidden="true">${iconSvg(ICONS.Sparkles, 14)}</span>
            <span class="paper-corner paper-corner--br" aria-hidden="true">${iconSvg(ICONS.Heart, 14)}</span>

            <h2 class="letter-salutation">${giftLetter.salutation}</h2>
            ${giftLetter.paragraphs.map((p) => `<p class="letter-line">${p}</p>`).join("")}
            <div class="letter-signoff">
              <div>${giftLetter.signOff}</div>
              <div class="letter-signature">${giftLetter.signature}</div>
            </div>
          </article>
        </div>

        <button id="letter-next" type="button" class="btn-primary btn-primary--pulse" hidden>
          ${iconSvg(ICONS.Sparkles, 18)}
          <span>${giftLetter.cta}</span>
        </button>
      </div>
    </section>
  `;

  const boxBtn = container.querySelector("#gift-box-btn");
  const lidGroup = container.querySelector("#gift-lid-group");
  const subEl = container.querySelector("#gift-sub");
  const envStage = container.querySelector("#envelope-stage");
  const envShell = container.querySelector("#envelope-shell");
  const sealBtn = container.querySelector("#wax-seal-btn");
  const sealHint = container.querySelector("#seal-hint-pill");
  const paperWrap = container.querySelector("#letter-paper-wrap");
  const paper = container.querySelector("#letter-paper");
  const nextBtn = container.querySelector("#letter-next");

  let shakeTween = null;
  if (!prefersReducedMotion()) {
    shakeTween = gsap.to(boxBtn, {
      rotation: 2.5,
      duration: 0.14,
      repeat: -1,
      yoyo: true,
      repeatDelay: 1.7,
      ease: "sine.inOut",
    });
  }

  let giftOpened = false;
  boxBtn.addEventListener("click", () => {
    if (giftOpened) return;
    giftOpened = true;
    haptic(22);
    shakeTween?.kill();

    confetti({
      particleCount: 95,
      spread: 80,
      origin: { y: 0.55 },
      colors: ["#ff8fab", "#ffd27a", "#fff1e0"],
    });

    const showEnvelope = () => {
      boxBtn.hidden = true;
      envStage.hidden = false;
      subEl.textContent = giftLetter.sealHint;
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          envStage,
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.48, ease: "back.out(1.5)" }
        );
      }
    };

    if (prefersReducedMotion()) {
      showEnvelope();
      return;
    }

    gsap.timeline({ onComplete: showEnvelope })
      .to(lidGroup, { y: -34, rotation: -14, opacity: 0, duration: 0.38 })
      .to(boxBtn, { scale: 1.06, opacity: 0, duration: 0.22 }, "-=0.1");
  });

  let envOpened = false;
  const openEnvelope = () => {
    if (envOpened) return;
    envOpened = true;
    haptic([18, 25, 18]);
    envShell.classList.add("is-open");
    subEl.textContent = "Read every word slowly ✨";

    confetti({
      particleCount: 45,
      spread: 55,
      origin: { y: 0.45 },
      colors: ["#ff4d94", "#ff8fab", "#ffd27a"],
    });

    if (!prefersReducedMotion()) {
      gsap.to([sealBtn, sealHint], {
        scale: 1.25,
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          sealBtn.hidden = true;
          sealHint.hidden = true;
        },
      });
    } else {
      sealBtn.hidden = true;
      sealHint.hidden = true;
    }

    setTimeout(() => {
      paperWrap.hidden = false;

      if (prefersReducedMotion()) {
        nextBtn.hidden = false;
        return;
      }

      gsap.fromTo(
        paper,
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
      );

      const lines = paper.querySelectorAll(".letter-line, .letter-signoff");
      gsap.fromTo(
        lines,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.4,
          duration: 0.5,
          delay: 0.25,
          ease: "power2.out",
          onComplete: () => {
            nextBtn.hidden = false;
            gsap.fromTo(
              nextBtn,
              { opacity: 0, y: 12, scale: 0.94 },
              { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }
            );
          },
        }
      );

      paperWrap.querySelectorAll(".lf-spark").forEach((sp, i) => {
        gsap.to(sp, {
          y: -10,
          duration: 2.2 + i * 0.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    }, prefersReducedMotion() ? 40 : 420);
  };

  sealBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openEnvelope();
  });
  envShell.addEventListener("click", openEnvelope);
  nextBtn.addEventListener("click", onNext);

  return () => shakeTween?.kill();
}
