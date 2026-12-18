import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const CORNER_ROSE = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#F8C8DC" stroke="#E8B4A0" stroke-width="1.2"/><circle cx="12" cy="12" r="2" fill="#E8B4A0"/></svg>`;
const CORNER_BUTTERFLY = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 12 C8 5, 2 7, 4 12 C5 15, 9 16, 12 13 C15 16, 19 15, 20 12 C22 7, 16 5, 12 12 Z" fill="#DCC6F5" stroke="#E8B4A0" stroke-width="1"/></svg>`;

/**
 * Chapter 6: A Letter for You
 * - Starts with a centered blush-pink envelope and a glowing pink heart wax-seal button
 * - Instruction: "Tap the heart to open your letter"
 * - Next Chapter button is visible but disabled (and forward navigation locked) until
 *   the letter-opening animation finishes
 * - Preserves the original letter text verbatim
 */
export function renderGiftLetter(container, { onNext, setForwardLocked }) {
  const { giftLetter } = CONFIG;

  if (typeof setForwardLocked === "function") {
    setForwardLocked(true);
  }

  container.innerHTML = `
    <section class="chapter letter-chapter" aria-labelledby="gift-heading">
      <header class="chapter-header" data-reveal>
        <h1 id="gift-heading" class="chapter-title">
          A Letter <span class="text-gradient">for You</span>
        </h1>
        <p id="gift-sub" class="chapter-subtitle">Tap the heart to open your letter</p>
      </header>

      <div id="envelope-stage" class="envelope-stage">
        <div id="envelope-shell" class="blush-envelope">
          <div class="blush-env-back"></div>
          <div class="blush-env-flap"></div>
          <div class="blush-env-pocket"></div>
          <div class="blush-silk-ribbon" aria-hidden="true"></div>
          <span class="blush-env-floral blush-env-floral--l" aria-hidden="true">${CORNER_ROSE}</span>
          <span class="blush-env-floral blush-env-floral--r" aria-hidden="true">${CORNER_ROSE}</span>

          <button
            id="wax-seal-btn"
            type="button"
            class="rosegold-wax-seal pink-heart-seal"
            aria-label="Tap the heart to open your letter"
          >
            ${iconSvg(ICONS.Heart, 28)}
          </button>
          <span id="seal-hint-pill" class="blush-seal-caption font-script">Tap the heart to open your letter</span>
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

        <button id="letter-next" type="button" class="btn-primary letter-next-btn" disabled>
          ${iconSvg(ICONS.Sparkles, 18)}
          <span>${giftLetter.cta}</span>
        </button>
      </div>
    </section>
  `;

  const subEl = container.querySelector("#gift-sub");
  const envShell = container.querySelector("#envelope-shell");
  const sealBtn = container.querySelector("#wax-seal-btn");
  const sealHint = container.querySelector("#seal-hint-pill");
  const paperWrap = container.querySelector("#letter-paper-wrap");
  const paper = container.querySelector("#letter-paper");
  const nextBtn = container.querySelector("#letter-next");

  let envOpened = false;
  let animFinished = false;
  const sparkTweens = [];

  const unlockNextButton = () => {
    if (animFinished) return;
    animFinished = true;
    nextBtn.disabled = false;
    nextBtn.classList.add("btn-primary--pulse", "is-unlocked");
    if (typeof setForwardLocked === "function") {
      setForwardLocked(false);
    }
    if (!prefersReducedMotion()) {
      gsap.fromTo(
        nextBtn,
        { scale: 0.96 },
        { scale: 1, duration: 0.4, ease: "back.out(1.6)" }
      );
    }
  };

  const openEnvelope = () => {
    if (envOpened) return;
    envOpened = true;
    haptic([18, 25, 18]);
    envShell.classList.add("is-open");
    subEl.textContent = "Read every word slowly ♡";

    confetti({
      particleCount: 65,
      spread: 70,
      origin: { y: 0.48 },
      colors: ["#F8C8DC", "#FF8FAB", "#F4D9A6", "#FFF8F5"],
    });

    if (!prefersReducedMotion()) {
      gsap.to([sealBtn, sealHint], {
        scale: 1.25,
        opacity: 0,
        duration: 0.3,
        ease: "power2.out",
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
        unlockNextButton();
        return;
      }

      gsap.fromTo(
        paper,
        { opacity: 0, y: 56, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }
      );

      gsap.to(envShell, {
        y: -24,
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
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.35,
          duration: 0.48,
          delay: 0.32,
          ease: "power2.out",
          onComplete: unlockNextButton,
        }
      );

      paperWrap.querySelectorAll(".lf-spark").forEach((sp, i) => {
        sparkTweens.push(
          gsap.to(sp, {
            y: -10,
            duration: 2.2 + i * 0.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          })
        );
      });
    }, prefersReducedMotion() ? 40 : 460);
  };

  sealBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openEnvelope();
  });
  envShell.addEventListener("click", openEnvelope);
  nextBtn.addEventListener("click", () => {
    if (!animFinished) return;
    onNext();
  });

  return () => {
    sparkTweens.forEach((t) => t?.kill());
    if (typeof setForwardLocked === "function") {
      setForwardLocked(false);
    }
  };
}
