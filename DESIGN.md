---
name: Project Aurora
description: Cinematic motion experience for a premium motion + design studio
colors:
  void: "#000000"
  graphite: "#0a0a0f"
  ink: "#12121a"
  paper: "#f6f6fa"
  neon-blue: "#00d4ff"
  neon-purple: "#8b5cf6"
  neon-magenta: "#ff2d92"
  neon-orange: "#ff6a3d"
  neon-cyan: "#22d3ee"
  neon-green: "#39ff14"
  aurora-1: "#6366f1"
  aurora-2: "#ec4899"
  aurora-3: "#22d3ee"
typography:
  display:
    fontFamily: "'Archivo Black', 'Inter', system-ui, sans-serif"
    fontSize: "clamp(2rem, 14vw, 22rem)"
    fontWeight: 900
    lineHeight: 0.85
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "'Space Grotesk', system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 4vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  body:
    fontFamily: "'Space Grotesk', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  label:
    fontFamily: "'Space Grotesk', system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.12em"
rounded:
  none: "0px"
  chip: "999px"
  card: "14px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "24px"
  lg: "48px"
  xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.void}"
    rounded: "{rounded.chip}"
    padding: "16px 36px"
  button-primary-hover:
    backgroundColor: "{colors.neon-magenta}"
    textColor: "{colors.paper}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    padding: "14px 28px"
---

# Design System: Project Aurora

## 1. Overview

**Creative North Star: "The Aurora Theater"**

Aurora is the cinema the studio built to prove it can build cinema. The screen is a dark stage; each section is a shot, colored by light bleeding in from outside the frame. The visitor is a guest at a private screening where the director is not afraid of silence, space, or color.

The visual system rejects both the cream-and-serif editorial reflex and the 2014 dark-portfolio reflex (navy, low-blur shadow, neon-edge accent). Aurora commits to **genuine black** as the base — not navy, not graphite-tinted, black — and lets saturated color do the scene-painting. Color arrives, intensifies, and recedes per section: cool neon in the hero, magenta-purple aurora in the color explosion, cyan-green drift in the marquee. The connective tissue between shots is color interpolation, not borders or fades.

Density is deliberately low. One dominant idea per fold. Headlines are enormous, tight, and few. Body copy is rare and short — Aurora is a motion studio, and motion carries language. Where copy appears, it earns the space.

**Key Characteristics:**
- Genuine black base with scroll-driven color interpolation per section
- Enormous display type with tight tracking (letterspacing floor -0.04em, never tighter)
- Low density; one idea per fold; long holds between beats
- Hairline borders (1px @ 8-12% white) define glass, never wide drop shadows
- Radius stays restrained: `none` (0px) for full-bleed media, `card` (14px) for premium cards, `chip` (999px) for buttons and tags only

## 2. Colors

A color-possessed palette — black is the canvas, neon is the paint.

