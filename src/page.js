import { HELP, ROOMS, THINGS, care, iso, money, order, samples } from "./domain/house.js";
import { $, $$, el, get, put } from "./ui/dom.js";
import { larger } from "./ui/larger.js";
import { menu } from "./ui/menu.js";

menu();
larger();
$$(".menu li")[new Date().getDay()]?.classList.add("now");
const book = $("#book");
if (book) {
  const marks = () => JSON.parse(get("wrenfield.marks") ?? "{}"), full = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }), part = new Intl.DateTimeFormat("en-US", { weekday: "long" }), mon = new Intl.DateTimeFormat("en-US", { month: "long" });
  const draw = () => {
    const now = new Date(), today = iso(now), m = marks(), L = order([...JSON.parse(get("wrenfield.lunch") ?? "[]"), ...samples(now)].map((l) => ({ ...l, state: m[l.id] ?? l.state })), today), first = L.find((l) => l.day >= today);
    const at = (/** @type {string} */ s) => { const [y, a, d] = s.split("-").map(Number); return new Date(y, a - 1, d); };
    /** @type {HTMLElement} */ ($("#next")).textContent = first ? `The next guests come on ${full.format(at(first.day))}.${first.dish ? ` The cook makes: ${first.dish}.` : ""}` : "Nobody is booked yet.";
    book.replaceChildren(...L.map((l) => {
      const d = at(l.day), pick = el("select", { "aria-label": `Where it stands: ${l.who}` }, ...[["new", "Not called yet"], ["called", "Called"], ["came", "Came to lunch"]].map(([v, n]) => el("option", { value: v, selected: v === l.state }, n)));
      pick.addEventListener("change", () => {
        put("wrenfield.marks", JSON.stringify({ ...marks(), [l.id]: pick.value }));
        draw();
        /** @type {HTMLElement|null} */ (book.querySelector(`[data-id="${l.id}"] select`))?.focus();
      });
      return el("li", { class: "seat", "data-id": l.id },
        el("div", { class: "date" }, part.format(d), el("b", {}, String(d.getDate())), mon.format(d)),
        el("div", {}, el("h2", {}, l.who), el("p", {}, `${l.phone}. ${l.guests}.`), el("p", { class: "cook" }, l.dish ? `Cook: ${l.dish}` : "Cook: that day’s menu"), ...(l.avoid ? [el("p", { class: "no" }, `Must not eat: ${l.avoid}`)] : [])),
        el("div", {}, el("p", {}, `${ROOMS[l.room].name}, about ${money(ROOMS[l.room].price + care(l.help).cost)} a month`), el("p", {}, l.things.length ? `Brings: ${l.things.map((/** @type {keyof typeof THINGS} */ t) => THINGS[t].name.replace(/^(Her|The) /, "").toLowerCase()).join(", ")}` : "Has not chosen furniture"), ...(l.help.length ? [el("p", {}, `Help: ${l.help.map((/** @type {keyof typeof HELP} */ h) => HELP[h].name.replace(/^Her /, "").toLowerCase()).join(", ")}`)] : [])),
        pick);
    }));
  };
  draw();
  $("#clear")?.addEventListener("click", () => {
    put("wrenfield.lunch", "[]");
    put("wrenfield.marks", "{}");
    draw();
  });
}
