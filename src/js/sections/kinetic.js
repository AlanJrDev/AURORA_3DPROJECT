/**
 * SECTION 03 — TYPOGRAPHY EXPERIENCE (Tier 3-4)
 * ============================================================
 * The section pins. On scroll, one kinetic word at a time:
 *   - Words are stacked ABSOLUTELY in the center of the stage
 *     (not a document-flow pile that overflows the viewport).
 *   - Each word: enter → hold → exit, then the next arrives.
 *   - WebGL colour shader reacts to scroll progress.
 *
 * Reduced-motion: shader freezes; words appear as a static stack.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const TONES = [
  "#ff2d92",
  "#f6f6fa",
  "#22d3ee",
  "#8b5cf6",
  "#ff6a3d",
  "#39ff14",
  "#00d4ff",
  "#ec4899",
];
const STYLES = [
  "mask",
  "horizontal",
  "explode",
  "draw",
  "crack",
  "scale",
  "blur",
  "slide-down",
];

export function initKinetic() {
  const section = document.getElementById("kinetic");
  if (!section) return;

  const canvas = document.getElementById("kinetic-bg");
  const words = [...section.querySelectorAll(".kinetic__word")];
  if (!words.length) return;

  if (prefersReducedMotion) {
    words.forEach((word, i) => {
      gsap.set(word, {
        opacity: i === 0 ? 1 : 0.35,
        y: 0,
        x: 0,
        scale: 1,
        filter: "none",
        clipPath: "none",
        xPercent: -50,
        yPercent: -50,
      });
    });
    if (canvas) drawStaticGradient(canvas);
    return;
  }

  const wordCount = words.length;
  // Room per word: enter + hold + exit. Longer pin = more cinematic.
  const stageHeight = () => window.innerHeight * wordCount * 0.85;

  // Shader controller — started/stopped by the SAME pin as the words
  // so the bg never freezes mid-sequence while text still scrubs.
  const shader = canvas ? createColourShader(canvas) : null;

  // Absolute-center stack — every word sits on the same stage origin
  words.forEach((word, i) => {
    const style = STYLES[i % STYLES.length];
    gsap.set(word, {
      position: "absolute",
      left: "50%",
      top: "50%",
      xPercent: -50,
      yPercent: -50,
      ...hiddenState(style),
    });
  });

  ScrollTrigger.create({
    trigger: section,
    start: "top top",
    end: () => `+=${stageHeight()}`,
    pin: true,
    scrub: 0.85,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onToggle: (self) => {
      if (self.isActive) shader?.start();
      else shader?.stop();
    },
    onEnter: () => shader?.start(),
    onEnterBack: () => shader?.start(),
    onLeave: () => shader?.stop(),
    onLeaveBack: () => shader?.stop(),
    onUpdate: (self) => {
      const progress = self.progress;
      shader?.setProgress(progress);

      const slice = 1 / wordCount;
      words.forEach((word, i) => {
        const style = STYLES[i % STYLES.length];
        const start = i * slice;
        const end = (i + 1) * slice;
        const local = (progress - start) / slice;

        if (progress < start || progress > end) {
          gsap.set(word, {
            opacity: 0,
            x: 0,
            y: 0,
            scale: 1,
            scaleX: 1,
            scaleY: 1,
            filter: "blur(0px)",
            clipPath: "none",
            xPercent: -50,
            yPercent: -50,
          });
          return;
        }

        // 25% enter · 50% hold · 25% exit
        if (local < 0.25) {
          applyWordProgress(word, style, local / 0.25);
        } else if (local < 0.75) {
          applyWordProgress(word, style, 1);
        } else {
          applyWordExit(word, style, (local - 0.75) / 0.25);
        }
      });
    },
  });

  // Warm-start shader as the section approaches so first pin frame isn't black
  ScrollTrigger.create({
    trigger: section,
    start: "top 90%",
    end: "top top",
    onEnter: () => shader?.start(),
    onEnterBack: () => shader?.start(),
  });
}

/* ---------- Initial / hidden state per reveal style ---------- */
function hiddenState(style) {
  if (style === "mask") return { opacity: 0, clipPath: "inset(0 0 100% 0)", scale: 1, x: 0, y: 0, filter: "blur(0px)", scaleX: 1, scaleY: 1 };
  if (style === "horizontal") return { opacity: 0, x: 180, y: 0, scale: 1, filter: "blur(0px)", clipPath: "none", scaleX: 1, scaleY: 1 };
  if (style === "explode") return { opacity: 0, scale: 2.6, filter: "blur(24px)", x: 0, y: 0, clipPath: "none", scaleX: 1, scaleY: 1 };
  if (style === "draw") return { opacity: 1, clipPath: "inset(0 100% 0 0)", scale: 1, x: 0, y: 0, filter: "blur(0px)", scaleX: 1, scaleY: 1 };
  if (style === "crack") return { opacity: 0, scale: 1.4, filter: "blur(12px)", x: 0, y: 0, clipPath: "none", scaleX: 1, scaleY: 1 };
  if (style === "scale") return { opacity: 0, scaleY: 0.12, scaleX: 1.35, scale: 1, x: 0, y: 0, filter: "blur(0px)", clipPath: "none" };
  if (style === "blur") return { opacity: 0, filter: "blur(18px)", scale: 1.06, x: 0, y: 0, clipPath: "none", scaleX: 1, scaleY: 1 };
  if (style === "slide-down") return { opacity: 0, y: -140, x: 0, scale: 1, filter: "blur(0px)", clipPath: "none", scaleX: 1, scaleY: 1 };
  return { opacity: 0, scale: 1, x: 0, y: 0, filter: "blur(0px)", clipPath: "none" };
}

