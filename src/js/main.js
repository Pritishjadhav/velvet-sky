import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/sections.css";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "./icons.js";
import { music } from "./audio.js";
import { initAmbient } from "./ambient.js";
import { trackPageView, trackChapterComplete, trackInteraction } from "./tracker.js";
import {
  animateChapterEnter,
  attachSwipeNavigation,
  haptic,
} from "./transitions.js";

import { renderLanternGate } from "../sections/lanternGate.js";
import { renderStarHeart } from "../sections/starHeart.js";
import { renderCakeCandles } from "../sections/cakeCandles.js";
import { renderFloatingLanterns } from "../sections/floatingLanterns.js";
import { renderMemoryString } from "../sections/memoryString.js";
import { renderWishCards } from "../sections/wishCards.js";
import { renderGiftLetter } from "../sections/giftLetter.js";
import { renderCelebrateFinale } from "../sections/celebrateFinale.js";

gsap.registerPlugin(ScrollTrigger);

// Index 0 = Entry Gate (header hidden); Indices 1..7 = 7 Story Chapters
const CHAPTERS = [
  { id: "gate", label: "Lantern Gate", render: renderLanternGate },
  { id: "star-heart", label: "The Star Heart", render: renderStarHeart },
  { id: "cake", label: "Cake and Candles", render: renderCakeCandles },
  { id: "lanterns", label: "Floating Lanterns", render: renderFloatingLanterns },
  { id: "memories", label: "The Memory String", render: renderMemoryString },
  { id: "cards", label: "Wish Cards", render: renderWishCards },
  { id: "letter", label: "The Letter", render: renderGiftLetter },
  { id: "finale", label: "Celebrate Now", render: renderCelebrateFinale },
];

let currentChapter = 0;
let cleanupCurrent = null;
let forwardLocked = false;

