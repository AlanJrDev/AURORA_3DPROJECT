/**
 * SECTION 01 — HERO (Tier 3-4 signature moment)
 * ============================================================
 * Entrance choreography — ONE gsap.timeline() sequencing:
 *   1. fade-in video bg                   (~0.4s)
 *   2. grain + noise reveal               (~0.4s overlap)
 *   3. spline canvas rises                (~0.5s)
 *   4. particle layer starts firing       (~continuous)
 *   5. title cracks open word-by-word     (~1.4s)
 *   6. CTA cluster scale-fades in         (~0.5s)
 *   7. scroll indicator drops             (~0.4s)
 *
 * Each title word has its own reveal style:
 *   crack       — chars scatter inward then realign
 *   horizontal  — slides from left (translateX)
 *   explode     — scale 4→1 with blur settle
 *   draw        — letter-by-letter via clip-path mask
 *
 * Particle layer: lightweight canvas dot field drifting upward,
 * screen-blend over the video. Will-change strict, transform per-frame.
 * Reduced-motion: full content visible at rest, no scrub/particles.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const isTouch = window.matchMedia("(hover: none)").matches;

export function initHero() {
  const hero = document.getElementById("hero");
  if (!hero) return;

  const video = document.getElementById("hero-video");
  const particles = document.getElementById("hero-particles");

  if (prefersReducedMotion) {
    showStatic();
    return;
  }

  /* ---------- 1. Hero entrance timeline ---------- */
  const words = hero.querySelectorAll(".hero__title .word__inner");

  // Pre-set each word to its initial hidden state per reveal style
  words.forEach((word) => {
    const style = word.parentElement.dataset.revealStyle;
    if (style === "crack") {
      gsap.set(word, { opacity: 0, scale: 1.4, filter: "blur(12px)" });
    } else if (style === "horizontal") {
      gsap.set(word, { opacity: 0, xPercent: -120 });
    } else if (style === "explode") {
      gsap.set(word, { opacity: 0, scale: 4, filter: "blur(30px)" });
    } else if (style === "draw") {
      gsap.set(word, {
        opacity: 1,
        clipPath: "inset(0 100% 0 0)",
      });
    }
  });

  // Initial states for non-title elements (no xPercent on scroll-indicator —
  // it is centered with CSS left/right + margin so GSAP y stays clean)
  gsap.set(".hero__kicker", { opacity: 0, y: 16 });
  gsap.set(".hero__cta", { opacity: 0, y: 24, scale: 0.96 });
  gsap.set(".hero__scroll-indicator", { opacity: 0, y: 12 });
  gsap.set(".hero__overlay, .hero__noise, .hero__vignette", { opacity: 0 });
  gsap.set(".hero__particles", { opacity: 0 });
  gsap.set(".hero__spline-canvas", { opacity: 0, scale: 1.4 });
  gsap.set("#hero-video", { opacity: 0.001, scale: 1.18 }); // keep 0.001 so first paint isn't pure black flash

  // The hero entrance choreography — one timeline driving everything
  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    onComplete: () => {
      // Start particles once the entrance has landed
      startParticles();
      startSpline();
    },
  });

  tl.to("#hero-video", { opacity: 1, scale: 1.08, duration: 1.2, ease: "power2.out" }, 0)
    .to(".hero__overlay, .hero__noise, .hero__vignette", { opacity: 1, duration: 0.7 }, 0.2)
    .to(".hero__kicker", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.4)
    .to(".hero__spline-canvas", { opacity: 0.7, scale: 1, duration: 1.1, ease: "power3.out" }, 0.5)
    .to(".hero__particles", { opacity: 0.55, duration: 0.6 }, 0.6)
    // Title — word-by-word, each with its own reveal style
    .to(
      words[0],
      { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1, ease: "power4.out" },
      0.6
    )
    .to(
      words[1],
      { opacity: 1, xPercent: 0, duration: 0.7, ease: "power3.out" },
      "-=0.7"
    )
    .to(
      words[2],
      { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.1, ease: "power4.out" },
      "-=0.5"
    )
    .to(
      words[3],
      { clipPath: "inset(0 0% 0 0)", duration: 1, ease: "power3.inOut" },
      "-=0.6"
    )
    .to(".hero__cta", { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out" }, "-=0.4")
    .to(".hero__scroll-indicator", { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "-=0.2");

  /* ---------- 2. Hero exit scrub (as scroll begins) ---------- */
  // As the user scrolls past the hero, the title drifts up + fades,
  // and particles drift horizontally to set up the next section.
  gsap.to(".hero__content", {
    opacity: 0,
    y: -80,
    ease: "none",
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });

  gsap.to(".hero__video", {
    scale: 1.4,
    ease: "none",
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });

  gsap.to(".hero__spline-canvas", {
    y: -200,
    opacity: 0,
    ease: "none",
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });

  /* ---------- 3. Particle field — lightweight canvas ---------- */
  function startParticles() {
    const canvas = particles;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = canvas.offsetWidth;
    let h = canvas.offsetHeight;

    const resize = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Low particle count — prefers depth over quantity
    const count = isTouch ? 40 : 80;
    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(Math.random() * 0.6 + 0.15),
      a: Math.random() * 0.4 + 0.2,
    }));

    let running = true;
    let raf;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      dots.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        ctx.beginPath();
        ctx.fillStyle = `rgba(0, 212, 255, ${p.a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (running) raf = requestAnimationFrame(draw);
    };
    draw();

    // Pause when scrolled past hero
    ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      onToggle: (self) => {
        if (!self.isActive && running) { running = false; cancelAnimationFrame(raf); }
        else if (self.isActive && !running) { running = true; draw(); }
      },
    });
  }

  /* ---------- 4. Spline scene — slow ambient rotation ---------- */
  function startSpline() {
    // The full Spline runtime URL would be loaded via @splinetool/viewer
    // For now, we ship a procedural placeholder: a rotating wire prism
    // painted on the canvas. Real Spline integration would swap this for
    // the Spline runtime loading scene.splinecode.
    const canvas = document.getElementById("hero-spline");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = canvas.offsetWidth, h = canvas.offsetHeight;

    const resize = () => {
      w = canvas.offsetWidth; h = canvas.offsetHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let rot = 0;
    let running = true;
    let raf;

    const drawPrism = () => {
      const cx = w / 2, cy = h / 2;
      const r = Math.min(w, h) * 0.22;
      ctx.clearRect(0, 0, w, h);

      const verts = [];
      for (let i = 0; i < 6; i++) {
        const a = rot + (i / 6) * Math.PI * 2;
        verts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.5 });
      }

      ctx.strokeStyle = "rgba(0, 212, 255, 0.45)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < verts.length; i++) {
        ctx.beginPath();
        ctx.moveTo(verts[i].x, verts[i].y);
        ctx.lineTo(verts[(i + 1) % verts.length].x, verts[(i + 1) % verts.length].y);
        ctx.stroke();
        // diagonals for a wire-frame look
        ctx.beginPath();
        ctx.moveTo(verts[i].x, verts[i].y);
        ctx.lineTo(verts[(i + 2) % verts.length].x, verts[(i + 2) % verts.length].y);
        ctx.globalAlpha = 0.18;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (running && !prefersReducedMotion) {
        rot += 0.003;
        raf = requestAnimationFrame(drawPrism);
      }
    };
    drawPrism();

    ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      onToggle: (self) => {
        if (!self.isActive && running) { running = false; cancelAnimationFrame(raf); }
        else if (self.isActive && !running) { running = true; drawPrism(); }
      },
    });
  }

  function showStatic() {
    // Reduced-motion fallback: everything shown at rest
    gsap.set(".hero__title .word__inner", { opacity: 1, scale: 1, xPercent: 0, filter: "none", clipPath: "none" });
    gsap.set(".hero__kicker, .hero__cta, .hero__scroll-indicator, .hero__overlay, .hero__noise, .hero__vignette, .hero__particles, .hero__spline-canvas", { opacity: 1, y: 0, scale: 1, xPercent: 0, filter: "none" });
    gsap.set(".hero__spline-canvas", { opacity: 0.4 });
    gsap.set(".hero__particles", { opacity: 0.3 });
  }
}
