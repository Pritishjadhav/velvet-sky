import gsap from "gsap";

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function haptic(pattern = 14) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(pattern);
  }
}

/**
 * Cinematic transition between chapters: fade, slight zoom, blur-to-sharp,
 * and staggered element reveals (0.08s).
 */
export function animateChapterEnter(container) {
  if (prefersReducedMotion()) {
    gsap.set(container, { opacity: 1, scale: 1, filter: "none" });
    return;
  }

  const items = container.querySelectorAll("[data-reveal]");
  gsap.killTweensOf(container);
  gsap.killTweensOf(items);

  gsap.fromTo(
    container,
    { opacity: 0, scale: 0.97, filter: "blur(6px)" },
    {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      duration: 0.5,
      ease: "power2.out",
      clearProps: "transform,filter",
    }
  );

  if (items.length) {
    gsap.fromTo(
      items,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.48,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
      }
    );
  }
}

/**
 * Swipe left/right (or up/down when at top/bottom) to navigate chapters.
 */
export function attachSwipeNavigation(el, { onNext, onBack }) {
  let sx = 0;
  let sy = 0;
  let active = false;

  el.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest("[data-no-stage-swipe]")) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      active = true;
    },
    { passive: true }
  );

  el.addEventListener(
    "touchend",
    (e) => {
      if (!active) return;
      active = false;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;

      // Horizontal swipe
      if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) onNext();
        else onBack();
      }
    },
    { passive: true }
  );
}