function bootstrap() {
  const header = document.getElementById("site-header");
  const footerContent = document.getElementById("footer-content");
  const stageContainer = document.getElementById("stage-container");
  const sceneLayer = document.getElementById("scene-layer");
  const stageMain = document.getElementById("stage-main");
  const backBtn = document.getElementById("btn-back");
  const dotsList = document.getElementById("progress-dots");
  const musicBtn = document.getElementById("btn-music");
  const eggDialog = document.getElementById("easter-egg-dialog");

  backBtn.innerHTML = iconSvg(ICONS.ChevronLeft, 20);
  document.getElementById("lightbox-close").innerHTML = iconSvg(ICONS.X, 18);
  document.getElementById("lightbox-prev").innerHTML = iconSvg(ICONS.ChevronLeft, 22);
  document.getElementById("lightbox-next").innerHTML = iconSvg(ICONS.ChevronRight, 22);
  document.getElementById("egg-icon").innerHTML = `${iconSvg(ICONS.Scale, 26)}${iconSvg(ICONS.Heart, 26)}`;

  if (footerContent) {
    footerContent.innerHTML = `
      <p class="footer-line-1">
        <span class="footer-sparkle" aria-hidden="true">${iconSvg(ICONS.Sparkles, 14)}</span>
        <span>Made with</span>
        <span class="footer-heart" aria-hidden="true">${iconSvg(ICONS.Heart, 15)}</span>
        <span>for</span>
        <span class="footer-khushi font-script">${CONFIG.recipientName}</span>
        <span class="footer-sparkle" aria-hidden="true">${iconSvg(ICONS.Sparkles, 14)}</span>
      </p>
      <p class="footer-line-2">27 December · All Your Dreams Shall Come True ✨</p>
    `;
  }
  const eggTitle = document.getElementById("egg-title");
  const eggMsg = document.getElementById("egg-message");
  if (eggTitle) eggTitle.textContent = CONFIG.easterEgg.title;
  if (eggMsg) eggMsg.textContent = CONFIG.easterEgg.message;

  music.attachButton(musicBtn);
  music.initAutoplay();
  initAmbient();

  // Build 7-step progress constellation for Chapters 1..7
  dotsList.innerHTML = CHAPTERS.slice(1)
    .map(
      (ch, i) => `
    <li>
      <button
        type="button"
        class="progress-dot-btn"
        data-chapter-idx="${i + 1}"
        aria-label="Go to ${ch.label}"
      >
        <span class="progress-dot-pip" aria-hidden="true"></span>
        <span class="progress-dot-star" aria-hidden="true">${iconSvg(ICONS.Star, 14)}</span>
      </button>
    </li>`
    )
    .join("");

  const dotBtns = dotsList.querySelectorAll(".progress-dot-btn");

  const goToChapter = (idx) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    if (clamped > currentChapter && forwardLocked) {
      haptic([12, 20, 12]);
      return;
    }
    if (clamped > currentChapter && CHAPTERS[currentChapter]) {
      trackChapterComplete(CHAPTERS[currentChapter].id);
    }
    if (typeof cleanupCurrent === "function") {
      cleanupCurrent();
      cleanupCurrent = null;
    }
    if (sceneLayer) sceneLayer.innerHTML = "";
    forwardLocked = false;

    currentChapter = clamped;
    document.body.setAttribute("data-chapter", String(currentChapter));

    const isGate = currentChapter === 0;
    header.classList.toggle("is-gate-only", isGate);
    header.hidden = false;
    backBtn.hidden = isGate;
    dotsList.closest(".progress-nav").hidden = isGate;

    dotBtns.forEach((btn) => {
      const chIdx = Number(btn.dataset.chapterIdx);
      btn.setAttribute("aria-current", chIdx === currentChapter ? "step" : "false");
      btn.classList.toggle("is-done", chIdx < currentChapter);
    });

    const ch = CHAPTERS[currentChapter];
    document.title = `${ch.label} · ${CONFIG.siteName}`;
    trackPageView(currentChapter === 0 ? "/" : `/chapter/${ch.id}`, ch.id, ch.label);

    const maybeCleanup = ch.render(stageContainer, {
      onNext: () => {
        trackChapterComplete(ch.id);
        forwardLocked = false;
        goToChapter(currentChapter + 1);
      },
      onBack: () => goToChapter(currentChapter - 1),
      onReset: () => goToChapter(1),
      setForwardLocked: (val) => {
        forwardLocked = Boolean(val);
      },
    });

    if (typeof maybeCleanup === "function") {
      cleanupCurrent = maybeCleanup;
    }

    animateChapterEnter(stageContainer);
    stageMain.scrollTo({ top: 0, behavior: "instant" });
  };

  backBtn.addEventListener("click", () => {
    haptic(12);
    goToChapter(currentChapter - 1);
  });

  dotBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.chapterIdx);
      if (target !== currentChapter) {
        haptic(10);
        goToChapter(target);
      }
    });
  });

  attachSwipeNavigation(stageMain, {
    onNext: () => {
      if (currentChapter > 0 && currentChapter < CHAPTERS.length - 1) {
        goToChapter(currentChapter + 1);
      }
    },
    onBack: () => {
      if (currentChapter > 0) goToChapter(currentChapter - 1);
    },
  });

  // Easter egg: tapping the active star 5 times
  let taps = 0;
  let resetTimer = null;
  dotsList.addEventListener("click", (e) => {
    const btn = e.target.closest(".progress-dot-btn");
    if (!btn || btn.getAttribute("aria-current") !== "step") return;
    taps += 1;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { taps = 0; }, 1800);

    if (taps >= 5) {
      taps = 0;
      haptic([20, 30, 20]);
      if (!eggDialog.open) eggDialog.showModal();
    }
  });

  if (eggDialog && !("closedBy" in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const outside = (e) => {
      const r = eggDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    eggDialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e); });
    eggDialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e)) eggDialog.close();
    });
  }

  // Passive interaction & scroll telemetry (no keystrokes or private inputs)
  const scrollMarks = new Set();
  stageMain?.addEventListener(
    "scroll",
    () => {
      const maxScroll = stageMain.scrollHeight - stageMain.clientHeight;
      if (maxScroll <= 40) return;
      const pct = Math.round((stageMain.scrollTop / maxScroll) * 100);
      const ch = CHAPTERS[currentChapter];
      if (pct >= 50 && !scrollMarks.has(`${ch.id}:50`)) {
        scrollMarks.add(`${ch.id}:50`);
        trackInteraction("scroll_progress", `Scrolled 50% in ${ch.label}`);
      }
      if (pct >= 90 && !scrollMarks.has(`${ch.id}:100`)) {
        scrollMarks.add(`${ch.id}:100`);
        trackInteraction("scroll_progress", `Scrolled to bottom in ${ch.label}`);
      }
    },
    { passive: true }
  );

  stageContainer?.addEventListener(
    "click",
    (e) => {
      const card = e.target.closest(
        ".wish-card, .lantern-item, .polaroid-card, .gift-box-btn, .wax-seal-btn, [data-celebrate], #btn-celebrate"
      );
      if (!card) return;
      if (card.matches("[data-celebrate], #btn-celebrate")) {
        trackChapterComplete("finale");
        trackInteraction("experience_completed", "Triggered Celebrate Now Fireworks");
      } else {
        trackInteraction("card_opened", `Interacted with ${card.className.split(" ")[0] || "element"}`);
      }
    },
    { passive: true }
  );

  goToChapter(0);
}

bootstrap();
