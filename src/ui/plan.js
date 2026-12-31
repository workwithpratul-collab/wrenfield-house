import { ROOMS, THINGS, fit } from "../domain/house.js";
const F = 10; // drawing units in a foot
/** A floor plan to scale, with her things in it. What does not fit hangs over the end of the wall. @param {import("../domain/house.js").Room} room @param {import("../domain/house.js").Thing[]} things */
export function plan(room, things) {
  const r = ROOMS[room], W = r.w * F, H = r.h * F, s = r.split * F, left = s || 0, box = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {string} */ c) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" class="${c}"/>`;
  const inch = F / 12, end = (r.free[0] + r.free[1]) * F;
  let x = r.free[0] * F, out = "";
  for (const t of /** @type {const} */ (["piano", "books", "clock"])) {
    if (!things.includes(t)) continue;
    const w = THINGS[t].w * inch, d = THINGS[t].d * inch;
    out += box(x, H - d, w, d, x + w > end + 0.5 ? "mine over" : "mine");
    x += w + 2 * inch;
  }
  const mid = left + (W - left) / 2;
  if (things.includes("pots")) for (const i of [-1, 0, 1]) out += `<circle cx="${mid + i * 16}" cy="9" r="6" class="mine"/>`;
  if (things.includes("chair")) out += `<g transform="rotate(-24 ${mid - 11} 50)">${box(mid - 24, 38, 26.7, 24, "mine")}</g>`;
  if (things.includes("dog")) out += `<ellipse cx="${mid + 40}" cy="84" rx="17" ry="13" class="mine"/>`;
  const bed = s ? box(4, 60, 67, 50, "bed") : box(4, 26, 50, 67, "bed"), bath = s ? box(0, H - 70, s - 25, 70, "bath") : box(0, H - 70, 70, 70, "bath");
  const door = s ? [left + 5, 30] : [72, 26];
  return `<svg viewBox="-6 -6 ${W + 60} ${H + 12}" style="--w:${W + 60}" role="img" aria-label="${r.name}, ${r.w} by ${r.h} feet. ${fit(room, things).ok ? "Everything fits." : "Not everything fits."}">${box(0, 0, W, H, "floor")}${s ? `<path d="M${s} 0V${H * 0.55}M${s} ${H * 0.55 + 30}V${H}" class="wall"/>` : ""}${bath}${bed}${box(0, 0, W, H, "wall")}<path d="M${mid - 34} 0h68${room === "corner" ? `M${W} 40v68` : ""}" class="glass"/><path d="M${door[0]} ${H}h${door[1]}" class="door"/>${out}</svg>`;
}
