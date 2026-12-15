import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const CORNER_ROSE = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#F8C8DC" stroke="#E8B4A0" stroke-width="1.2"/><circle cx="12" cy="12" r="2" fill="#E8B4A0"/></svg>`;
const CORNER_BUTTERFLY = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 12 C8 5, 2 7, 4 12 C5 15, 9 16, 12 13 C15 16, 19 15, 20 12 C22 7, 16 5, 12 12 Z" fill="#DCC6F5" stroke="#E8B4A0" stroke-width="1"/></svg>`;

/**
 * Chapter 6: Gift & Romantic Love Letter
 * - Gift box unwraps into a blush-pink silk-ribboned envelope with a rose-gold heart wax seal
 * - "A little letter, just for you ♡" + heartbeat seal -> opens flap, slides out ivory-pearl letter,
 *   then gracefully fades/moves the envelope away
 * - "27 December" date, corner roses/hearts/butterflies, floral watermark, paragraph-by-paragraph reveal,
 *   and animated signature with gently beating heart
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
              <stop offset="0%" stop-color="#F8C8DC" />
              <stop offset="100%" stop-color="#E8B4A0" />
            </linearGradient>
            <linearGradient id="giftLidGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#FFD8C2" />
              <stop offset="100%" stop-color="#F8C8DC" />
            </linearGradient>
          </defs>
          <rect x="16" y="38" width="78" height="54" rx="10" fill="url(#giftBaseGrad)" stroke="#F4D9A6" stroke-width="1.4" />
          <rect x="48" y="38" width="14" height="54" fill="#F4D9A6" />
          <g id="gift-lid-group">
            <rect x="10" y="22" width="90" height="20" rx="7" fill="url(#giftLidGrad)" stroke="#F4D9A6" stroke-width="1.2" />
            <rect x="48" y="22" width="14" height="20" fill="#F4D9A6" />
            <path d="M55,22 C42,6 28,12 36,22 Z" fill="#F4D9A6" />
            <path d="M55,22 C68,6 82,12 74,22 Z" fill="#F4D9A6" />
          </g>
        </svg>
        <span class="pill-tag">
          ${iconSvg(ICONS.Gift, 14)}
          <span>${giftLetter.giftHint}</span>
        </span>
      </button>

      <div id="envelope-stage" class="envelope-stage" hidden>
        <div id="envelope-shell" class="blush-envelope">
          <div class="blush-env-back"></div>
          <div class="blush-env-flap"></div>
          <div class="blush-env-pocket"></div>
          <div class="blush-silk-ribbon" aria-hidden="true"></div>
          <span class="blush-env-floral blush-env-floral--l" aria-hidden="true">${CORNER_ROSE}</span>
          <span class="blush-env-floral blush-env-floral--r" aria-hidden="true">${CORNER_ROSE}</span>

          <button id="wax-seal-btn" type="button" class="rosegold-wax-seal" aria-label="Open love letter">
            ${iconSvg(ICONS.Heart, 26)}
          </button>
          <span id="seal-hint-pill" class="blush-seal-caption font-script">${giftLetter.sealHint}</span>
        </div>

        <div class="letter-paper-wrap" id="letter-paper-wrap" hidden>
          <div class="letter-float-sparkles" aria-hidden="true">
            <span class="lf-spark lf-spark--1">${iconSvg(ICONS.Heart, 14)}</span>
            <span class="lf-spark lf-spark--2">${iconSvg(ICONS.Sparkles, 15)}</span>
            <span class="lf-spark lf-spark--3">${CORNER_BUTTERFLY}</span>
          </div>

          <article id="letter-paper" class="luxury-letter-paper" tabindex="0" aria-label="Birthday letter to Khushi">
            <!-- Subtle Floral Watermark -->
            <svg class="letter-watermark" viewBox="0 0 120 120" aria-hidden="true">
              <g fill="none" stroke="rgba(232, 180, 160, 0.22)" stroke-width="1.5">
                <ellipse cx="60" cy="34" rx="12" ry="22"/>
                <ellipse cx="60" cy="86" rx="12" ry="22"/>
                <ellipse cx="34" cy="60" rx="22" ry="12"/>
                <ellipse cx="86" cy="60" rx="22" ry="12"/>
                <circle cx="60" cy="60" r="10"/>
              </g>
            </svg>

            <span class="paper-corner paper-corner--tl" aria-hidden="true">${CORNER_ROSE}</span>
            <span class="paper-corner paper-corner--tr" aria-hidden="true">${CORNER_BUTTERFLY}</span>
            <span class="paper-corner paper-corner--bl" aria-hidden="true">${iconSvg(ICONS.Heart, 14)}</span>
            <span class="paper-corner paper-corner--br" aria-hidden="true">${CORNER_ROSE}</span>

            <div class="letter-top-row">
              <h2 class="letter-salutation">${giftLetter.salutation}</h2>
              <span class="letter-date-badge">${giftLetter.dateLabel}</span>
            </div>

            ${giftLetter.paragraphs.map((p) => `<p class="letter-line">${p}</p>`).join("")}

            <div class="letter-signoff">
              <div class="letter-signoff-line">${giftLetter.signOff}</div>
              <div class="letter-signature-row">
                <span class="letter-signature">${giftLetter.signature.replace("❤️", "").trim()}</span>
                <span class="letter-sig-heart" aria-hidden="true">${iconSvg(ICONS.Heart, 18)}</span>
              </div>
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
      particleCount: 90,
      spread: 80,
      origin: { y: 0.55 },
      colors: ["#F8C8DC", "#F4D9A6", "#FFF8F5", "#DCC6F5"],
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
    subEl.textContent = "Read every word slowly ♡";

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.45 },
      colors: ["#F8C8DC", "#F4D9A6", "#E8B4A0"],
    });

    if (!prefersReducedMotion()) {
      gsap.to([sealBtn, sealHint], {
        scale: 1.22,
        opacity: 0,
        duration: 0.28,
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
        envShell.hidden = true;
        nextBtn.hidden = false;
        return;
      }

      gsap.fromTo(
        paper,
        { opacity: 0, y: 42 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" }
      );

      // Gracefully move envelope away once letter rises
      gsap.to(envShell, {
        y: -26,
        scale: 0.92,
        opacity: 0,
        duration: 0.55,
        delay: 0.35,
        ease: "power2.inOut",
        onComplete: () => {
          envShell.hidden = true;
        },
      });

      const lines = paper.querySelectorAll(".letter-line, .letter-signoff");
      gsap.fromTo(
        lines,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.42,
          duration: 0.5,
          delay: 0.35,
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
    }, prefersReducedMotion() ? 40 : 450);
  };

  sealBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openEnvelope();
  });
  envShell.addEventListener("click", openEnvelope);
  nextBtn.addEventListener("click", onNext);

  return () => shakeTween?.kill();
}
