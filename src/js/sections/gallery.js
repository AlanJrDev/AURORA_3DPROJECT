/**
 * SECTION 02 — HORIZONTAL GALLERY (Tier 2-3)
 * ============================================================
 * Pinned horizontal scrub. Cards stay fully inside the viewport
 * on desktop. Each card owns a complete colour scheme; as the
 * track scrolls, the active scheme wipes left → right across the
 * section (bg + cards + readable text).
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const isTouch = window.matchMedia("(hover: none)").matches;

/**
 * One full scheme per card — bg, surface, accent, text, muted.
 * Contrasts tuned for AA-ish body text on each ground.
 */
const CARD_SCHEMES = [
  {
    // 01 Quantum Drift — deep void + cyan
    bg: "#05060c",
    bg2: "#0a1020",
    card: "rgba(0, 212, 255, 0.08)",
    cardBorder: "rgba(0, 212, 255, 0.28)",
    media: "linear-gradient(145deg, rgba(0,212,255,0.22), rgba(10,16,32,0.9))",
    accent: "#00d4ff",
    title: "#f6f6fa",
    text: "rgba(246,246,250,0.94)",
    muted: "rgba(246,246,250,0.82)",
    tagBorder: "rgba(0,212,255,0.35)",
    number: "rgba(0,212,255,0.22)",
    g1: "rgba(0,212,255,0.28)",
    g2: "rgba(99,102,241,0.16)",
  },
  {
    // 02 Atlas Bloom — indigo + violet
    bg: "#0c0618",
    bg2: "#160a28",
    card: "rgba(139, 92, 246, 0.12)",
    cardBorder: "rgba(167, 139, 250, 0.35)",
    media: "linear-gradient(145deg, rgba(139,92,246,0.35), rgba(22,10,40,0.95))",
    accent: "#a78bfa",
    title: "#f5f3ff",
    text: "rgba(245,243,255,0.95)",
    muted: "rgba(245,243,255,0.84)",
    tagBorder: "rgba(167,139,250,0.4)",
    number: "rgba(167,139,250,0.28)",
    g1: "rgba(139,92,246,0.32)",
    g2: "rgba(236,72,153,0.14)",
  },
  {
    // 03 Cinder Theatre — ember / charcoal
    bg: "#120808",
    bg2: "#1c0c0a",
    card: "rgba(255, 106, 61, 0.1)",
    cardBorder: "rgba(255, 140, 90, 0.35)",
    media: "linear-gradient(145deg, rgba(255,106,61,0.32), rgba(28,12,10,0.95))",
    accent: "#ff8c5a",
    title: "#fff7f2",
    text: "rgba(255,247,242,0.95)",
    muted: "rgba(255,247,242,0.84)",
    tagBorder: "rgba(255,140,90,0.4)",
    number: "rgba(255,106,61,0.28)",
    g1: "rgba(255,106,61,0.28)",
    g2: "rgba(255,45,146,0.12)",
  },
  {
    // 04 Voltaic Pulse — electric lime on ink
    bg: "#060c08",
    bg2: "#0a1610",
    card: "rgba(57, 255, 20, 0.08)",
    cardBorder: "rgba(57, 255, 20, 0.32)",
    media: "linear-gradient(145deg, rgba(57,255,20,0.22), rgba(10,22,16,0.95))",
    accent: "#39ff14",
    title: "#f2fff0",
    text: "rgba(242,255,240,0.95)",
    muted: "rgba(242,255,240,0.84)",
    tagBorder: "rgba(57,255,20,0.38)",
    number: "rgba(57,255,20,0.22)",
    g1: "rgba(57,255,20,0.22)",
    g2: "rgba(0,212,255,0.14)",
  },
  {
    // 05 Northern Pull — cold aurora
    bg: "#040a12",
    bg2: "#061820",
    card: "rgba(34, 211, 238, 0.1)",
    cardBorder: "rgba(34, 211, 238, 0.34)",
    media: "linear-gradient(145deg, rgba(34,211,238,0.28), rgba(6,24,32,0.95))",
    accent: "#22d3ee",
    title: "#ecfeff",
    text: "rgba(236,254,255,0.95)",
    muted: "rgba(236,254,255,0.84)",
    tagBorder: "rgba(34,211,238,0.4)",
    number: "rgba(34,211,238,0.24)",
    g1: "rgba(34,211,238,0.28)",
    g2: "rgba(99,102,241,0.16)",
  },
  {
    // 06 Echo Cipher — magenta night
    bg: "#100610",
    bg2: "#1a0a18",
    card: "rgba(255, 45, 146, 0.1)",
    cardBorder: "rgba(255, 45, 146, 0.36)",
    media: "linear-gradient(145deg, rgba(255,45,146,0.3), rgba(26,10,24,0.95))",
    accent: "#ff2d92",
    title: "#fff0f7",
    text: "rgba(255,240,247,0.95)",
    muted: "rgba(255,240,247,0.84)",
    tagBorder: "rgba(255,45,146,0.4)",
    number: "rgba(255,45,146,0.26)",
    g1: "rgba(255,45,146,0.28)",
    g2: "rgba(139,92,246,0.16)",
  },
];

