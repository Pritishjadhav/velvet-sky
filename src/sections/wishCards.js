import gsap from "gsap";
import confetti from "canvas-confetti";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const CARD_ICONS = [ICONS.Sun, ICONS.Scale, ICONS.Heart, ICONS.Crown, ICONS.Sparkles];

/**
 * Chapter 5: Wish Cards — Fan of 5 face-down cards; tapping flips each in 3D.
 * Once all 5 are flipped, "one more thing…" appears.
 */
export function renderWishCards(container, { onNext }) {
  const { wishCards } = CONFIG;
  const flipped = new Set();

  container.innerHTML = `
    <section class="chapter chapter--wide" aria-labelledby="cards-heading">
      <header class="chapter-header" data-reveal>
        <h1 id="cards-heading" class="chapter-title">
          ${wishCards.title} <span class="text-gradient">${wishCards.titleAccent}</span>
        </h1>
        <p id="cards-sub" class="chapter-subtitle">${wishCards.subtitle}</p>
      </header>

      <div class="cards-fan" data-reveal>
        ${wishCards.cards
          .map(
            (c, i) => `
          <button
            type="button"
            class="flip-card"
            data-cidx="${i}"
            aria-label="Flip compliment card ${i + 1}"
            aria-pressed="false"
          >
            <div class="flip-card-inner">
              <div class="flip-face flip-front">
                <span class="flip-front-num">${c.front}</span>
                ${iconSvg(ICONS.Sparkles, 18)}
              </div>
              <div class="flip-face flip-back" style="background: ${c.gradient};">
                ${iconSvg(CARD_ICONS[i % CARD_ICONS.length], 24)}
                <h2 class="flip-back-title">${c.title}</h2>
                <p class="flip-back-text">${c.text}</p>
              </div>
            </div>
          </button>`
          )
          .join("")}
      </div>

      <button id="cards-next" type="button" class="btn-primary btn-primary--pulse" hidden>
        ${iconSvg(ICONS.Gift, 17)}
        <span>${wishCards.cta.replace("✨", "").trim()}</span>
      </button>
    </section>
  `;

  const nextBtn = container.querySelector("#cards-next");
  const subEl = container.querySelector("#cards-sub");

  container.querySelectorAll(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.dataset.cidx);
      if (flipped.has(idx)) return;
      flipped.add(idx);
      haptic(14);

      card.classList.add("is-flipped");
      card.setAttribute("aria-pressed", "true");

      if (flipped.size === wishCards.cards.length) {
        subEl.textContent = "All five revealed ✨";
        nextBtn.hidden = false;
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.7 },
          colors: ["#ff8fab", "#ffd27a", "#a66cff"],
        });
        if (!prefersReducedMotion()) {
          gsap.fromTo(
            nextBtn,
            { opacity: 0, scale: 0.88 },
            { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.7)" }
          );
        }
      }
    });
  });

  nextBtn.addEventListener("click", onNext);
}
