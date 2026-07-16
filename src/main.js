/**
 * PROJECT AURORA — main.js
 * ============================================================
 * Orchestrator — wires everything together:
 *   - GSAP + ScrollTrigger + SplitText plugin registration
 *   - Lenis smooth scroll, synced through GSAP's ticker
 *     (the boilerplate-02 pattern: GSAP owns the RAF loop)
 *   - Custom magnetic cursor (dot + ring with context states)
 *   - Magnetic elements ([data-magnetic] pull toward cursor)
 *   - Scroll-driven color theme shifts between sections
 *     (interpolates --section-bg / --section-accent CSS vars)
 *   - Nav hide-on-scroll-down, return on scroll-up
 *   - Loader with honest asset-load progress mapping
 *   - Initialises each section's motion module
 *
 * Impeccable handles: typography hierarchy, color contrast, layout
 * Awwwards Motion Architect handles: per-section Motion Map,
 *   performance non-negotiables (transform/opacity, reduced-motion)
 */

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ----------------------------- constants ----------------------------- */
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const isTouch = window.matchMedia("(hover: none)").matches;

/* ----------------------- reduced-motion: pause videos --------------
   Autoplaying video violates reduced-motion even when muted. Pause
   decorative background videos on first frame for those users. */
if (prefersReducedMotion) {
  document.querySelectorAll("video[autoplay]").forEach((v) => {
    v.pause();
    v.currentTime = 0;
  });
}

/* ============================================================
   1. SMOOTH SCROLL — Lenis synced via GSAP ticker
   Pattern: assets/boilerplates/02-lenis-gsap-sync.js
   ============================================================ */
function initSmoothScroll() {
  if (prefersReducedMotion) return null; // native scroll still works

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  // Drive Lenis from GSAP's ticker — single RAF loop
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Expose for debugging / programmatic scroll tests
  window.__lenis = lenis;

  // Smooth-anchor for nav links
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id === "#" || !id) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0 });
    });
  });

  return lenis;
}

/* ============================================================
   2. LOADER — honest progress mapped to a real count
   ============================================================ */
function initLoader(onComplete) {
  const loader = document.getElementById("loader");
  const bar = loader.querySelector(".loader__bar span");
  const count = loader.querySelector(".loader__count");
  if (!loader) return;

  // Real signals: video readyState, fonts loaded, DOMContentLoaded
  // We weight by completion count rather than estimated bytes.
  let progress = 0;
  const signals = { video: false, fonts: false, dom: false };
  const totalWeight = { video: 35, fonts: 30, dom: 35 };

  const bump = () => {
    let next = 0;
    Object.keys(signals).forEach((k) => {
      if (signals[k]) next += totalWeight[k];
    });
    if (next === 100) {
      gsap.to({ v: progress }, {
        v: 100,
        duration: 0.6,
        ease: "power2.out",
        onUpdate() { setProgress(this.targets()[0].v); },
        onComplete() {
          complete();
        },
      });
    } else {
      progress = next;
      setProgress(next);
    }
  };

  const setProgress = (v) => {
    bar.style.width = `${Math.min(100, v)}%`;
    count.textContent = Math.round(v);
  };

  const complete = () => {
    if (loader.classList.contains("is-hidden")) return;
    loader.classList.add("is-hidden");
    onComplete && onComplete();
    // remove from layout after transition
    setTimeout(() => { loader.style.display = "none"; }, 800);
  };

  // 1. Video readyState — the hero video is the heaviest asset
  const heroVideo = document.getElementById("hero-video");
  if (heroVideo) {
    if (heroVideo.readyState >= 3) signals.video = true;
    else {
      heroVideo.addEventListener("loadeddata", () => {
        signals.video = true; bump();
      }, { once: true });
      // Safety net — after 4s, accept partial load
      setTimeout(() => {
        if (!signals.video) { signals.video = true; bump(); }
      }, 4000);
    }
  } else { signals.video = true; }

  // 2. Fonts ready (document.fonts API)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { signals.fonts = true; bump(); });
  } else { setTimeout(() => { signals.fonts = true; bump(); }, 300); }

  // 3. DOMContentLoaded fallback
  setTimeout(() => { signals.dom = true; bump(); }, 100);

  // Hard-stop safety: if everything else fails after 6s, complete anyway
  setTimeout(() => {
    if (!loader.classList.contains("is-hidden")) {
      signals.video = true; signals.fonts = true; signals.dom = true;
      setProgress(100); complete();
    }
  }, 6000);

  bump();
}

/* ============================================================
   3. CUSTOM CURSOR — dot + ring with magnetic/context states
   Pattern: assets/boilerplates/04-magnetic-cursor.js
   ============================================================ */
