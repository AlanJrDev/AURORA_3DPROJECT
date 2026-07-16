/**
 * SECTION 05 — COLOR EXPLOSION — AURORA SHADER (Tier 4, WebGL)
 * ============================================================
 * Full-canvas WebGL takeover with a custom fragment shader running
 * an animated mesh gradient. The DOM overlay (text) sits above the
 * canvas in real, accessible text — screen-reader friendly by design.
 *
 * Shader: simplex-ish fbm noise seeded with uTime and uScrollProgress,
 * painting three aurora tones (indigo / pink / cyan) that flow liquidly
 * across the canvas. Scroll progress tilts the gradient plane so the
 * "room" the visitor is standing in literally changes angle.
 *
 * Performance: cap DPR at 2. Pause when scrolled out of view.
 * Reduced-motion: shader renders ONE static frame using uScrollProgress
 * frozen at the value where the visitor landed — content still readable.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

export function initAurora() {
  const section = document.getElementById("color");
  const canvas = document.getElementById("aurora-canvas");
  if (!section || !canvas) return;

  const gl = canvas.getContext("webgl", {
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) {
    // GPU unavailable — graceful CSS gradient fallback
    canvas.style.background = "linear-gradient(135deg, #6366f1, #ec4899, #22d3ee)";
    return;
  }

  /* ---------- Vertex shader: full-screen triangle ---------- */
  const vs = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  /* ---------- Fragment shader: animated fbm mesh gradient ---------- */
  const fs = `
    precision mediump float;
    uniform float u_time;
    uniform float u_scroll;   // 0..1 — scroll progress through the section
    uniform vec2  u_res;
    uniform vec2  u_mouse;    // 0..1, in screen-normalized space

    // 2D simplex noise — compact Ashima/Stalder implementation
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }
    float snoise(vec2 v) {
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                         -0.577350269189626, 0.024390243902490);
      vec2 i  = floor(v + dot(v, C.yy));
      vec2 x0 = v - i + dot(i, C.xx);
      vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.zzww;
      x12.xy -= i1;
      i = mod289(i);
      vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x
                       + vec3(0.0, i1.x, 1.0));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
      m = m*m; m = m*m;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    // Fractal Brownian Motion (layered noise)
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * snoise(p);
        p *= 2.0;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      vec2 p = uv;
      p.x *= u_res.x / u_res.y;     // keep aspect ratio
      p += u_mouse * 0.12;           // subtle mouse parallax

      float t = u_time * 0.12 + u_scroll * 0.6;

      // Layered flowfields — three plane tilts driven by scroll
      vec2 d1 = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, t)));
      vec2 d2 = vec2(fbm(p + d1 * 1.8 + vec2(1.7, 9.2) + t),
                     fbm(p + d1 * 1.8 + vec2(8.3, 2.8)));
      float n = fbm(p + d2 * 1.5);

      // Aurora tones
      vec3 c1 = vec3(0.388, 0.4, 0.945);   // indigo #6366f1
      vec3 c2 = vec3(0.925, 0.282, 0.6);   // pink  #ec4899
      vec3 c3 = vec3(0.133, 0.827, 0.933); // cyan  #22d3ee

      // Liquid interpolation — n in [-1..1] mapped to a triadic blend
      float k = (n + 1.0) * 0.5;
      vec3 col = mix(mix(c1, c2, smoothstep(0.0, 0.55, k)),
                     mix(c2, c3, smoothstep(0.45, 1.0, k)),
                     k);

      // Vignette toward edges — keeps the centre luminous
      float vig = 1.0 - smoothstep(0.45, 0.85, length(uv - 0.5));
      col *= vig * 1.15 + 0.25;

      // Subtle grain
      float grain = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453);
      col += (grain - 0.5) * 0.025;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /* ---------- Shader program boilerplate ---------- */
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  };
  const vsh = compile(gl.VERTEX_SHADER, vs);
  const fsh = compile(gl.FRAGMENT_SHADER, fs);
  if (!vsh || !fsh) { canvas.style.background = "linear-gradient(135deg, #6366f1,#ec4899,#22d3ee)"; return; }
  const prog = gl.createProgram();
  gl.attachShader(prog, vsh);
  gl.attachShader(prog, fsh);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.style.background = "linear-gradient(135deg, #6366f1,#ec4899,#22d3ee)";
    return;
  }
  gl.useProgram(prog);

  /* ---------- Full-screen triangle ---------- */
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, "u_time");
  const uScroll = gl.getUniformLocation(prog, "u_scroll");
  const uRes = gl.getUniformLocation(prog, "u_res");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");

  /* ---------- Resize with DPR capped at 2 ---------- */
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.offsetWidth * dpr);
    canvas.height = Math.floor(canvas.offsetHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  window.addEventListener("resize", resize);

  /* ---------- Mouse parallax ---------- */
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  window.addEventListener("mousemove", (e) => {
    mouse.tx = e.clientX / window.innerWidth;
    mouse.ty = e.clientY / window.innerHeight;
  }, { passive: true });

  /* ---------- Loop with scroll-bound uniform ---------- */
  let scroll = 0;
  let targetScroll = 0;
  let running = false;
  let raf;
  let frozenTime = 0;

  ScrollTrigger.create({
    trigger: section,
    start: "top top",
    end: "bottom top",
    scrub: true,
    onUpdate: (self) => {
      targetScroll = self.progress;
    },
  });

  const render = (now) => {
    if (running) raf = requestAnimationFrame(render);

    scroll += (targetScroll - scroll) * 0.06;
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;

    if (!prefersReducedMotion) frozenTime = now * 0.001;

    gl.useProgram(prog);
    gl.uniform1f(uTime, frozenTime);
    gl.uniform1f(uScroll, scroll);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mouse.x, 1.0 - mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // Start when entering the section, pause when leaving
  ScrollTrigger.create({
    trigger: section,
    start: "top 80%",
    end: "bottom 20%",
    onEnter: () => {
      if (!running) { running = true; raf = requestAnimationFrame(render); }
    },
    onLeave: () => { running = false; cancelAnimationFrame(raf); },
    onEnterBack: () => {
      if (!running) { running = true; raf = requestAnimationFrame(render); }
    },
    onLeaveBack: () => { running = false; cancelAnimationFrame(raf); },
  });

  // Reduced-motion: one static frame at the visitor's first view of the section
  if (prefersReducedMotion) {
    targetScroll = 0.5;
    scroll = 0.5;
    frozenTime = 1.0;
    render(performance.now());
    running = false;
    cancelAnimationFrame(raf);
  }

  /* ---------- D. Subtitle parallax drift ---------- */
  const sub = section.querySelector(".aurora__sub");
  if (sub && !prefersReducedMotion) {
    gsap.fromTo(sub,
      { y: 0 },
      {
        y: -22,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.4,
        },
      }
    );
  }
}
