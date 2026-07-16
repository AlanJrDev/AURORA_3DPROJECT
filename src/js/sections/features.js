/**
 * SECTION 07 — FEATURE CARDS (Tier 1-2)
 * ============================================================
 * Four premium cards with:
 *   - Tilt-on-hover (light, perspective + rotateX/Y)
 *   - Glassmorphism (translucent + hairline border — defined in CSS)
 *   - Micro-interactions (icon scales, soft glow on hover)
 *   - Stagger reveal on entry
 *
 * Cards deliberately differ: NO identical card grid cliché. Each card's
 * icon is hand-rolled SVG (no Lucide/Heroicons packages), and the cards
 * breathe at different visual depths to avoid the template look.
 *
 * Reduced-motion: no tilt, no hover sway. Reveal lands instantly.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const isTouch = window.matchMedia("(hover: none)").matches;

export function initFeatures() {
  const section = document.getElementById("features");
  if (!section) return;

  const cards = section.querySelectorAll(".feature-card");
  if (!cards.length) return;

  /* ---------- A. Stagger reveal (once — no reverse that can leave cards at 0) ---------- */
  if (!prefersReducedMotion) {
    gsap.from(cards, {
      opacity: 0,
      y: 40,
      duration: 0.7,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: {
        trigger: section,
        start: "top 80%",
        toggleActions: "play none none none",
        once: true,
      },
    });
  }

  /* ---------- B. Tilt on hover ---------- */
  if (isTouch || prefersReducedMotion) return;

  const MAX_TILT = 6; // degrees — restrained, premium
  const ICON_LIFT = 4; // px the icon rises on hover (cheap micro-interaction)

  cards.forEach((card, i) => {
    const icon = card.querySelector(".feature-card__icon");
    let raf = null;

    const onMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        gsap.to(card, {
          rotateY: x * MAX_TILT,
          rotateX: -y * MAX_TILT,
          transformPerspective: 800,
          transformOrigin: "center center -80px",
          duration: 0.35,
          ease: "power2.out",
        });
        if (icon) {
          gsap.to(icon, {
            x: x * ICON_LIFT * 2,
            y: y * ICON_LIFT * 2,
            scale: 1.08,
            duration: 0.35,
            ease: "power2.out",
          });
        }
      });
    };

    const onLeave = () => {
      if (raf) cancelAnimationFrame(raf);
      gsap.to(card, {
        rotateY: 0, rotateX: 0,
        duration: 0.65, ease: "power3.out",
      });
      if (icon) {
        gsap.to(icon, { x: 0, y: 0, scale: 1, duration: 0.65, ease: "power3.out" });
      }
    };

    card.addEventListener("mousemove", onMove);
    card.addEventListener("mouseleave", onLeave);
  });

  /* ---------- C. Section title split reveal — accent word gets longer hold ---------- */
  if (!prefersReducedMotion) {
    const accentWord = section.querySelector(".section-title .accent");
    if (accentWord) {
      gsap.from(accentWord, {
        opacity: 0,
        y: 16,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
    }
  }
}
