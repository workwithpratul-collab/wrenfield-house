// Writes every page from the templates in pages/. Facts come from src/domain, so a page can never disagree with the planner.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { HELP, MEDIAN, MENU, NIGHT, ROOMS, THINGS, money } from "../src/domain/house.js";
import { plan } from "../src/ui/plan.js";

const read = (/** @type {string} */ p) => readFileSync(p, "utf8");
export const NAMES = readdirSync("pages").filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));
const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** @type {Record<string, () => string>} */
const lists = {
  things: () => Object.entries(THINGS).map(([k, t]) => `<button type="button" data-thing="${k}" aria-pressed="false">${t.name}</button>`).join("\n"),
  rooms: () => Object.entries(ROOMS).map(([k, r]) => `<button type="button" class="flat-plan" data-room="${k}" aria-pressed="${k === "one"}"><span class="draw"></span><b>${r.name}</b><span>${r.w * r.h} square feet, ${money(r.price)} a month</span><em class="fits"></em></button>`).join("\n"),
  help: () => Object.entries(HELP).map(([k, h]) => `<label><input type="checkbox" value="${k}" /><span class="t"><b>${h.name}</b><span>${h.who}</span></span><span class="c">${money(h.cost)}</span></label>`).join("\n"),
  night: () => NIGHT.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("\n"),
  apartments: () => Object.entries(ROOMS).map(([k, r]) => `<section class="apt"><div class="draw">${plan(/** @type {any} */ (k), [])}</div><div><h2>${r.name}</h2><p class="price">${money(r.price)} a month</p><p>${r.text}</p><p>${r.w} by ${r.h} feet, ${r.w * r.h} square feet. ${r.free[1]} feet of free wall for tall furniture.</p></div></section>`).join("\n"),
  prices: () => `<ul>${Object.values(ROOMS).map((r) => `<li>${r.name}, ${r.w * r.h} square feet: ${money(r.price)} a month</li>`).join("")}</ul>`,
  helps: () => `<ul>${Object.values(HELP).map((h) => `<li>${h.name}: ${money(h.cost)} a month. ${h.who}</li>`).join("")}</ul>`,
  helptable: () => Object.values(HELP).map((h) => `<li><h2>${h.name}</h2><p>${h.who}</p><p class="price">${money(h.cost)} a month</p></li>`).join("\n"),
  nights: () => `<ul>${NIGHT.map(([a, b]) => `<li>${a}: ${b}</li>`).join("")}</ul>`,
  menu: () => MENU.map((m, i) => `<li><b>${DAY[i]}</b><span>${m[0]}</span><span>${m[1]}</span></li>`).join("\n"),
  sizes: () => `<ul>${Object.values(THINGS).map((t) => `<li>${"long" in t ? t.long : t.name}: ${t.w} by ${t.d} inches</li>`).join("")}</ul>`,
  median: () => money(MEDIAN),
};
/** @param {string} name */
function page(name) {
  const home = name === "home", up = home ? "" : "../";
  let html = read(`pages/${name}.html`);
  for (let i = 0; i < 2; i++) html = html.replace(/<!-- part (\w+) -->/g, (_, n) => read(`pages/parts/${n}.html`));
  return html
    .replace(/<!-- list (\w+) -->/g, (_, n) => lists[n]())
    .replaceAll("%up%", up || "./")
    .replace(new RegExp(` data-me="${name}"`, "g"), ' aria-current="page"')
    .replace(/ data-me="\w+"/g, "");
}
/** @returns {string[]} the files written */
export function makePages() {
  return NAMES.map((name) => {
    const file = name === "home" ? "index.html" : `${name}/index.html`;
    if (file.includes("/")) mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page(name));
    return file;
  });
}
if (process.argv[1]?.endsWith("pages.mjs")) console.log(makePages().join("\n"));
