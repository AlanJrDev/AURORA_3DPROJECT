/**
 * SECTION 06 — INFINITE MARQUEE (Tier 1)
 * ============================================================
 * Seamless infinite strip — never an empty moment:
 *
 *   .marquee
 *     .marquee__inner          ← GSAP translates this
 *       .marquee__unit (A)     ← width ≥ 1.25 × viewport
 *       .marquee__unit (B)     ← exact clone of A
 *
 * Loop = translate inner by exactly one unit width.
 * When the tween snaps back, unit B sits where A was → no gap.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

export function initMarquee() {
  const section = document.getElementById("marquee");
  if (!section) return;

  // Remove legacy CSS keyframe injections from older builds
  document.getElementById("marquee-keyframes")?.remove();

  const rows = [...section.querySelectorAll(".marquee")];
  if (!rows.length) return;

  /** Controllers with swappable tween refs (resize-safe) */
  const controllers = rows.map((row, i) => {
    const reverse = row.classList.contains("marquee--alt") || i % 2 === 1;
    const duration = reverse ? 34 : 26;
    return createRowController(row, { reverse, duration });
  }).filter(Boolean);

  if (!controllers.length) return;

  if (prefersReducedMotion) {
    controllers.forEach((c) => c.pause());
    return;
  }

  /* ---- Scroll velocity nudges speed, never the transform path ---- */
  let lastY = window.scrollY;
  let lastT = performance.now();
  let active = false;
  let settle = null;

  const setScale = (s) => controllers.forEach((c) => c.timeScale(s));

  const onScroll = () => {
    if (!active) return;
    const y = window.scrollY;
    const now = performance.now();
    const dt = Math.max(now - lastT, 1);
    const v = Math.abs((y - lastY) / dt);
    setScale(1 + Math.min(v * 0.03, 1.5));
    lastY = y;
    lastT = now;
    clearTimeout(settle);
    settle = setTimeout(() => setScale(1), 150);
  };

  const playAll = () => controllers.forEach((c) => c.play());
  const pauseAll = () => {
    setScale(1);
    controllers.forEach((c) => c.pause());
  };

  ScrollTrigger.create({
    trigger: section,
    start: "top 95%",
    end: "bottom 5%",
    onEnter: () => {
      active = true;
      playAll();
      window.addEventListener("scroll", onScroll, { passive: true });
    },
    onEnterBack: () => {
      active = true;
      playAll();
      window.addEventListener("scroll", onScroll, { passive: true });
    },
    onLeave: () => {
      active = false;
      window.removeEventListener("scroll", onScroll);
      pauseAll();
    },
    onLeaveBack: () => {
      active = false;
      window.removeEventListener("scroll", onScroll);
      pauseAll();
    },
  });

  if (ScrollTrigger.isInViewport(section, 0.05)) playAll();

  /* ---- Rebuild on resize so unit width stays correct ---- */
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const wasPlaying = active;
      controllers.forEach((c) => c.rebuild());
      if (wasPlaying) playAll();
    }, 150);
  });

  /* ---- Caption ---- */
  const copy = section.querySelector(".marquee__copy");
  if (copy) {
    gsap.fromTo(
      copy,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },
      }
    );
  }
}

/**
 * Build a seamless row and return a small controller { play, pause, timeScale, rebuild }.
 */
function createRowController(row, { reverse = false, duration = 28 } = {}) {
  const existing = [...row.querySelectorAll(".marquee__track, .marquee__phrase")];
  let source =
    existing.map((el) => el.innerHTML).find((t) => t && t.trim()) ||
    "DESIGN&nbsp;·&nbsp;MOTION&nbsp;·&nbsp;TECHNOLOGY&nbsp;·&nbsp;EMOTION&nbsp;·&nbsp;FUTURE&nbsp;·&nbsp;STUDIO&nbsp;·&nbsp;CINEMA&nbsp;·&nbsp;";

  if (!/(&nbsp;|\s)$/.test(source)) source += "&nbsp;";

  // Cache original text; rebuild uses this
  row.dataset.marqueeSource = source;
  row.dataset.marqueeReverse = reverse ? "1" : "0";
  row.dataset.marqueeDuration = String(duration);

  let tween = null;
  let inner = null;

  const build = () => {
    const progress = tween ? tween.progress() : 0;
    const ts = tween ? tween.timeScale() : 1;
    const playing = tween ? !tween.paused() : false;
    if (tween) tween.kill();

    const src = row.dataset.marqueeSource;
    const isReverse = row.dataset.marqueeReverse === "1";
    const dur = parseFloat(row.dataset.marqueeDuration) || 28;

    row.innerHTML = "";
    row.classList.remove("marquee--alt");

    inner = document.createElement("div");
    inner.className = "marquee__inner";

    const unitA = document.createElement("div");
    unitA.className = "marquee__unit";

    const seed = document.createElement("span");
    seed.className = "marquee__phrase";
    seed.innerHTML = src;
    unitA.appendChild(seed);

    // Pad until wider than viewport — guarantees full coverage at every frame
    const minW = Math.max(window.innerWidth * 1.25, 900);
    let guard = 0;
    // Attach temporarily for measurement
    inner.appendChild(unitA);
    row.appendChild(inner);
    while (unitA.scrollWidth < minW && guard < 32) {
      unitA.appendChild(seed.cloneNode(true));
      guard++;
    }

    const unitB = unitA.cloneNode(true);
    unitB.setAttribute("aria-hidden", "true");
    inner.appendChild(unitB);

    const unitWidth = unitA.getBoundingClientRect().width;
    if (!unitWidth || unitWidth < 10) {
      tween = null;
      return;
    }

    // Reverse: start shifted so left edge is always filled, animate toward 0
    // Forward: start at 0, animate to -unitWidth
    if (isReverse) {
      gsap.set(inner, { x: -unitWidth, force3D: true });
      tween = gsap.to(inner, {
        x: 0,
        duration: dur,
        ease: "none",
        repeat: -1,
        force3D: true,
      });
    } else {
      gsap.set(inner, { x: 0, force3D: true });
      tween = gsap.to(inner, {
        x: -unitWidth,
        duration: dur,
        ease: "none",
        repeat: -1,
        force3D: true,
      });
    }

    tween.progress(progress).timeScale(ts);
    if (!playing && !ScrollTrigger.isInViewport(row.closest("section") || row, 0.05)) {
      tween.pause();
    }
  };

  build();

  return {
    play: () => tween && tween.play(),
    pause: () => tween && tween.pause(),
    timeScale: (s) => tween && tween.timeScale(s),
    rebuild: build,
  };
}
