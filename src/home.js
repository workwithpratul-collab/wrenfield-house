import { MENU, NIGHT, ROOMS, THINGS, care, check, days, fit, iso, money, smallest, spell } from "./domain/house.js";
import { calm } from "./stage/gl.js";
import { makeRoom } from "./stage/room.js";
import { $, $$, el, get, put } from "./ui/dom.js";
import { larger } from "./ui/larger.js";
import { menu } from "./ui/menu.js";
import { plan } from "./ui/plan.js";

menu();
larger();
/** @typedef {import("./domain/house.js").Thing} Thing */
const tall = matchMedia("(max-aspect-ratio: 4/5)");
tall.addEventListener("change", () => location.reload());
const at = (/** @type {string} */ s) => /** @type {HTMLElement} */ ($(s));
const list = (/** @type {string[]} */ L) => (L.length < 2 ? L.join("") : `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}`);

// Her things
const view = /** @type {HTMLCanvasElement} */ ($("#view")), room = makeRoom(view, "./room/", tall.matches ? "p" : "d");
if (!room) document.documentElement.classList.add("flat");
/** @type {Set<Thing>} */
const hers = new Set();
/** @type {import("./domain/house.js").Room} */
let flat = "one";
/** @type {Set<import("./domain/house.js").Help>} */
const help = new Set();
const long = (/** @type {Thing} */ t) => { const x = THINGS[t], n = "long" in x ? x.long : x.name; return n.replace(/^(Her|The)/, (m) => m.toLowerCase()); };
function tell() {
  const L = /** @type {Thing[]} */ (Object.keys(THINGS).filter((t) => hers.has(/** @type {Thing} */ (t)))), s = smallest(L), f = fit(flat, L), name = ROOMS[flat].name.toLowerCase();
  at("#verdict").textContent = !L.length ? "Go back up and choose what she would bring. Each piece is drawn here at its real size." : f.ok ? `Yes. ${list(L.map(long)).replace(/^./, (c) => c.toUpperCase())} ${L.length > 1 ? "fit" : "fits"} in the ${name}${s === flat ? "" : `, and in the smaller ${ROOMS[/** @type {keyof typeof ROOMS} */ (s)].name.toLowerCase()} too`}.` : `Not in the ${name}. The wall is ${f.over} ${f.over === 1 ? "inch" : "inches"} too short for the tall pieces. ${s ? `They fit in the ${ROOMS[s].name.toLowerCase()}, or leave one at home.` : "One of them has to stay behind."}`;
  for (const b of $$("[data-room]")) {
    const k = /** @type {typeof flat} */ (b.dataset.room), ok = fit(k, L).ok, e = /** @type {HTMLElement} */ ($(".fits", b));
    b.setAttribute("aria-pressed", String(k === flat));
    $(".draw", b)?.replaceChildren(document.createRange().createContextualFragment(plan(k, L)));
    b.style.setProperty("--f", String(ROOMS[k].w * 10 + 60));
    b.style.setProperty("--share", String(((ROOMS[k].w * 10 + 60) / 380) * 100));
    e.textContent = !L.length ? "" : ok ? "Everything fits" : "Not everything fits";
    e.classList.toggle("no", !ok);
  }
  const c = care([...help]);
  at("#knock").textContent = !help.size ? "Nobody knocks unless she asks. The day is hers." : `Somebody knocks ${c.knocks === 0 ? "once a week" : c.knocks === 1 ? "once a day" : `${c.knocks} times a day`}${c.minutes ? `, for about ${spell(c.minutes)} in all. The other ${spell(c.left)} are hers.` : ". Every day is hers."}`;
  at("#billname").textContent = `${ROOMS[flat].name}${help.size ? " with the help you chose" : ", with no extra help"}`;
  at("#bill").textContent = `${money(ROOMS[flat].price + c.cost)} a month`;
}
const things = $$("[data-thing]");
/** @param {Thing} t @param {boolean} on */
function bring(t, on) {
  if (on) hers.add(t);
  else hers.delete(t);
  things.find((b) => b.dataset.thing === t)?.setAttribute("aria-pressed", String(on));
  room?.put(t, on).catch(() => {});
  tell();
}
things.forEach((b) => b.addEventListener("click", () => bring(/** @type {Thing} */ (b.dataset.thing), b.getAttribute("aria-pressed") !== "true")));
tell();
room?.start().then(() => {
  view.classList.add("on");
  // the room is empty for a moment, then her chair arrives
  setTimeout(() => !hers.size && bring("chair", true), calm() ? 0 : 1100);
  setTimeout(() => room.warm(), 2500);
}, () => document.documentElement.classList.add("flat"));
$$("[data-room]").forEach((b) => b.addEventListener("click", () => {
  flat = /** @type {typeof flat} */ (b.dataset.room);
  tell();
}));
$$(".help input").forEach((i) => i.addEventListener("change", () => {
  const e = /** @type {HTMLInputElement} */ (i), h = /** @type {import("./domain/house.js").Help} */ (e.value);
  if (e.checked) help.add(h);
  else help.delete(h);
  tell();
}));

