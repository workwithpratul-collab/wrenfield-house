import { calm, loop, open } from "./gl.js";
/** Back to front, as they stand in the room. */
export const ORDER = ["books", "clock", "piano", "pots", "chair", "dog"];
const N = ORDER.length;
const each = (/** @type {(i:number)=>string} */ f) => ORDER.map((_, i) => f(i)).join("\n  ");
const FRAG = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D B, ${ORDER.map((_, i) => `P${i}`).join(", ")}, M0, M1; uniform vec4 view; uniform float k[${N}];
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float m(int i, vec2 p){ vec3 a = i < 3 ? texture(M0, p).rgb : texture(M1, p).rgb; int j = i % 3; return j == 0 ? a.r : j == 1 ? a.g : a.b; }
// what one thing does to the light around it: its shadow, and the colour it throws
vec3 shade(vec3 with, vec3 b, float own, float k){ vec3 r = clamp(with / max(b, vec3(.004)), 0., 1.6); r = mix(vec3(1.), r, smoothstep(.02, .07, abs(r.r + r.g + r.b - 3.) / 3.)); return mix(vec3(1.), r, k * (1. - smoothstep(.45, .9, own))); }
void main(){ vec2 p = view.xy + (vec2(v.x, 1. - v.y) - .5) * view.zw; vec3 b = lin(texture(B, p).rgb), soft = lin(textureLod(B, p, 1.3).rgb);
  ${each((i) => `vec3 s${i} = k[${i}] > 0. ? shade(lin(textureLod(P${i}, p, 1.3).rgb), soft, m(${i}, p), k[${i}]) : vec3(1.);`)}
  vec3 all = ${ORDER.map((_, i) => `s${i}`).join(" * ")}; vec3 c = b * all; vec2 q; float a;
  // its outline is cut a little wide: that rim of its own picture already holds the right shadow
  // it takes the shade of whatever stands in front of it, never of what stands behind
  // each thing comes down the last few inches and settles on its own shadow
  ${each((i) => `if (k[${i}] > 0.) { q = p + vec2(0., (1. - k[${i}]) * (1. - k[${i}]) * .05); a = m(${i}, q); a = mix(smoothstep(.08, .45, a), smoothstep(.78, .94, a), ${i ? `max(0., ${ORDER.slice(0, i).map((_, j) => `m(${j}, p) * step(.5, k[${j}])`).reduce((x, y) => `max(${x}, ${y})`)})` : "0."}) * smoothstep(0., .35, k[${i}]); if (a > 0.) c = mix(c, lin(texture(P${i}, q).rgb)${ORDER.map((_, j) => (j > i ? ` * s${j}` : "")).join("")}, a); }`)}
  o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;
/** @param {HTMLCanvasElement} canvas @param {string} base @param {"d"|"p"} kind */
export function makeRoom(canvas, base, kind) {
  const g = open(canvas, FRAG);
  if (!g) return null;
  const { gl, u, load, bind } = g, K = new Float32Array(N), goal = new Float32Array(N), ratio = kind === "d" ? 1920 / 823 : 3 / 4;
  ["B", ...ORDER.map((_, i) => `P${i}`), "M0", "M1"].forEach((n, i) => gl.uniform1i(u(n), i));
  const want = ORDER.map(() => false);
  let last = 0;
  const lp = loop(
    canvas,
    (ms) => {
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      for (let i = 0; i < N; i++) K[i] = calm() ? goal[i] : goal[i] > K[i] ? Math.min(goal[i], K[i] + dt / 0.75) : Math.max(goal[i], K[i] - dt / 0.35);
      const a = canvas.width / canvas.height, h = a > ratio ? ratio / a : 1, w = (h * a) / ratio;
      // a wide window loses wall; a short phone loses floor, so the headline stays clear of the window
      gl.uniform4f(u("view"), 0.5, kind === "p" ? h / 2 + (1 - h) * 0.42 : 1 - h / 2 - (1 - h) * 0.3, w, h);
      gl.uniform1fv(u("k[0]"), K);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    (scale) => {
      const d = Math.min(devicePixelRatio || 1, 1.75) * scale;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * d));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * d));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
  );
  new IntersectionObserver((e) => lp.show(e[e.length - 1].isIntersecting)).observe(canvas);
  /** @type {Map<string, Promise<void>>} */
  const got = new Map();
  // slot 15 is only for loading
  const slot = (/** @type {string} */ n) => { const i = ORDER.indexOf(n); return i < 0 ? { empty: 0, "mask-0": N + 1, "mask-1": N + 2 }[n] ?? 0 : i + 1; };
  const need = (/** @type {string} */ n) => {
    let q = got.get(n);
    if (!q) got.set(n, (q = load(`${base}${n}-${kind}.webp`, true).then((x) => bind(slot(n), x))));
    return q;
  };
  return {
    async start() {
      await Promise.all([need("empty"), need("mask-0"), need("mask-1")]);
      lp.begin();
    },
    /** @param {string} n @param {boolean} on */
    async put(n, on) {
      const i = ORDER.indexOf(n);
      want[i] = on;
      if (on) await need(n);
      goal[i] = want[i] ? 1 : 0;
      lp.wake();
    },
    warm: () => Promise.allSettled(ORDER.map(need)),
  };
}
