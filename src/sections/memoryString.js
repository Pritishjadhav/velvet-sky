import gsap from "gsap";
import { CONFIG } from "../config.js";
import { ICONS, iconSvg } from "../js/icons.js";
import { haptic, prefersReducedMotion } from "../js/transitions.js";

const MEM_ICONS = {
  cake: ICONS.Cake,
  scale: ICONS.Scale,
  sparkles: ICONS.Sparkles,
};

/**
 * Chapter 4: The Memory String
 * - Full-width catenary fairy-light string across viewport with twinkling bulbs
 * - Polaroids hanging from wooden pegs with gentle breeze sway, thicker cream frames,
 *   Dancing Script title + Lucide SVG icon, full 1-line subtitle (never truncated)
 * - Desktop: 3 centered in a row; Mobile: horizontal snap-scroll with pagination dots
 * - Native <dialog> lightbox with swipe & 40px+ gap before CTA
 */
export function renderMemoryString(container, { onNext }) {
  const { memoryString } = CONFIG;
  const items = memoryString.memories;
  const sceneLayer = document.getElementById("scene-layer");

  if (sceneLayer) {
    sceneLayer.innerHTML = `
      <div class="memory-sky-wire-wrap">
        <svg class="memory-catenary-svg" viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path d="M0,18 Q720,76 1440,18" fill="none" stroke="rgba(255, 210, 122, 0.48)" stroke-width="2.2" />
          ${Array.from({ length: 15 })
            .map((_, i) => {
              const t = (i + 0.5) / 15;
              const x = t * 1440;
              const y = (1 - t) * (1 - t) * 18 + 2 * (1 - t) * t * 76 + t * t * 18;
              const color = i % 2 === 0 ? "#ffd27a" : "#ff8fab";
              return `<circle class="fairy-bulb" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${color}" style="animation-delay:${(i % 5) * 0.25}s" />`;
            })
            .join("")}
        </svg>
      </div>
    `;
  }

  container.innerHTML = `
    <section class="chapter chapter--wide memory-chapter" aria-labelledby="mem-heading">
      <header class="chapter-header" data-reveal>
        <h1 id="mem-heading" class="chapter-title">
          ${memoryString.title} <span class="text-gradient">${memoryString.titleAccent}</span>
        </h1>
        <p class="chapter-subtitle">${memoryString.subtitle}</p>
      </header>

      <div class="memory-string-stage" data-reveal data-no-stage-swipe>
        <div id="memory-rail" class="memory-rail">
          ${items
            .map((m, i) => {
              const iconDef = MEM_ICONS[m.icon] || ICONS.Sparkles;
              return `
            <button
              type="button"
              class="hanging-polaroid ${i === 1 ? "is-center" : ""}"
              data-mem="${i}"
              style="transform: rotate(${m.sway}deg);"
              aria-label="Open photo: ${m.title}"
            >
              <span class="wooden-peg" aria-hidden="true"></span>
              <div class="polaroid-frame">
                <img src="${m.src}" alt="${m.title}" loading="${i === 0 ? "eager" : "lazy"}" decoding="async" />
              </div>
              <div class="polaroid-caption-area">
                <h2 class="polaroid-title font-script">
                  ${iconSvg(iconDef, 17)}
                  <span>${m.title}</span>
                </h2>
                <p class="polaroid-sub">${m.subtitle}</p>
              </div>
            </button>`;
            })
            .join("")}
        </div>

        <div class="memory-mobile-meta">
          <span class="memory-swipe-hint">Swipe photos</span>
          <div class="memory-dots" id="memory-dots">
            ${items
              .map((_, i) => `<span class="mem-dot ${i === 0 ? "is-active" : ""}"></span>`)
              .join("")}
          </div>
        </div>
      </div>

      <button id="mem-next" type="button" class="btn-primary btn-primary--pulse memory-cta" data-reveal>
        ${iconSvg(ICONS.Sparkles, 18)}
        <span>${memoryString.cta}</span>
      </button>
    </section>
  `;

  const rail = container.querySelector("#memory-rail");
  const polaroids = container.querySelectorAll(".hanging-polaroid");
  const memDots = container.querySelectorAll(".mem-dot");

  if (!prefersReducedMotion()) {
    polaroids.forEach((el, i) => {
      gsap.to(el, {
        rotation: -items[i].sway,
        duration: 3 + i * 0.45,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });
  }

  // Update active dot on mobile scroll
  rail.addEventListener(
    "scroll",
    () => {
      const center = rail.scrollLeft + rail.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      polaroids.forEach((card, i) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(center - cardCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      memDots.forEach((d, i) => d.classList.toggle("is-active", i === bestIdx));
      polaroids.forEach((c, i) => c.classList.toggle("is-center", i === bestIdx));
    },
    { passive: true }
  );

  // Native <dialog> Lightbox
  const dialog = document.getElementById("memory-lightbox");
  const imgEl = document.getElementById("lightbox-img");
  const catEl = document.getElementById("lightbox-category");
  const titleEl = document.getElementById("lightbox-title");
  const capEl = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  let cur = 0;
  const showMem = (idx) => {
    cur = (idx + items.length) % items.length;
    const item = items[cur];
    imgEl.src = item.src;
    imgEl.alt = item.title;
    catEl.textContent = item.category;
    titleEl.textContent = item.title;
    capEl.textContent = `“${item.subtitle}”`;
  };

  polaroids.forEach((btn) => {
    btn.addEventListener("click", () => {
      haptic(12);
      showMem(Number(btn.dataset.mem));
      if (!dialog.open) {
        dialog.showModal();
        if (!prefersReducedMotion()) {
          gsap.fromTo(
            dialog.querySelector(".lightbox-card"),
            { opacity: 0, scale: 0.9 },
            { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }
          );
        }
      }
    });
  });

  closeBtn.onclick = () => dialog.close();
  prevBtn.onclick = () => showMem(cur - 1);
  nextBtn.onclick = () => showMem(cur + 1);

  if (!("closedBy" in HTMLDialogElement.prototype) && !dialog.dataset.fallbackBound) {
    dialog.dataset.fallbackBound = "1";
    let pressedOutside = false;
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e); });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    });
  }

  let lbStartX = 0;
  dialog.ontouchstart = (e) => { lbStartX = e.touches[0].clientX; };
  dialog.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - lbStartX;
    if (Math.abs(dx) > 55) {
      if (dx < 0) showMem(cur + 1);
      else showMem(cur - 1);
    }
  };

  container.querySelector("#mem-next").addEventListener("click", onNext);
}
