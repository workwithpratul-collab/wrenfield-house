const VERT = `#version 300 es\nin vec2 a; out vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;
/** A full-window shader and its helpers. @param {HTMLCanvasElement} canvas @param {string} frag */
export function open(canvas, frag) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const pr = gl.createProgram();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  for (const [type, src] of /** @type {[number, string][]} */ ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]])) {
    const s = /** @type {WebGLShader} */ (gl.createShader(type));
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(pr, s);
  }
  gl.bindAttribLocation(pr, 0, "a");
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  /** @type {Record<string, WebGLUniformLocation|null>} */
  const U = {};
  const u = (/** @type {string} */ n) => (U[n] ??= gl.getUniformLocation(pr, n));
  /** @param {TexImageSource} im @param {boolean} [mips] @param {number} [wrap] @param {boolean} [near] */
  const put = (im, mips = false, wrap = /** @type {number} */ (gl.CLAMP_TO_EDGE), near = false) => {
    const x = /** @type {WebGLTexture} */ (gl.createTexture());
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (near) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return x;
  };
  const load = async (/** @type {string} */ src, mips = false, wrap = /** @type {number} */ (gl.CLAMP_TO_EDGE), near = false) => {
    const im = new Image();
    im.src = src;
    await im.decode();
    return put(im, mips, wrap, near);
  };
  /** @param {number} slot @param {WebGLTexture} x */
  const bind = (slot, x) => {
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, x);
  };
  return { gl, u, put, load, bind };
}
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Draws only while the picture is on the screen, and asks for fewer pixels when the phone falls behind.
 * @param {HTMLCanvasElement} canvas @param {(ms:number)=>void} draw @param {(scale:number)=>void} size */
export function loop(canvas, draw, size) {
  let on = false, ready = false, raf = 0, last = 0, slow = 0, scale = 1;
  const frame = (/** @type {number} */ ms) => {
    raf = 0;
    const gap = ms - last;
    last = ms;
    if (gap > 34 && gap < 400) slow++;
    else slow = Math.max(0, slow - 0.5);
    if (slow > 24 && scale > 0.5 && !fixed) {
      scale *= 0.8;
      slow = 0;
      size(scale);
    }
    draw(ms);
    if (!on || still) return;
    // the browser tests run on machines without a graphics chip: a few pictures a second are enough there
    if (fixed) raf = window.setTimeout(() => requestAnimationFrame(frame), 250);
    else raf = requestAnimationFrame(frame);
  };
  const still = calm(), fixed = location.search.includes("probe");
  const wake = () => {
    if (on && ready && !raf) raf = requestAnimationFrame(frame);
  };
  new ResizeObserver(() => {
    size(scale);
    wake();
  }).observe(canvas);
  return {
    wake,
    /** The stage says when this picture can be seen. @param {boolean} is */
    show(is) {
      on = is;
      wake();
    },
    begin() {
      ready = true;
      size(scale);
      wake();
    },
  };
}
