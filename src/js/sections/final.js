/**
 * SECTION 08 — FINAL HERO / LET'S BEGIN (Tier 4)
 * ============================================================
 * - Title reveal choreography (GSAP)
 * - Spline scene:
 *     · mouse parallax (translate on .final__spline-parallax)
 *     · horizontal-only rotate interaction (drag left/right)
 *       — no vertical orbit, no free look
 */

import "@splinetool/viewer";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const isTouch = window.matchMedia("(hover: none)").matches;

export async function initFinal() {
  const section = document.getElementById("contact");
  if (!section) return;

  const title = section.querySelector(".final__title");
  if (!title) return;

  const words = title.querySelectorAll(".word__inner");
  const spline = document.getElementById("final-spline");
  const stage = document.getElementById("final-spline-stage");
  const parallaxEl =
    document.getElementById("final-spline-parallax") || spline;

  /* ---------- Spline load + reveal ---------- */
  if (spline) {
    try {
      await customElements.whenDefined("spline-viewer");
      spline.addEventListener(
        "load",
        () => {
          parallaxEl?.classList.add("is-visible");
          spline.classList.add("is-visible");
        },
        { once: true }
      );
      spline.addEventListener("error", (e) => {
        console.error("[Aurora/Spline] scene error:", e?.detail || e);
      });
      setTimeout(() => {
        if (!parallaxEl?.classList.contains("is-visible")) {
          parallaxEl?.classList.add("is-visible");
          spline.classList.add("is-visible");
        }
      }, 8000);
    } catch (e) {
      console.error("[Aurora/Spline] whenDefined failed:", e);
    }
  }

  /* ---------- Spline: parallax + horizontal rotate ---------- */
  if (stage && parallaxEl && !prefersReducedMotion) {
    initSplineParallaxAndYaw(section, stage, parallaxEl);
  } else if (parallaxEl) {
    parallaxEl.classList.add("is-visible");
  }

  if (prefersReducedMotion) {
    gsap.set(words, {
      opacity: 1,
      scale: 1,
      xPercent: 0,
      filter: "none",
      clipPath: "none",
    });
    parallaxEl?.classList.add("is-visible");
    return;
  }

  /* ---------- Title reveal ---------- */
  const labels = Array.from(words).map(
    (w) => w.parentElement.dataset.revealStyle
  );

  words.forEach((word, i) => {
    const style = labels[i];
    if (style === "crack") {
      gsap.set(word, { opacity: 0, scale: 1.4, filter: "blur(12px)" });
    } else if (style === "horizontal") {
      gsap.set(word, { opacity: 0, xPercent: -120 });
    } else if (style === "explode") {
      gsap.set(word, { opacity: 0, scale: 4, filter: "blur(28px)" });
    } else if (style === "draw") {
      gsap.set(word, { opacity: 1, clipPath: "inset(0 100% 0 0)" });
    }
  });

  const kicker = section.querySelector(".section-kicker");
  const overlay = section.querySelector(".final__overlay");
  const form = section.querySelector(".contact-form");
  const meta = section.querySelector(".final__meta");
  const video = section.querySelector(".final__video");

  if (kicker) gsap.set(kicker, { opacity: 0, y: 16 });
  if (video) gsap.set(video, { opacity: 0.15, scale: 1.12 });
  if (overlay) gsap.set(overlay, { opacity: 0.4 });
  if (form) gsap.set(form, { opacity: 1, y: 0 });
  if (meta) gsap.set(meta, { opacity: 1, y: 0 });

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    scrollTrigger: {
      trigger: section,
      start: "top 75%",
      toggleActions: "play none none none",
      once: true,
    },
  });

  if (video) tl.to(video, { opacity: 1, scale: 1.08, duration: 1.0, ease: "power2.out" }, 0);
  if (overlay) tl.to(overlay, { opacity: 1, duration: 0.5 }, 0.15);
  if (kicker) tl.to(kicker, { opacity: 1, y: 0, duration: 0.55 }, 0.2);

  words.forEach((word, i) => {
    const style = labels[i];
    const at = 0.35 + i * 0.28;
    if (style === "crack") {
      tl.to(word, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "power4.out" }, at);
    } else if (style === "horizontal") {
      tl.to(word, { opacity: 1, xPercent: 0, duration: 0.65, ease: "power3.out" }, at);
    } else if (style === "explode") {
      tl.to(word, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.95, ease: "power4.out" }, at);
    } else if (style === "draw") {
      tl.to(word, { clipPath: "inset(0 0% 0 0)", duration: 0.85, ease: "power3.inOut" }, at);
    }
  });

  if (form) {
    gsap.from(form, {
      y: 18,
      duration: 0.7,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 70%",
        once: true,
      },
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = form.querySelector("button[type='submit']");
      if (!btn) return;
      const original = btn.textContent;
      gsap
        .timeline()
        .to(btn, { scale: 0.96, duration: 0.12, ease: "power2.out" })
        .to(btn, { scale: 1, duration: 0.3, ease: "power3.out" })
        .to(
          btn,
          {
            backgroundColor: "#39ff14",
            color: "#000000",
            duration: 0.3,
            ease: "power2.out",
          },
          "-=0.2"
        );
      btn.textContent = "Message sent — we'll be in touch";
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
        gsap.to(btn, {
          backgroundColor: "",
          color: "",
          duration: 0.4,
          ease: "power2.out",
        });
        form.reset();
      }, 3500);
    });
  }
}