// Three in the morning
const night = at("#night"), press = at("#press"), steps = $$("#steps li");
let tick = 0;
press.addEventListener("click", () => {
  clearInterval(tick);
  if (night.classList.toggle("told")) {
    press.textContent = "Let her sleep";
    let i = 0;
    const next = () => {
      steps[i]?.classList.add("in");
      if (i === 2 || calm()) night.classList.add("on");
      if (++i >= NIGHT.length) clearInterval(tick);
    };
    if (calm()) while (i < NIGHT.length) next();
    else {
      next();
      tick = window.setInterval(next, 1500);
    }
  } else {
    press.textContent = "She presses her button";
    night.classList.remove("on");
    steps.forEach((s) => s.classList.remove("in"));
  }
});

// Lunch
const wd = new Intl.DateTimeFormat("en-US", { weekday: "short" }), whole = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }), next = days(new Date());
at("#days").append(...next.map((d) => el("label", {}, el("input", { type: "radio", name: "day", value: iso(d), "aria-label": whole.format(d) }), el("span", {}, wd.format(d), el("b", {}, String(d.getDate()))))));
const form = /** @type {HTMLFormElement} */ ($("#form")), val = (/** @type {string} */ i) => /** @type {HTMLInputElement} */ ($(`#${i}`)).value.trim();
at("#days").addEventListener("change", (e) => {
  const d = next.find((x) => iso(x) === /** @type {HTMLInputElement} */ (e.target).value);
  if (d) at("#on").textContent = `${whole.format(d)}: ${MENU[d.getDay()][0].replace(/^./, (c) => c.toLowerCase())}, then ${MENU[d.getDay()][1].toLowerCase()}`;
});
const errors = () => {
  const e = check({ who: val("who"), phone: val("phone"), day: String(new FormData(form).get("day") ?? "") });
  for (const i of ["day", "who", "phone"]) {
    at(`#e-${i}`).textContent = e[i] ?? "";
    if (i !== "day") at(`#${i}`).setAttribute("aria-invalid", String(!!e[i]));
  }
  return e;
};
form.addEventListener("input", () => form.dataset.tried && errors());
form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  form.dataset.tried = "1";
  const e = errors();
  if (Object.keys(e).length) return /** @type {HTMLElement} */ (e.day ? $("#days input") : e.who ? $("#who") : $("#phone")).focus();
  const day = String(new FormData(form).get("day")), d = next.find((x) => iso(x) === day);
  put("wrenfield.lunch", JSON.stringify([{ id: `l${Date.now().toString(36)}`, day, who: val("who"), phone: val("phone"), guests: val("guests"), dish: val("dish"), avoid: val("avoid"), things: [...hers], room: flat, help: [...help], state: "new" }, ...JSON.parse(get("wrenfield.lunch") ?? "[]")]));
  form.hidden = true;
  at("#sent").hidden = false;
  const h = /** @type {HTMLElement} */ ($("#sent h3"));
  h.textContent = `See you ${d ? whole.format(d) : "soon"}, at noon`;
  h.focus();
});