### Primary
- **Void** (#000000): The base. Not navy, not graphite. Genuine black. The body background of every scene.
- **Paper** (#f6f6fa): The text. Slightly cool-tinted white at near-maximum luminance. Primary text color on all dark surfaces.

### Secondary — Accent System (Neon)
- **Neon Blue** (#00d4ff): Hero to Section 02 accent. Primary signature glow.
- **Neon Purple** (#8b5cf6): Section 02 to 03 transition color.
- **Neon Magenta** (#ff2d92): The through-line accent. Returns at the final hero.
- **Neon Orange** (#ff6a3d): Floating Objects (Section 04). Warmth against the dark.
- **Neon Cyan** (#22d3ee): Parallel to blue in the marquee section.
- **Neon Green** (#39ff14): Used sparingly — only where the color explosion needs a third note.

### Tertiary — Aurora
- **Aurora-1** (#6366f1): Gradient anchor for Section 05 mesh gradients.
- **Aurora-2** (#ec4899): Gradient mid-tone.
- **Aurora-3** (#22d3ee): Gradient terminator. Aurora gradients interpolate between these three via scroll progress.

### Neutral
- **Graphite** (#0a0a0f): Slightly above void; used for raised surfaces where pure black would flatten depth.
- **Ink** (#12121a): The dim text color — secondary text, metadata, labels. Never used for primary copy on dark backgrounds; contrast drop against void is deliberate.

**The Editorial Restraint Rule.** Accent colors illuminate <=10% of any given section, except Section 05 (Color Explosion), where aurora gradients carry 60-80% of the surface. Color abundance is the signature of ONE section; its rarity everywhere else is what makes it legible.

**The No Navy Clause.** If a black looks blue, it's wrong. Aurora's darks trend neutral-to-violet, never toward navy. If you find yourself reaching for #0a1430, the system has drifted.

## 3. Typography

**Display Font:** Archivo Black (with Inter fallback)
**Sans Font:** Space Grotesk (with system-ui fallback)

**Character:** Archivo Black is a heavy grotesque — uncompromising mass, no serifs, no quirks. Used only for the hero display word and the giant kinetic typography in Section 03. Space Grotesk handles everything else: headlines, body, labels. A single-family sans system with a display opposite — deliberate, not minimalist.

Archivo Black and Space Grotesk were specifically chosen — the reflex-reject list (Inter, DM Sans, Outfit, Plus Jakarta Sans) is banned from this project.

### Hierarchy
- **Display** (Archivo Black, 900, clamp(2rem, 14vw, 22rem), line-height 0.85, letter-spacing -0.04em): The hero word. "DESIGN", "THAT", "MOVES", "THE FUTURE". Also Section 03 kinetic typography. One per scene. Never more.
- **Headline** (Space Grotesk, 700, clamp(1.5rem, 4vw, 3.5rem), line-height 1.05, letter-spacing -0.03em): Section titles and card headlines.
- **Title** (Space Grotesk, 600, clamp(1.125rem, 2.4vw, 1.875rem), line-height 1.2): Sub-titles, eyebrow-replacement lines where needed.
- **Body** (Space Grotesk, 400, 1rem, line-height 1.65): Rare. One or two paragraphs per section max.
- **Label** (Space Grotesk, 600, 0.75rem, letter-spacing 0.12em, uppercase): Tag pills, address, contact metadata. Used for one deliberately-named kicker per section, never three.

**The No-Eyebrow Per Section Rule.** A single kicker line ("the studio") appears once — at the top of the page. Individual sections do NOT each get a tiny uppercase tracked label above the heading. That is the saturated AI scaffold.

**The 4.5:1 Floor Rule.** Paper (#f6f6fa) on Void (#000000) measures 17.3:1. Ink (#12121a) on Void measures 1.4:1 and is INVISIBLE on its own — Ink is reserved for secondary text placed on Paper or on a tinted lift surface, never on Void directly. If a label needs to be subtle, use Paper with 0.6 opacity — never Ink-on-Void.

## 4. Elevation

Aurora uses **light, not shadow**, to build depth. Shadows are rare and structural — never decorative.

### Shadow Vocabulary
- **None** (`box-shadow: none`): The default. Cards at rest do not have shadows.
- **Lift** (`0 8px 30px rgba(0,0,0,0.35)`): Appears only on hover for interactive cards. Single light source, low blur radius relative to offset.
- **Glow** (composited via `filter` on a pseudo-element): For accent elements — a colored radial gradient behind the element at low opacity, never `box-shadow`.

**The No Ghost Card Rule.** A 1px border plus a soft wide drop shadow on the same card is the codex tell. Pick one: solid hairline border at 10% white, OR a single lift shadow — never both.

## 5. Components

### Buttons
- **Shape:** Full pill (999px radius). Always.
- **Primary:** Paper background, void text, padding 16px 36px, 600 weight. Hover cross-fades to neon-magenta background without layout shift.
- **Ghost:** Transparent background, paper text, 1px hairline border at 12% white, padding 14px 28px. Hover brightens border to paper. Used for secondary CTA in hero and final.
- **Hover / Focus:** All buttons have `:focus-visible` styling mirroring the hover — keyboard users see the same affordance. The custom cursor magnifies over the button; the button itself never scales beyond `scale(1.02)`.

### Chips / Tags
- **Style:** Transparent background, 1px hairline at 14% white, paper text at 0.8 opacity, uppercase label tracking 0.12em. Full pill.
- **Use:** Section navigation in Section 02 horizontal gallery only.

### Cards / Containers
- **Corner Style:** 14px radius (the `rounded.card` token). Never larger. Never 24/28/32.
- **Background:** `rgba(255, 255, 255, 0.03)` — near-transparent white on void. Hairline border at 10% white.
- **Border Strategy:** 1px solid rgba(255,255,255,0.10). The hairline sells "premium glass" more than blur does.
- **Shadow Strategy:** None at rest. Hover adds `0 8px 30px rgba(0,0,0,0.35)` lift only.
- **Internal Padding:** `clamp(20px, 3vw, 36px)`. Generous.
- **Never:** Cards with icon + title + description + button in identical grid formation across every section. Cards where they appear differ per context.

### Inputs / Fields
- **Style:** Transparent background, hairline 1px border at 12% white, paper text, 0px radius (square). The contact form in the final hero is the only place inputs appear.
- **Focus:** Border brightens to neon-cyan, no shadow glow (no ghost-card).

### Navigation
- **Style:** Top of hero only. A small wordmark on the left, three label-style links on the right ("work", "studio", "contact"). Hides on scroll, returns on scroll-up via Lenis direction detection. Mobile collapses to a menu icon — no slide-out drawer; overlay the full screen with a black panel.
- **Typography:** Label style (0.75rem, 600, 0.12em tracking).
- **Hover:** Underline draws in 300ms via `transform: scaleX` of a pseudo-element from left. Standard.

### Signature Component — Aurora Background
- **What:** A persistent `position: fixed; inset: 0; z-index: -1` canvas layer running a shader/spline scene behind all DOM content. Video MP4 plays in the hero only; the aurora shader takes over for the rest of the page.
- **Why:** Keeps the page accessible (DOM is the actual content) while making the entire viewport feel rendered.

## 6. Do's and Don'ts

### Do:
- **Do** use genuine black (#000000) as the body background. Not navy, not graphite-tinted.
- **Do** interpolate section colors through CSS custom properties driven by ScrollTrigger — `--section-bg`, `--section-accent`, `--section-ink`.
- **Do** keep the display word to one per scene. Multiple display-sized elements in the same viewport is the failure mode.
- **Do** hairline borders at 10-12% white to define glass and cards. Width is 1px, never 2px.
- **Do** animate only `transform` and `opacity` for anything that needs to hit 60fps. Blur, backdrop-filter, and clip-path are part of the palette when they materially improve the effect.
- **Do** give SplitText content real, selectable text in the DOM. The reveal is CSS-driven, not canvas-rendered.
- **Do** taper the cursor and magnetic hover on touch devices early — never ship a broken half-interaction.
- **Do** cap WebGL device pixel ratio at 2 and provide a lighter static fallback below viewport thresholds.

### Don't:
- **Don't** use Fraunces, Newsreader, Inter, DM Sans, Outfit, Plus Jakarta Sans, Syne, or any name on the reflex-reject list. They are the saturated AI default and Aurora is not that.
- **Don't** write `border: 1px solid X` + `box-shadow: 0 Npx Mpx...` on the same element where M >= 16px. The ghost-card pattern. Never.
- **Don't** use radius >= 24px on cards or sections. 14px is the cap. Full-pill (999px) is fine for buttons and tags only.
- **Don't** put a tiny uppercase tracked label above every section heading. One named kicker per page is voice; an eyebrow per section is AI grammar.
- **Don't** write `border-left` > 1px as a colored accent stripe. Aurora uses full borders or none.
- **Don't** use `background-clip: text` with a gradient. Single solid color. Emphasis is via weight or size.
- **Don't** write large radius cards with icon + heading + text in identical formation across every section. Each section can have cards; they cannot all look the same.
- **Don't** write hand-drawn / sketchy SVG illustrations or `feTurbulence` paper-grain filters. If the scene can't be rendered with real assets, ship no illustration.
- **Don't** write `repeating-linear-gradient(...)` stripe backgrounds. Stripes don't belong on Aurora.
- **Don't** animate Detect by category alone. If someone could guess "dark portfolio with neon accent" from the project type, dig deeper — Aurora's signature is motion-color-coupling, not dark-neon.
- **Don't** ship cream/sand/paper-tinted backgrounds. Aurora's base IS black. The brief is a dark studio site, not a magazine.
