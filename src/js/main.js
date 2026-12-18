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
  const musicBtn = document.getElementById("btn-music");
  const eggDialog = document.getElementById("easter-egg-dialog");
  const journeyWrap = document.getElementById("journey-progress");
  const journeyHeartBtn = document.getElementById("journey-heart-btn");
  const journeyHeartIcon = document.getElementById("journey-heart-icon");
  const journeyLabel = document.getElementById("journey-label");
  const journeyPctEl = document.getElementById("journey-pct");
  const journeyFill = document.getElementById("journey-fill");

  if (journeyHeartIcon) {
    journeyHeartIcon.innerHTML = iconSvg(ICONS.Heart, 14);
  }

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

  const COMPLETED_STORAGE_KEY = "vs_completed_chapters";
  const CHAPTER_STORAGE_KEY = "vs_current_chapter";
  const validChapterIds = new Set(CHAPTERS.map((c) => c.id));
  const completedChapters = new Set();
  try {
    const saved = JSON.parse(sessionStorage.getItem(COMPLETED_STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) {
      saved.forEach((id) => {
        if (validChapterIds.has(id)) completedChapters.add(id);
      });
    }
  } catch {
    // Ignore storage errors
  }

  let displayedPct = 0;
  let pctAnimFrame = null;

  const renderJourneyProgress = (animate = true) => {
    const isFinalCompleted =
      currentChapter === CHAPTERS.length - 1 && completedChapters.has("finale");
    const targetPct = isFinalCompleted
      ? 100
      : Math.min(100, Math.round((currentChapter / CHAPTERS.length) * 100));
    if (journeyFill) journeyFill.style.width = `${targetPct}%`;
    if (journeyWrap) {
      journeyWrap.setAttribute("aria-valuenow", String(targetPct));
      journeyWrap.classList.toggle("is-completed", targetPct >= 100);
    }
    if (journeyLabel) {
      journeyLabel.textContent = targetPct >= 100 ? "Journey Completed ♡" : "Your Journey";
    }

    if (!animate || !journeyPctEl) {
      displayedPct = targetPct;
      if (journeyPctEl) journeyPctEl.textContent = `${targetPct}%`;
      return;
    }

    if (pctAnimFrame) cancelAnimationFrame(pctAnimFrame);
    const startPct = displayedPct;
    const startTime = performance.now();
    const duration = 420;
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      displayedPct = Math.round(startPct + (targetPct - startPct) * eased);
      journeyPctEl.textContent = `${displayedPct}%`;
      if (t < 1) {
        pctAnimFrame = requestAnimationFrame(step);
      } else {
        displayedPct = targetPct;
        journeyPctEl.textContent = `${targetPct}%`;
      }
    };
    pctAnimFrame = requestAnimationFrame(step);
  };

  const markChapterDone = (chapterId) => {
    if (!validChapterIds.has(chapterId) || completedChapters.has(chapterId)) return;
    completedChapters.add(chapterId);
    try {
      sessionStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify([...completedChapters]));
    } catch {
      // Ignore storage errors
    }
    renderJourneyProgress(true);
  };

  renderJourneyProgress(false);

  const goToChapter = (idx, { isRestore = false } = {}) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    if (!isRestore && clamped > currentChapter && forwardLocked) {
      haptic([12, 20, 12]);
      return;
    }
    if (!isRestore && clamped > currentChapter && CHAPTERS[currentChapter]) {
      markChapterDone(CHAPTERS[currentChapter].id);
      trackChapterComplete(CHAPTERS[currentChapter].id);
    }
    if (typeof cleanupCurrent === "function") {
      cleanupCurrent();
      cleanupCurrent = null;
    }
    if (sceneLayer) sceneLayer.innerHTML = "";
    forwardLocked = false;

    currentChapter = clamped;
    try {
      sessionStorage.setItem(CHAPTER_STORAGE_KEY, String(currentChapter));
    } catch {
      // Ignore storage errors
    }
    document.body.setAttribute("data-chapter", String(currentChapter));
    renderJourneyProgress(true);

    const isGate = currentChapter === 0;
    header.classList.toggle("is-gate-only", isGate);
    header.hidden = false;
    backBtn.hidden = isGate;

    const ch = CHAPTERS[currentChapter];
    document.title = `${ch.label} · ${CONFIG.siteName}`;
    trackPageView(currentChapter === 0 ? "/" : `/chapter/${ch.id}`, ch.id, ch.label);

    const maybeCleanup = ch.render(stageContainer, {
      onNext: () => {
        markChapterDone(ch.id);
        trackChapterComplete(ch.id);
        forwardLocked = false;
        goToChapter(currentChapter + 1);
      },
      onBack: () => goToChapter(currentChapter - 1),
      onReset: () => {
        completedChapters.clear();
        try {
          sessionStorage.removeItem(COMPLETED_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
        renderJourneyProgress(true);
        goToChapter(1);
      },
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

  // Easter egg: tapping the journey heart 5 times
  let taps = 0;
  let resetTimer = null;
  journeyHeartBtn?.addEventListener("click", () => {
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
        ".wish-card, .lantern-item, .polaroid-card, .gift-box-btn, .wax-seal-btn, [data-celebrate], #btn-celebrate, #btn-celebrate-now"
      );
      if (!card) return;
      if (card.matches("[data-celebrate], #btn-celebrate, #btn-celebrate-now")) {
        markChapterDone("finale");
        trackChapterComplete("finale");
        trackInteraction("experience_completed", "Triggered Celebrate Now Fireworks");
      } else {
        trackInteraction("card_opened", `Interacted with ${card.className.split(" ")[0] || "element"}`);
      }
    },
    { passive: true }
  );

  let initialChapter = 0;
  try {
    const savedIdx = parseInt(sessionStorage.getItem(CHAPTER_STORAGE_KEY) || "0", 10);
    if (Number.isFinite(savedIdx) && savedIdx >= 0 && savedIdx < CHAPTERS.length) {
      initialChapter = savedIdx;
    }
  } catch {
    // Ignore storage errors
  }
  goToChapter(initialChapter, { isRestore: true });
}

bootstrap();
