/**
 * SECTION 04 — ZERO GRAVITY
 * ============================================================
 * Layer stack (bottom → top):
 *   1. Starfield (2D canvas) — 3 sizes
 *        · very-small  → ~7% of section area coverage
 *        · small + medium split the remaining star budget
 *   2. Three.js mid-layer — floating wire solids
 *   3. 2D primitives (interactive drag) on top
 *
 * Mouse parallax moves stars (depth), Three group, and 2D homes.
 * Reduced-motion: static stars + one frame of shapes, no loops.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
const isTouch = window.matchMedia("(hover: none)").matches;

const COLORS = ["#ff6a3d", "#00d4ff", "#8b5cf6", "#ff2d92", "#39ff14", "#22d3ee"];
const SHAPES = ["cube", "sphere", "triangle", "torus"];

export function initObjects() {
  const section = document.getElementById("objects");
  const canvas2d = document.getElementById("objects-canvas");
  const starsCanvas = document.getElementById("objects-stars");
  const threeCanvas = document.getElementById("objects-three");
  if (!section || !canvas2d) return;

  const ctx = canvas2d.getContext("2d");
  if (!ctx) return;

  /* Shared mouse (normalised -1..1, section-relative) */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onSectionMove = (e) => {
    const r = section.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  if (!isTouch && !prefersReducedMotion) {
    section.addEventListener("mousemove", onSectionMove, { passive: true });
    section.addEventListener(
      "mouseleave",
      () => {
        mouse.tx = 0;
        mouse.ty = 0;
      },
      { passive: true }
    );
  }

  /* ---------- 1. STARFIELD ---------- */
  const stars = initStarfield(starsCanvas, section);

  /* ---------- 2. THREE.JS MID LAYER ---------- */
  const three = initThreeLayer(threeCanvas, section);

  /* ---------- 3. 2D PRIMITIVES ---------- */
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let primitives = [];
  // Parallax offset applied at draw time (doesn't break physics homes)
  const para2d = { x: 0, y: 0 };

  const resize2d = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, canvas2d.offsetWidth);
    h = Math.max(1, canvas2d.offsetHeight);
    canvas2d.width = Math.floor(w * dpr);
    canvas2d.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (primitives.length) {
      const count = primitives.length;
      const cols = Math.ceil(Math.sqrt(count));
      const rows = Math.ceil(count / cols);
      const cellW = w / cols;
      const cellH = h / rows;
      primitives.forEach((p, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        p.homeX = col * cellW + cellW / 2;
        p.homeY = Math.min(
          Math.max(row * cellH + cellH / 2, h * 0.28),
          h * 0.88
        );
        const margin = p.size / 2 + 4;
        p.x = Math.min(Math.max(p.x, margin), w - margin);
        p.y = Math.min(Math.max(p.y, margin), h - margin);
      });
    }
  };
  resize2d();
  window.addEventListener("resize", () => {
    resize2d();
    stars?.resize();
    three?.resize();
  });

  class Primitive {
    constructor(idx, count) {
      this.shape = SHAPES[idx % SHAPES.length];
      this.color = COLORS[idx % COLORS.length];
      this.size = 28 + Math.random() * 14;
      const safeW = Math.max(w, 1);
      const safeH = Math.max(h, 1);
      const cols = Math.ceil(Math.sqrt(count));
      const rows = Math.ceil(count / cols);
      const cellW = safeW / cols;
      const cellH = safeH / rows;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      this.homeX =
        col * cellW + cellW / 2 + (Math.random() - 0.5) * cellW * 0.25;
      this.homeY =
        row * cellH + cellH / 2 + (Math.random() - 0.5) * cellH * 0.25;
      this.homeY = Math.max(this.homeY, safeH * 0.28);
      this.homeY = Math.min(this.homeY, safeH * 0.88);
      this.x = this.homeX + (Math.random() - 0.5) * Math.min(160, safeW * 0.2);
      this.y = this.homeY + (Math.random() - 0.5) * Math.min(160, safeH * 0.2);
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.rot = Math.random() * Math.PI;
      this.rotSpeed = (Math.random() - 0.5) * 0.025;
      this.atRest = false;
      this.dragging = false;
      this.lastImpact = 0;
      this.trail = [];
      this.phase = Math.random() * Math.PI * 2;
      this.phaseSpeed = 0.005 + Math.random() * 0.005;
      this.driftRadius = 12 + Math.random() * 18;
      // Parallax depth: farther shapes move less
      this.parallaxDepth = 0.35 + Math.random() * 0.65;
    }

    update(dt, now) {
      if (this.dragging) return;

      if (this.atRest) {
        this.phase += this.phaseSpeed;
        this.x = this.homeX + Math.cos(this.phase) * this.driftRadius;
        this.y = this.homeY + Math.sin(this.phase * 1.3) * this.driftRadius * 0.7;
        this.rot += this.rotSpeed;
        return;
      }

      const dx = this.homeX - this.x;
      const dy = this.homeY - this.y;
      const dist = Math.max(Math.hypot(dx, dy), 1);
      this.vx += (dx / dist) * 0.04;
      this.vy += (dy / dist) * 0.04;
      this.vx *= 0.96;
      this.vy *= 0.96;
      this.x += this.vx;
      this.y += this.vy;
      this.rot += this.rotSpeed;

      if (dist < 4 && Math.hypot(this.vx, this.vy) < 0.5) {
        this.atRest = true;
        this.fireBurst(this.y + this.size * 0.5);
        this.lastImpact = now;
      }

      const margin = this.size / 2 + 4;
      if (this.x < margin) {
        this.x = margin;
        this.vx *= -0.6;
      }
      if (this.x > w - margin) {
        this.x = w - margin;
        this.vx *= -0.6;
      }
      if (this.y < margin) {
        this.y = margin;
        this.vy *= -0.6;
      }
      if (this.y > h - margin) {
        this.y = h - margin;
        this.vy *= -0.6;
      }

      this.trail.push({ x: this.x, y: this.y, age: 0 });
      if (this.trail.length > 6) this.trail.shift();
      this.trail.forEach((t) => (t.age += dt));
    }

    fireBurst(y) {
      for (let i = 0; i < 5; i++) {
        bursts.push({
          x: this.x + (Math.random() - 0.5) * this.size,
          y,
          vx: (Math.random() - 0.5) * 1.6,
          vy: -Math.random() * 1.4 - 0.3,
          life: 1,
          color: this.color,
          size: 1.6 + Math.random() * 1.6,
        });
      }
    }

    draw() {
      const ox = para2d.x * this.parallaxDepth;
      const oy = para2d.y * this.parallaxDepth;

      this.trail.forEach((t, i) => {
        const alpha = (i / this.trail.length) * 0.18 * (this.atRest ? 0.4 : 1);
        if (alpha < 0.01) return;
        ctx.globalAlpha = alpha;
        drawShape(
          ctx,
          this.shape,
          t.x + ox,
          t.y + oy,
          this.size * 0.9,
          this.rot,
          this.color
        );
      });

      ctx.globalAlpha = 1;
      drawShape(
        ctx,
        this.shape,
        this.x + ox,
        this.y + oy,
        this.size,
        this.rot,
        this.color
      );

      const impactAge = performance.now() - this.lastImpact;
      if (impactAge < 300) {
        const t = 1 - impactAge / 300;
        ctx.globalAlpha = t * 0.4;
        const grad = ctx.createRadialGradient(
          this.x + ox,
          this.y + oy,
          0,
          this.x + ox,
          this.y + oy,
          this.size * 1.3
        );
        grad.addColorStop(0, this.color);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.x + ox, this.y + oy, this.size * 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }

  function drawShape(c, shape, x, y, s, rot, color) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.strokeStyle = color;
    c.fillStyle = hexToRgba(color, 0.18);
    c.lineWidth = 1.5;

    if (shape === "cube") {
      c.beginPath();
      c.rect(-s / 2, -s / 2, s, s);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(-s / 2, -s / 2);
      c.lineTo(-s / 2 + s * 0.18, -s / 2 - s * 0.18);
      c.moveTo(s / 2, -s / 2);
      c.lineTo(s / 2 + s * 0.18, -s / 2 - s * 0.18);
      c.moveTo(s / 2, s / 2);
      c.lineTo(s / 2 + s * 0.18, s / 2 - s * 0.18);
      c.globalAlpha = 0.4;
      c.stroke();
      c.globalAlpha = 1;
    } else if (shape === "sphere") {
      c.beginPath();
      c.arc(0, 0, s / 2, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.ellipse(0, 0, s / 2, s / 6, 0, 0, Math.PI * 2);
      c.globalAlpha = 0.45;
      c.stroke();
      c.globalAlpha = 1;
    } else if (shape === "triangle") {
      const r = s / 2;
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const fx = Math.cos(a) * r;
        const fy = Math.sin(a) * r;
        if (i === 0) c.moveTo(fx, fy);
        else c.lineTo(fx, fy);
      }
      c.closePath();
      c.fill();
      c.stroke();
    } else if (shape === "torus") {
      c.beginPath();
      c.arc(0, 0, s / 2, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, (s / 2) * 0.55, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  function hexToRgba(hex, alpha) {
    const hh = hex.replace("#", "");
    const r = parseInt(hh.slice(0, 2), 16);
    const g = parseInt(hh.slice(2, 4), 16);
    const b = parseInt(hh.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  const count = isTouch ? 6 : 12;
  let bursts = [];
  primitives = Array.from({ length: count }, (_, i) => new Primitive(i, count));

  /* Drag (uses parallax-corrected hit test) */
  let drag = null;
  let dragOffset = { x: 0, y: 0 };

  const onDown = (e) => {
    const rect = canvas2d.getBoundingClientRect();
    const x = (isTouch ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (isTouch ? e.touches[0].clientY : e.clientY) - rect.top;
    for (let i = primitives.length - 1; i >= 0; i--) {
      const p = primitives[i];
      const ox = para2d.x * p.parallaxDepth;
      const oy = para2d.y * p.parallaxDepth;
      if (Math.hypot(p.x + ox - x, p.y + oy - y) < p.size / 2 + 8) {
        drag = p;
        drag.dragging = true;
        p.homeX = p.x;
        p.homeY = p.y;
        p.atRest = false;
        dragOffset = { x: x - p.x - ox, y: y - p.y - oy };
        canvas2d.style.cursor = "grabbing";
        break;
      }
    }
  };

  const onMove = (e) => {
    if (!drag) return;
    const rect = canvas2d.getBoundingClientRect();
    const ox = para2d.x * drag.parallaxDepth;
    const oy = para2d.y * drag.parallaxDepth;
    const x =
      (isTouch ? e.touches[0].clientX : e.clientX) -
      rect.left -
      dragOffset.x -
      ox;
    const y =
      (isTouch ? e.touches[0].clientY : e.clientY) -
      rect.top -
      dragOffset.y -
      oy;
    const dx = x - drag.x;
    const dy = y - drag.y;
    drag.x = x;
    drag.y = y;
    drag.vx = dx * 0.7;
    drag.vy = dy * 0.7;
    if (isTouch) e.preventDefault();
  };

  const onUp = () => {
    if (drag) {
      drag.dragging = false;
      drag = null;
    }
    canvas2d.style.cursor = "";
  };

  canvas2d.addEventListener("mousedown", onDown);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
  canvas2d.addEventListener("touchstart", onDown, { passive: false });
  canvas2d.addEventListener("touchmove", onMove, { passive: false });
  canvas2d.addEventListener("touchend", onUp);

  /* ---------- Master loop ---------- */
  let raf;
  let lastT = performance.now();
  let running = false;

  const loop = (now) => {
    const dt = Math.min(now - lastT, 32);
    lastT = now;

    // Smooth mouse
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;

    // 2D shapes parallax (pixels)
    para2d.x = mouse.x * 28;
    para2d.y = mouse.y * 18;

    stars?.render(mouse.x, mouse.y);
    three?.render(mouse.x, mouse.y, now);

    ctx.clearRect(0, 0, w, h);
    primitives.forEach((p) => p.update(dt, now));

    bursts = bursts.filter((b) => b.life > 0);
    bursts.forEach((b) => {
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.18;
      b.life -= 0.04;
      ctx.globalAlpha = Math.max(0, b.life);
      const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.size * 2);
      grad.addColorStop(0, b.color);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    primitives.forEach((p) => p.draw());

    if (running) raf = requestAnimationFrame(loop);
  };

  const start = () => {
    if (running || prefersReducedMotion) return;
    running = true;
    lastT = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  ScrollTrigger.create({
    trigger: section,
    start: "top 85%",
    end: "bottom 15%",
    onEnter: start,
    onEnterBack: start,
    onLeave: stop,
    onLeaveBack: stop,
  });

  if (prefersReducedMotion) {
    stars?.render(0, 0);
    three?.render(0, 0, performance.now());
    primitives.forEach((p) => {
      p.x = p.homeX;
      p.y = p.homeY;
      p.atRest = true;
    });
    primitives.forEach((p) => p.draw());
  }
}

/* ============================================================
   STARFIELD — 3 sizes
   very-small ≈ 7% section coverage; small + medium split the rest
   ============================================================ */
function initStarfield(canvas, section) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  /** @type {{x:number,y:number,r:number,a:number,depth:number,tw:number,phase:number}[]} */
  let stars = [];

  const rebuild = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, canvas.offsetWidth || section.clientWidth);
    h = Math.max(1, canvas.offsetHeight || section.clientHeight);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const area = w * h;
    stars = [];

    // --- Very small: ~7% of section area coverage ---
    // area_i ≈ π r² with r ≈ 0.55 → ~0.95 px² each
    const tinyR = 0.55;
    const tinyAreaEach = Math.PI * tinyR * tinyR;
    const tinyBudget = area * 0.07;
    let tinyCount = Math.floor(tinyBudget / tinyAreaEach);
    tinyCount = Math.min(Math.max(tinyCount, 80), isTouch ? 900 : 2200);

    for (let i = 0; i < tinyCount; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.4 + Math.random() * 0.35,
        a: 0.25 + Math.random() * 0.45,
        depth: 0.15 + Math.random() * 0.2, // far — least parallax
        tw: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        kind: "tiny",
      });
    }

    // Remaining star budget (count-based for medium/small readability)
    // Target: small + medium together produce the "rest" of the visible field
    const restCount = isTouch ? 90 : 180;
    const smallCount = Math.floor(restCount * 0.55);
    const mediumCount = restCount - smallCount;

    for (let i = 0; i < smallCount; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.0 + Math.random() * 0.7,
        a: 0.45 + Math.random() * 0.4,
        depth: 0.4 + Math.random() * 0.25,
        tw: 0.6 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        kind: "small",
      });
    }
    for (let i = 0; i < mediumCount; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.8 + Math.random() * 1.4,
        a: 0.55 + Math.random() * 0.4,
        depth: 0.7 + Math.random() * 0.3, // near — most parallax
        tw: 0.5 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        kind: "medium",
      });
    }
  };

  rebuild();

  const render = (mx, my) => {
    ctx.clearRect(0, 0, w, h);
    // Deep space wash
    const g = ctx.createRadialGradient(
      w * 0.5,
      h * 0.45,
      0,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.7
    );
    g.addColorStop(0, "rgba(20, 12, 40, 0.55)");
    g.addColorStop(1, "rgba(5, 4, 12, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const t = performance.now() * 0.001;
    // Parallax shift scales with depth
    const baseX = mx * 22;
    const baseY = my * 14;

    for (const s of stars) {
      const px = s.x + baseX * s.depth;
      const py = s.y + baseY * s.depth;
      // wrap softly
      const x = ((px % w) + w) % w;
      const y = ((py % h) + h) % h;
      const twinkle =
        0.65 + 0.35 * Math.sin(t * s.tw + s.phase);
      ctx.beginPath();
      ctx.fillStyle =
        s.kind === "medium"
          ? `rgba(230, 236, 255, ${s.a * twinkle})`
          : s.kind === "small"
            ? `rgba(200, 220, 255, ${s.a * twinkle})`
            : `rgba(180, 200, 255, ${s.a * twinkle * 0.85})`;
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();

      // Soft glow on medium stars
      if (s.kind === "medium") {
        ctx.beginPath();
        ctx.fillStyle = `rgba(140, 180, 255, ${0.12 * twinkle})`;
        ctx.arc(x, y, s.r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  return { resize: rebuild, render };
}

/* ============================================================
   THREE.JS — wire solids under the 2D primitives
   ============================================================ */
function initThreeLayer(canvas, section) {
  if (!canvas || prefersReducedMotion) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.z = 8;

  const group = new THREE.Group();
  scene.add(group);

  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0x88ccff, 0.8);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff6a3d, 0.45);
  rim.position.set(-4, -2, 2);
  scene.add(rim);

  const palette = [0xff6a3d, 0x00d4ff, 0x8b5cf6, 0xff2d92, 0x39ff14, 0x22d3ee];
  const geos = [
    () => new THREE.BoxGeometry(1.1, 1.1, 1.1),
    () => new THREE.IcosahedronGeometry(0.7, 0),
    () => new THREE.TorusGeometry(0.55, 0.18, 12, 32),
    () => new THREE.OctahedronGeometry(0.75, 0),
    () => new THREE.TetrahedronGeometry(0.85, 0),
    () => new THREE.TorusKnotGeometry(0.45, 0.12, 64, 8),
  ];

  const meshes = [];
  const count = isTouch ? 5 : 8;
  for (let i = 0; i < count; i++) {
    const geo = geos[i % geos.length]();
    const color = palette[i % palette.length];
    const mat = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const mesh = new THREE.Mesh(geo, mat);
    const angle = (i / count) * Math.PI * 2;
    const radius = 2.2 + (i % 3) * 0.55;
    mesh.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle * 1.3) * 1.4,
      (Math.random() - 0.5) * 2.5
    );
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    mesh.userData = {
      spin: {
        x: (Math.random() - 0.5) * 0.006,
        y: (Math.random() - 0.5) * 0.008,
      },
      base: mesh.position.clone(),
      phase: Math.random() * Math.PI * 2,
      depth: 0.4 + Math.random() * 0.8,
    };
    group.add(mesh);
    meshes.push(mesh);
  }

  const resize = () => {
    const w = Math.max(1, canvas.offsetWidth || section.clientWidth);
    const h = Math.max(1, canvas.offsetHeight || section.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  const render = (mx, my, now) => {
    const t = now * 0.001;
    // Group parallax — rotate + slight translate toward mouse
    group.rotation.y = mx * 0.35;
    group.rotation.x = -my * 0.22;
    group.position.x = mx * 0.6;
    group.position.y = -my * 0.4;

    meshes.forEach((m, i) => {
      m.rotation.x += m.userData.spin.x;
      m.rotation.y += m.userData.spin.y;
      const bob = Math.sin(t * 0.6 + m.userData.phase) * 0.15;
      m.position.y = m.userData.base.y + bob;
      // Extra per-mesh parallax on Z
      m.position.x = m.userData.base.x + mx * m.userData.depth * 0.35;
      m.position.z = m.userData.base.z + my * m.userData.depth * 0.25;
    });

    renderer.render(scene, camera);
  };

  return { resize, render };
}