/* Apply word entrance 0..1 — always re-applies full props (no sticky partials) */
function applyWordProgress(word, style, progress) {
  const p = Math.max(0, Math.min(1, progress));
  const base = { xPercent: -50, yPercent: -50 };

  if (style === "mask") {
    gsap.set(word, { ...base, opacity: p, clipPath: `inset(0 0 ${100 - p * 100}% 0)`, scale: 1, x: 0, y: 0, filter: "blur(0px)" });
  } else if (style === "horizontal") {
    gsap.set(word, { ...base, opacity: p, x: 180 * (1 - p), y: 0, scale: 1, filter: "blur(0px)", clipPath: "none" });
  } else if (style === "explode") {
    gsap.set(word, { ...base, opacity: p, scale: 2.6 - p * 1.6, filter: `blur(${24 * (1 - p)}px)`, x: 0, y: 0, clipPath: "none" });
  } else if (style === "draw") {
    gsap.set(word, { ...base, opacity: 1, clipPath: `inset(0 ${100 - p * 100}% 0 0)`, scale: 1, x: 0, y: 0, filter: "blur(0px)" });
  } else if (style === "crack") {
    gsap.set(word, { ...base, opacity: p, scale: 1.4 - p * 0.4, filter: `blur(${12 * (1 - p)}px)`, x: 0, y: 0, clipPath: "none" });
  } else if (style === "scale") {
    gsap.set(word, { ...base, opacity: p, scaleY: 0.12 + p * 0.88, scaleX: 1.35 - p * 0.35, x: 0, y: 0, filter: "blur(0px)", clipPath: "none" });
  } else if (style === "blur") {
    gsap.set(word, { ...base, opacity: p, filter: `blur(${18 * (1 - p)}px)`, scale: 1.06 - p * 0.06, x: 0, y: 0, clipPath: "none" });
  } else if (style === "slide-down") {
    gsap.set(word, { ...base, opacity: p, y: -140 * (1 - p), x: 0, scale: 1, filter: "blur(0px)", clipPath: "none" });
  }
}

/* Exit: fade + lift / blur so the next word has a clean stage */
function applyWordExit(word, style, progress) {
  const p = Math.max(0, Math.min(1, progress));
  const base = { xPercent: -50, yPercent: -50 };
  // Start from fully revealed, then leave
  if (style === "draw") {
    gsap.set(word, {
      ...base,
      opacity: 1 - p,
      clipPath: `inset(0 0% ${p * 100}% 0)`,
      y: -40 * p,
      scale: 1,
      filter: `blur(${10 * p}px)`,
    });
  } else {
    gsap.set(word, {
      ...base,
      opacity: 1 - p,
      y: -60 * p,
      scale: 1 + p * 0.08,
      filter: `blur(${12 * p}px)`,
      clipPath: "none",
      x: 0,
      scaleX: 1,
      scaleY: 1,
    });
  }
}

