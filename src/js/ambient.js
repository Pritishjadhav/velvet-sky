import gsap from "gsap";
import { ICONS, iconSvg } from "./icons.js";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isLowEndDevice = () => {
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  return cores <= 4 || mem <= 2 || window.innerWidth <= 480;
};

/**
 * Ambient Night-to-Sunrise layer:
 * - Twinkling stars, drifting fireflies, soft SVG petals & bokeh (capped at ~25 on mobile)
 * - Touch sparkles on every tap (using Lucide Sparkles/Star SVG)
 * - Glowing heart cursor on desktop pointer only
 */
export function initAmbient() {
  if (isLowEndDevice()) {
    document.documentElement.classList.add("low-end");
  }

  const layer = document.getElementById("ambient-layer");
  if (layer && !reducedMotion()) {
    const isMobile = window.innerWidth < 768;
    const starCount = isMobile ? 14 : 26;
    const fireflyCount = isMobile ? 7 : 12;
    const petalCount = isMobile ? 4 : 8;

    for (let i = 0; i < starCount; i++) {
      const s = document.createElement("span");
      s.className = "ambient-star";
      const size = 1.5 + Math.random() * 2.5;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 98}%`;
      s.style.top = `${Math.random() * 72}%`;
      layer.appendChild(s);

      gsap.fromTo(
        s,
        { opacity: 0.15, scale: 0.8 },
        {
          opacity: 0.9,
          scale: 1.25,
          duration: 1.6 + Math.random() * 2.2,
          delay: Math.random() * 2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }
      );
    }

    for (let i = 0; i < fireflyCount; i++) {
      const f = document.createElement("span");
      f.className = "ambient-firefly";
      const size = 3 + Math.random() * 3;
      f.style.width = `${size}px`;
      f.style.height = `${size}px`;
      f.style.left = `${Math.random() * 94 + 3}%`;
      f.style.top = `${20 + Math.random() * 70}%`;
      layer.appendChild(f);

      gsap.to(f, {
        x: (Math.random() - 0.5) * 70,
        y: (Math.random() - 0.5) * 70,
        opacity: 0.85,
        duration: 4 + Math.random() * 4,
        delay: Math.random() * 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }

    for (let i = 0; i < petalCount; i++) {
      const p = document.createElement("span");
      p.className = "ambient-petal";
      p.innerHTML = iconSvg(i % 2 === 0 ? ICONS.Sparkles : ICONS.Heart, 13);
      p.style.left = `${Math.random() * 94 + 3}%`;
      p.style.bottom = "-24px";
      layer.appendChild(p);

      gsap.fromTo(
        p,
        { y: 0, x: 0, opacity: 0, rotation: 0 },
        {
          y: -(window.innerHeight + 80),
          x: (Math.random() - 0.5) * 60,
          opacity: 0.42,
          rotation: 180,
          duration: 10 + Math.random() * 6,
          delay: Math.random() * 6,
          repeat: -1,
          ease: "none",
        }
      );
    }
  }

  // Desktop glowing heart cursor
  const cursor = document.getElementById("heart-cursor");
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  if (cursor && !isTouch && !reducedMotion()) {
    let cx = -100;
    let cy = -100;
    let tx = -100;
    let ty = -100;
    let visible = false;

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        tx = e.clientX;
        ty = e.clientY;
        if (!visible) {
          visible = true;
          cursor.style.opacity = "0.9";
        }
      },
      { passive: true }
    );

    const tick = () => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursor.style.transform = `translate3d(${cx - 11}px, ${cy - 11}px, 0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  document.addEventListener("pointerdown", (e) => {
    if (reducedMotion()) return;
    spawnTapSparkles(e.clientX, e.clientY, isTouch ? 6 : 5);
  });
}

export function spawnTapSparkles(x, y, count = 6) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "tap-sparkle";
    el.innerHTML = iconSvg(i % 2 === 0 ? ICONS.Sparkles : ICONS.Star, 13);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 26 + Math.random() * 34;

    gsap.to(el, {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist - 16,
      scale: 0.35,
      opacity: 0,
      duration: 0.65,
      ease: "power2.out",
      onComplete: () => el.remove(),
    });
  }
}