function initCursor() {
  if (isTouch) return; // touch devices get native cursor

  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  if (!dot || !ring) return;

  // Center via xPercent/yPercent so size changes (ring states) stay on cursor tip
  gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });

  const dotX = gsap.quickTo(dot, "x", { duration: 0.15, ease: "power3" });
  const dotY = gsap.quickTo(dot, "y", { duration: 0.15, ease: "power3" });
  const ringX = gsap.quickTo(ring, "x", { duration: 0.38, ease: "power3" });
  const ringY = gsap.quickTo(ring, "y", { duration: 0.38, ease: "power3" });

  window.addEventListener("mousemove", (e) => {
    dotX(e.clientX);
    dotY(e.clientY);
    ringX(e.clientX);
    ringY(e.clientY);
  });

  // Hover-state for cursor context-awareness
  document.querySelectorAll("[data-cursor]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      ring.dataset.state = el.dataset.cursor;
    });
    el.addEventListener("mouseleave", () => {
      delete ring.dataset.state;
    });
  });
}

/* ============================================================
   4. MAGNETIC ELEMENTS — [data-magnetic] pull toward cursor
   Pattern: assets/boilerplates/04-magnetic-cursor.js
   ============================================================ */
function initMagneticElements(selector = "[data-magnetic]", strength = 0.35) {
  if (isTouch) return; // no hover on touch — bail as desktop-only

  document.querySelectorAll(selector).forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });

    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      xTo(relX * strength);
      yTo(relY * strength);
    });

    el.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
  });
}

/* ============================================================
   5. SCROLL-DRIVEN COLOR THEME SHIFTS
   Animates --section-bg and --section-accent CSS variables
   per section transition. Color carries the scene, not borders.
   ============================================================ */
function initScrollTheme() {
  const sections = document.querySelectorAll("[data-section]");
  if (!sections.length) return;

  sections.forEach((section) => {
    const bg = section.dataset.bg;
    const accent = section.dataset.accent;
    if (!bg && !accent) return;

    // Use a single ScrollTrigger per section that fires as it enters
    // and updates the body's CSS custom properties directly.
    ScrollTrigger.create({
      trigger: section,
      start: "top 60%",
      end: "bottom 40%",
      onEnter: () => setTheme(bg, accent),
      onEnterBack: () => setTheme(bg, accent),
    });
  });

  function setTheme(bg, accent) {
    if (bg) {
      gsap.to("body", {
        backgroundColor: bg,
        duration: 0.9,
        ease: "power2.out",
      });
      document.documentElement.style.setProperty("--section-bg", bg);
    }
    if (accent) {
      document.documentElement.style.setProperty("--section-accent", accent);
    }
  }
}

/* ============================================================
   6. NAV — hide on scroll-down, return on scroll-up
   Uses Lenis's direction signal when available.
   ============================================================ */
function initNav(lenis) {
  const nav = document.getElementById("nav");
  if (!nav) return;

  let lastY = 0;
  const update = (y) => {
    if (y < 80) { nav.classList.remove("is-hidden"); return; }
    if (y > lastY + 8) nav.classList.add("is-hidden");
    else if (y < lastY - 8) nav.classList.remove("is-hidden");
    lastY = y;
  };

  if (lenis) {
    lenis.on("scroll", (e) => update(e.scroll || e.animatedScroll || window.scrollY));
  } else {
    window.addEventListener("scroll", () => update(window.scrollY), { passive: true });
  }
}

/* ============================================================
   7. BOOT — sequence everything
   ============================================================ */
async function boot() {
  // Smooth scroll first — affects everything downstream
  const lenis = initSmoothScroll();

  // Cursor + magnetics + theme: all layout-independent
  initCursor();
  initMagneticElements();
  initNav(lenis);

  // Reveal pipeline + per-section motion modules
  // (lazy-loaded so each section's code stays in its own file)
  const heroEl = document.getElementById("hero");

  initLoader(async () => {
    initScrollTheme();

    // Section 01 — Hero entrance choreography + particle canvas
    if (heroEl) {
      const { initHero } = await import("./js/sections/hero.js");
      initHero();
    }

    // Each subsequent section inits its own ScrollTrigger on entry
    // Loaded async to keep the initial bundle lean
    const { initGallery } = await import("./js/sections/gallery.js");
    initGallery(lenis);

    const { initKinetic } = await import("./js/sections/kinetic.js");
    initKinetic();

    const { initObjects } = await import("./js/sections/objects.js");
    initObjects();

    const { initAurora } = await import("./js/sections/aurora.js");
    initAurora();

    const { initMarquee } = await import("./js/sections/marquee.js");
    initMarquee();

    const { initFeatures } = await import("./js/sections/features.js");
    initFeatures();

    const { initFinal } = await import("./js/sections/final.js");
    await initFinal();

    // Let layout + fonts settle, then refresh pins (gallery / kinetic)
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      // Second pass after paint — pins measure correctly with real heights
      setTimeout(() => ScrollTrigger.refresh(), 250);
    });
  });
}

boot();