/* ---------- WebGL colour background ----------
   Returns { start, stop, setProgress } so the pin ST owns the lifecycle.
   The old "bottom 20%" leave killed the RAF mid-pin while words kept scrubbing.
*/
function createColourShader(canvas) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
    // preserveDrawingBuffer helps sampling; low cost at our capped DPR
    preserveDrawingBuffer: true,
  });
  if (!gl) {
    canvas.style.background = "linear-gradient(135deg,#ff2d92,#8b5cf6,#00d4ff)";
    return null;
  }

  const vs = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;
  const fs = `
    precision mediump float;
    uniform float u_time;
    uniform float u_scroll;
    uniform vec2 u_res;
    uniform vec3 u_c1;
    uniform vec3 u_c2;
    uniform vec3 u_c3;

    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec2 mod289(vec2 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec3 permute(vec3 x){return mod289(((x*34.0)+1.0)*x);}
    float snoise(vec2 v){
      const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902490);
      vec2 i=floor(v+dot(v,C.yy));
      vec2 x0=v-i+dot(i,C.xx);
      vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
      vec4 x12=x0.xyxy+C.zzww;x12.xy-=i1;
      i=mod289(i);
      vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
      vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);
      m=m*m;m=m*m;
      vec3 x=2.0*fract(p*C.www)-1.0;
      vec3 h=abs(x)-0.5;
      vec3 ox=floor(x+0.5);
      vec3 a0=x-ox;
      m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
      vec3 g;
      g.x=a0.x*x0.x+h.x*x0.y;
      g.yz=a0.yz*x12.xz+h.yz*x12.yw;
      return 130.0*dot(m,g);
    }
    float fbm(vec2 p){
      float v=0.0;float a=0.5;
      for(int i=0;i<4;i++){v+=a*snoise(p);p*=2.0;a*=0.5;}
      return v;
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/u_res.xy;
      vec2 p=uv;
      p.x*=u_res.x/u_res.y;
      float t=u_time*0.15+u_scroll*1.2;
      vec2 d1=vec2(fbm(p+vec2(0.0,t)),fbm(p+vec2(5.2,t)));
      float n=fbm(p+d1*1.6);
      float k=(n+1.0)*0.5;
      vec3 col=mix(mix(u_c1,u_c2,smoothstep(0.0,0.5,k)),
                   mix(u_c2,u_c3,smoothstep(0.5,1.0,k)),k);
      col*=0.7+0.4*smoothstep(0.3,0.7,1.0-length(uv-0.5));
      float grain=fract(sin(dot(uv,vec2(12.9898,78.233)))*43758.5453);
      col+=(grain-0.5)*0.04;
      gl_FragColor=vec4(col,1.0);
    }
  `;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vsh = compile(gl.VERTEX_SHADER, vs);
  const fsh = compile(gl.FRAGMENT_SHADER, fs);
  if (!vsh || !fsh) {
    canvas.style.background = "linear-gradient(135deg,#ff2d92,#8b5cf6,#00d4ff)";
    return null;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, vsh);
  gl.attachShader(prog, fsh);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.style.background = "linear-gradient(135deg,#ff2d92,#8b5cf6,#00d4ff)";
    return null;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, "u_time");
  const uScroll = gl.getUniformLocation(prog, "u_scroll");
  const uRes = gl.getUniformLocation(prog, "u_res");
  const uC1 = gl.getUniformLocation(prog, "u_c1");
  const uC2 = gl.getUniformLocation(prog, "u_c2");
  const uC3 = gl.getUniformLocation(prog, "u_c3");

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    canvas.width = Math.floor(Math.max(1, canvas.offsetWidth) * dpr);
    canvas.height = Math.floor(Math.max(1, canvas.offsetHeight) * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  window.addEventListener("resize", resize);

  const toneTriplets = TONES.map((hex) => {
    const h = hex.replace("#", "");
    return [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255,
    ];
  });

  let scroll = 0;
  let target = 0;
  let running = false;
  let frames = 0;

  const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

  const render = () => {
    if (!running) return;
    // Always advance time — colour field breathes even if scroll is still
    scroll += (target - scroll) * 0.12;
    // Soft ambient drift so the bg never looks "paused" on a hold
    const now = performance.now() * 0.001;
    const ambient = scroll + now * 0.04;

    const span = toneTriplets.length;
    const f = ambient * span * 0.35 + scroll * span * 0.65;
    const idx = Math.min(Math.floor(f) % span, span - 1);
    const nextIdx = (idx + 1) % span;
    const lerp = f - Math.floor(f);
    const c1 = mix(toneTriplets[idx], toneTriplets[nextIdx], lerp);
    const c2 = mix(
      toneTriplets[(idx + 1) % span],
      toneTriplets[(idx + 2) % span],
      lerp
    );
    const c3 = mix(
      toneTriplets[(idx + 2) % span],
      toneTriplets[(idx + 3) % span],
      lerp
    );

    // Ensure canvas has real pixels (pin can leave offsetWidth stale once)
    if (canvas.width < 2 || canvas.height < 2) resize();

    gl.useProgram(prog);
    gl.uniform1f(uTime, now);
    gl.uniform1f(uScroll, scroll);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform3fv(uC1, c1);
    gl.uniform3fv(uC2, c2);
    gl.uniform3fv(uC3, c3);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frames++;
  };

  const start = () => {
    if (running) return;
    running = true;
    resize();
    gsap.ticker.add(render);
    render();
  };
  const stop = () => {
    if (!running) return;
    running = false;
    gsap.ticker.remove(render);
  };
  const setProgress = (p) => {
    target = p;
  };

  // Expose frame counter for diagnostics
  canvas.__auroraFrames = () => frames;

  return { start, stop, setProgress };
}

function drawStaticGradient(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = Math.max(1, canvas.offsetWidth);
  const h = Math.max(1, canvas.offsetHeight);
  canvas.width = w;
  canvas.height = h;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#ff2d92");
  grad.addColorStop(0.5, "#8b5cf6");
  grad.addColorStop(1, "#00d4ff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}