export function initGallery(lenis) {
  const section = document.getElementById("work");
  const track = document.getElementById("gallery-track");
  if (!section || !track) return;

  const cards = [...track.querySelectorAll(".glass-card")];
  const bgGrad = section.querySelector(".gallery__bg-gradient");
  ensureWipeLayer(section);

  // Paint initial scheme immediately
  applySchemeInstant(section, cards, CARD_SCHEMES[0], bgGrad);

  /* ---------- A. Pinned horizontal scrub ---------- */
  if (!prefersReducedMotion) {
    /**
     * Distance so the LAST card can reach the focus point (~38% vw),
     * not just so the track's right edge kisses the viewport.
     * Without this, cards 5–6 never become “active” colour drivers.
     */
    const getScrollDist = () => {
      const last = cards[cards.length - 1];
      if (!last) return 200;
      // offsetLeft is relative to the track (pre-transform)
      const lastCenter = last.offsetLeft + last.offsetWidth / 2;
      const focusX = window.innerWidth * 0.24;
      const toFocus = lastCenter - focusX;
      // Also keep a minimum “end padding” so the last card isn't clipped
      const toEdge = track.scrollWidth - window.innerWidth + 48;
      return Math.max(toFocus, toEdge, 200);
    };

    let activeIndex = 0;
    /** @type {gsap.core.Timeline | null} */
    let wipeTl = null;

    /**
     * Active card = the one whose center is closest to the reading line
     * (~32% of the viewport). Only cards with meaningful visibility count.
     */
    const focusedCardIndex = () => {
      // Left-biased reading line so card 01 owns the scheme at pin start
      const focusX = window.innerWidth * 0.24;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        // Skip fully off-screen cards
        if (r.right < 40 || r.left > window.innerWidth - 40) return;
        const cx = r.left + r.width / 2;
        const d = Math.abs(cx - focusX);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      return best;
    };

    gsap.to(track, {
      x: () => -getScrollDist(),
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${getScrollDist()}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onEnter: () => {
          activeIndex = 0;
          applySchemeInstant(section, cards, CARD_SCHEMES[0], bgGrad);
        },
        onEnterBack: () => {
          const idx = focusedCardIndex();
          activeIndex = idx;
          applySchemeInstant(
            section,
            cards,
            CARD_SCHEMES[idx] || CARD_SCHEMES[0],
            bgGrad
          );
        },
        onUpdate: (self) => {
          const next = focusedCardIndex();
          if (next !== activeIndex) {
            const from = activeIndex;
            activeIndex = next;
            if (wipeTl) wipeTl.kill();
            wipeTl = wipeScheme(
              section,
              cards,
              bgGrad,
              CARD_SCHEMES[from] || CARD_SCHEMES[0],
              CARD_SCHEMES[next] || CARD_SCHEMES[0]
            );
          }
          section.style.setProperty(
            "--gallery-progress",
            String(self.progress)
          );
        },
      },
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());
  } else {
    // Reduced motion: still apply first scheme, no pin wipe
    applySchemeInstant(section, cards, CARD_SCHEMES[0], bgGrad);
  }

  /* ---------- B. 3D card tilt + parallax depth ---------- */
  if (!isTouch && !prefersReducedMotion) {
    section.querySelectorAll("[data-tilt]").forEach((card) => {
      const maxTilt = 6;
      const parallaxEl = card.querySelector("[data-tilt-parallax]");
      let rafId = null;

      const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          gsap.to(card, {
            rotateY: x * maxTilt,
            rotateX: -y * maxTilt,
            transformPerspective: 900,
            transformOrigin: "center",
            duration: 0.4,
            ease: "power2.out",
          });
          if (parallaxEl) {
            const depth = parseFloat(parallaxEl.dataset.tiltParallax) || 0.3;
            gsap.to(parallaxEl, {
              x: x * 10 * depth * 24,
              y: y * 10 * depth * 24,
              duration: 0.4,
              ease: "power2.out",
            });
          }
        });
      };

      const onLeave = () => {
        if (rafId) cancelAnimationFrame(rafId);
        gsap.to(card, {
          rotateY: 0,
          rotateX: 0,
          duration: 0.6,
          ease: "power3.out",
        });
        if (parallaxEl) {
          gsap.to(parallaxEl, { x: 0, y: 0, duration: 0.6, ease: "power3.out" });
        }
      };

      card.addEventListener("mousemove", onMove);
      card.addEventListener("mouseleave", onLeave);
    });
  }

  /* ---------- C. Cards reveal stagger ---------- */
  if (!prefersReducedMotion) {
    gsap.from(track.children, {
      opacity: 0,
      y: 24,
      duration: 0.65,
      ease: "power3.out",
      stagger: 0.05,
      scrollTrigger: {
        trigger: section,
        start: "top 80%",
        once: true,
      },
    });
  }
}