/**
 * Parallax (follow mouse gently) + horizontal-only yaw drag.
 * rotateY only — no pitch, no free orbit.
 */
function initSplineParallaxAndYaw(section, stage, parallaxEl) {
  const state = {
    // parallax targets (px)
    px: 0,
    py: 0,
    tpx: 0,
    tpy: 0,
    // yaw in degrees — horizontal only
    yaw: 0,
    tyaw: 0,
    dragging: false,
    lastX: 0,
  };

  const MAX_PARALLAX_X = 28;
  const MAX_PARALLAX_Y = 18;
  const MAX_YAW = 42; // deg each side
  const DRAG_SENS = 0.18; // deg per px

  // Pointer parallax while hovering the section (not only the stage)
  const onMove = (e) => {
    const r = section.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    state.tpx = nx * MAX_PARALLAX_X;
    state.tpy = ny * MAX_PARALLAX_Y;

    // If dragging on stage — horizontal yaw only
    if (state.dragging) {
      const dx = e.clientX - state.lastX;
      state.lastX = e.clientX;
      state.tyaw = gsap.utils.clamp(
        -MAX_YAW,
        MAX_YAW,
        state.tyaw + dx * DRAG_SENS
      );
    }
  };

  const onLeave = () => {
    if (!state.dragging) {
      state.tpx = 0;
      state.tpy = 0;
    }
  };

  // Drag start only on the spline stage
  const onPointerDown = (e) => {
    // Only primary button / touch
    if (e.button != null && e.button !== 0) return;
    state.dragging = true;
    state.lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    stage.classList.add("is-dragging");
    stage.setPointerCapture?.(e.pointerId);
  };

  const onPointerUp = (e) => {
    if (!state.dragging) return;
    state.dragging = false;
    stage.classList.remove("is-dragging");
    try {
      stage.releasePointerCapture?.(e.pointerId);
    } catch (_) {
      /* ignore */
    }
  };

  section.addEventListener("mousemove", onMove, { passive: true });
  section.addEventListener("mouseleave", onLeave, { passive: true });

  stage.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  // Touch: horizontal drag on stage
  stage.addEventListener(
    "touchstart",
    (e) => {
      if (!e.touches[0]) return;
      state.dragging = true;
      state.lastX = e.touches[0].clientX;
      stage.classList.add("is-dragging");
    },
    { passive: true }
  );
  stage.addEventListener(
    "touchmove",
    (e) => {
      if (!state.dragging || !e.touches[0]) return;
      const x = e.touches[0].clientX;
      const dx = x - state.lastX;
      state.lastX = x;
      state.tyaw = gsap.utils.clamp(
        -MAX_YAW,
        MAX_YAW,
        state.tyaw + dx * DRAG_SENS
      );
      // prevent page scroll while spinning
      e.preventDefault();
    },
    { passive: false }
  );
  stage.addEventListener(
    "touchend",
    () => {
      state.dragging = false;
      stage.classList.remove("is-dragging");
    },
    { passive: true }
  );

  // Soft return of yaw toward 0 when not dragging (optional idle settle)
  // Keep a gentle spring so it feels alive but not floaty
  let active = true;
  const tick = () => {
    if (!active) return;
    state.px += (state.tpx - state.px) * 0.08;
    state.py += (state.tpy - state.py) * 0.08;
    state.yaw += (state.tyaw - state.yaw) * 0.12;

    // Idle: slowly ease yaw toward 0 when not dragging
    if (!state.dragging) {
      state.tyaw += (0 - state.tyaw) * 0.02;
    }

    // Compose: translate (parallax) + rotateY only (no rotateX)
    parallaxEl.style.transform = `translate3d(${state.px}px, ${state.py}px, 0) rotateY(${state.yaw}deg)`;

    requestAnimationFrame(tick);
  };

  // Only run while section is near viewport
  ScrollTrigger.create({
    trigger: section,
    start: "top 90%",
    end: "bottom 10%",
    onEnter: () => {
      active = true;
      requestAnimationFrame(tick);
    },
    onEnterBack: () => {
      active = true;
      requestAnimationFrame(tick);
    },
    onLeave: () => {
      active = false;
    },
    onLeaveBack: () => {
      active = false;
    },
  });

  // Kick off if already in view
  if (ScrollTrigger.isInViewport(section, 0.1)) {
    active = true;
    requestAnimationFrame(tick);
  }

  // Touch devices without hover still get drag yaw; skip hover parallax strength
  if (isTouch) {
    section.removeEventListener("mousemove", onMove);
  }
}
