# Product

## Register

brand

## Users

Creative directors, studio founders, agency principals, and brand-side decision-makers who commission premium, award-considered web experiences. They scroll with an eye trained on Awwwards, FWA, and SOTD. They have seen every scroll-driven template and reflex animation. They are not impressed by motion alone — they are impressed by motion that feels inevitable. They visit on desktop Chrome/Safari at 1440–2560px, late afternoon or evening, in a slow-saying-yes evaluation mode. They will scroll the whole page if it holds them, and screenshot one moment worth showing a colleague.

## Product Purpose

Not a website. An experience. Project Aurora is the flagship landing for a premium motion + design studio. Its purpose is to demonstrably *be* the product: the visitor should finish the scroll thinking "how did they do that?" and reach the CTA already half-convinced. Success is a forwarded screenshot and a booked call. The site is the portfolio, the pitch, and the proof.

## Brand Personality

- **Cinematic** — every section is a shot, not a slide
- **Unrushed** — long holds, generous negative space, motion that breathes
- **Technically luminous** — WebGL, GSAP, and canvas visible in the final result, not hidden behind a "tech" menu
- **Color-possessed** — palettes shift per section; color is the connective tissue between scenes, not decoration

## Anti-references

- Generic "gamer" RGB noise, neon-edge dark templates that mistake brightness for energy
- SaaS hero metric template (big number, small label, gradient bar)
- Identical icon+text card grids repeated across every section
- Editorial-magazine affectation (italic serif drop caps, three rule-separated columns) — this is a motion studio, not a print quarterly
- Cream / sand / parchment warm-neutral backgrounds — the saturated AI default of 2026
- Glassmorphism as decoration — Blur exists here only when it materially improves the effect and stays smooth
- 2014 drop-shadow dark theme with low blur radius — looks like a template, not a studio
- Tiny uppercase tracked eyebrow above every section — the saturated AI scaffold; ONE deliberately named kicker per page is voice, an eyebrow per section is AI grammar

## Design Principles

1. **Practice what you preach.** The site is motion, not a site that has motion. Every pixel the visitor moves produces a reaction.
2. **One signature moment per page.** Restraint around the rest of the page is what makes the signature read as special. A page where every section is Tier 3+ feels exhausting and AI-generated, not art-directed.
3. **The scroll is a timeline.** Nothing changes abruptly — Lenis smoothing plus ScrollTrigger scrub means progression is continuous, never jump-cut.
4. **Color carries the scene.** Transitions happen through color interpolation, not borders or fade-to-black. Different sections can have different visual worlds, if the narrative demands it.
5. **Premium through omission.** What you leave out defines the quality. No decorative shadows on every card, no meta-criticism copy, no numbers above every section heading.

## Accessibility & Inclusion

WCAG AA target. Body text at >=4.5:1 against its background; large text (>=18px or bold >=14px) at >=3:1. `prefers-reduced-motion: reduce` collapses all GSAP timelines and WebGL scrub to a fully-functional, fully-readable static layout — never a broken shell. Custom cursor is a visual layer on top of real focus states, never a replacement. Keyboard tab order survives every pinned/sticky section. Decorative motion gets `aria-hidden="true"`. SplitText content stays as real, selectable DOM, not canvas.