/* ============================================================
   Scheme helpers
   ============================================================ */

function ensureWipeLayer(section) {
  if (section.querySelector(".gallery__wipe")) return;
  const wipe = document.createElement("div");
  wipe.className = "gallery__wipe";
  wipe.setAttribute("aria-hidden", "true");
  // Insert after bg gradient so it sits under content
  const bg = section.querySelector(".gallery__bg-gradient");
  if (bg) bg.after(wipe);
  else section.prepend(wipe);
}

function setSchemeVars(el, scheme) {
  el.style.setProperty("--g-bg", scheme.bg);
  el.style.setProperty("--g-bg2", scheme.bg2);
  el.style.setProperty("--g-card", scheme.card);
  el.style.setProperty("--g-card-border", scheme.cardBorder);
  el.style.setProperty("--g-media", scheme.media);
  el.style.setProperty("--g-accent", scheme.accent);
  el.style.setProperty("--g-title", scheme.title);
  el.style.setProperty("--g-text", scheme.text);
  el.style.setProperty("--g-muted", scheme.muted);
  el.style.setProperty("--g-tag-border", scheme.tagBorder);
  el.style.setProperty("--g-number", scheme.number);
  el.style.setProperty("--g1", scheme.g1);
  el.style.setProperty("--g2", scheme.g2);
}

function paintBg(bgGrad, scheme) {
  if (!bgGrad) return;
  bgGrad.style.background = `
    radial-gradient(ellipse at 18% 28%, ${scheme.g1}, transparent 52%),
    radial-gradient(ellipse at 82% 72%, ${scheme.g2}, transparent 55%),
    linear-gradient(135deg, ${scheme.bg}, ${scheme.bg2})`;
}

function applySchemeInstant(section, cards, scheme, bgGrad) {
  setSchemeVars(section, scheme);
  paintBg(bgGrad, scheme);
  section.style.backgroundColor = scheme.bg;
  // Keep body/theme accent in sync while gallery is active
  document.documentElement.style.setProperty("--section-accent", scheme.accent);
  document.documentElement.style.setProperty("--section-bg", scheme.bg);
  cards.forEach((card) => setSchemeVars(card, scheme));
}

/**
 * Left → right wipe: a full-screen layer in the NEW scheme expands
 * from the left (clip-path), then commits the vars to the section.
 * Returns the timeline so callers can kill mid-flight.
 */
function wipeScheme(section, cards, bgGrad, fromScheme, toScheme) {
  const wipe = section.querySelector(".gallery__wipe");
  if (!wipe || prefersReducedMotion) {
    applySchemeInstant(section, cards, toScheme, bgGrad);
    return null;
  }

  // Paint wipe layer with destination scheme
  wipe.style.background = `
    radial-gradient(ellipse at 18% 28%, ${toScheme.g1}, transparent 52%),
    radial-gradient(ellipse at 82% 72%, ${toScheme.g2}, transparent 55%),
    linear-gradient(135deg, ${toScheme.bg}, ${toScheme.bg2})`;

  gsap.killTweensOf(wipe);
  gsap.set(wipe, {
    opacity: 1,
    clipPath: "inset(0 100% 0 0)", // reveal left → right
  });

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    onStart: () => {
      section.dataset.wiping = "1";
    },
    onComplete: () => {
      applySchemeInstant(section, cards, toScheme, bgGrad);
      gsap.set(wipe, { clipPath: "inset(0 100% 0 0)", opacity: 0 });
      delete section.dataset.wiping;
    },
  });

  tl.to(
    wipe,
    {
      clipPath: "inset(0 0% 0 0)",
      duration: 0.65,
    },
    0
  );

  // Commit section + cards in L→R stagger as the wipe crosses them
  cards.forEach((card, i) => {
    tl.call(
      () => {
        setSchemeVars(card, toScheme);
      },
      null,
      0.12 + i * 0.05
    );
  });

  tl.call(
    () => {
      setSchemeVars(section, toScheme);
      paintBg(bgGrad, toScheme);
      section.style.backgroundColor = toScheme.bg;
      document.documentElement.style.setProperty("--section-accent", toScheme.accent);
      document.documentElement.style.setProperty("--section-bg", toScheme.bg);
    },
    null,
    0.32
  );

  return tl;
}
