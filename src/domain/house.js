// Facts and rules of the house. No page access, always tested. Prices, sizes and staffing are samples.
/** Widths and depths in inches. `wall`: it has to stand against a free wall. In the order they stand along it. */
export const THINGS = {
  chair: { name: "Her armchair", w: 32, d: 29 },
  piano: { name: "The piano", w: 59, d: 25, wall: true },
  books: { name: "Her books", long: "Her bookcase", w: 40, d: 12, wall: true },
  clock: { name: "The tall clock", w: 23, d: 16, wall: true },
  pots: { name: "Tomato pots", long: "The tomato pots", w: 48, d: 16 },
  dog: { name: "The dog", long: "The dog’s bed", w: 40, d: 32 },
};
/** @typedef {keyof typeof THINGS} Thing */
/** Sizes in feet. `free`: where the free wall starts and how long it is. */
export const ROOMS = {
  studio: { name: "Studio", w: 18, h: 18, price: 4950, split: 0, free: [10, 8], text: "One bright room with a bed at one side, a small kitchen and her own bathroom." },
  one: { name: "One bedroom", w: 26, h: 20, price: 5900, split: 11, free: [15, 11], text: "A living room with the big window, a separate bedroom and a bathroom." },
  corner: { name: "Corner apartment", w: 32, h: 21, price: 6850, split: 12, free: [15, 17], text: "The largest. Windows on two sides, and wall enough for a piano and all her books." },
};
/** @typedef {keyof typeof ROOMS} Room */
/** National median for assisted living, monthly, 2025. CareScout Cost of Care Survey. */
export const MEDIAN = 6200;
export const MEDIAN_LINK = "https://www.carescout.com/cost-of-care";
/** Do her things fit? @param {Room} room @param {Thing[]} things */
export function fit(room, things) {
  const long = things.filter((t) => "wall" in THINGS[t]), gap = 2 * Math.max(0, long.length - 1);
  const need = long.reduce((s, t) => s + THINGS[t].w, 0) + gap, have = ROOMS[room].free[1] * 12;
  return { ok: need <= have, over: Math.max(0, need - have), need, have };
}
/** The smallest apartment that takes everything. @param {Thing[]} things @returns {Room|null} */
export const smallest = (things) => /** @type {Room[]} */ (Object.keys(ROOMS)).find((r) => fit(r, things).ok) ?? null;
/** cost: dollars a month. day: visits on a usual day. min: minutes each. */
export const HELP = {
  pills: { name: "Her medicines", cost: 350, day: 2, min: 5, who: "A nurse sets them out. An aide brings them." },
  dress: { name: "Getting dressed", cost: 480, day: 2, min: 15, who: "The same aide on most mornings." },
  bath: { name: "A shower", cost: 420, day: 0.5, min: 30, who: "Every other day, or when she asks." },
  walk: { name: "Walking to meals", cost: 300, day: 3, min: 5, who: "An arm to hold, there and back." },
  mind: { name: "Small reminders", cost: 380, day: 3, min: 5, who: "Lunch is ready. Your daughter calls at four." },
  wash: { name: "Her laundry", cost: 120, day: 0, min: 0, who: "Once a week, back in her own drawers." },
};
/** @typedef {keyof typeof HELP} Help */
/** @param {Help[]} L */
export function care(L) {
  const cost = L.reduce((s, h) => s + HELP[h].cost, 0), knocks = Math.ceil(L.reduce((s, h) => s + HELP[h].day, 0)), minutes = Math.round(L.reduce((s, h) => s + HELP[h].day * HELP[h].min, 0) / 5) * 5;
  return { cost, knocks, minutes, left: 24 * 60 - minutes };
}
/** @param {number} m */
export const spell = (m) => { const h = Math.floor(m / 60), r = m % 60, H = h ? `${h} hour${h === 1 ? "" : "s"}` : "", M = r ? `${r} minutes` : ""; return [H, M].filter(Boolean).join(" and ") || "no time"; };
/** @param {number} n */
export const money = (n) => `$${n.toLocaleString("en-US")}`;
export const MENU = [
  ["Pot roast, carrots and mashed potatoes", "Peach cobbler"],
  ["Chicken pot pie and green beans", "Apple crisp"],
  ["Tomato soup and a grilled cheese sandwich", "Oatmeal cookies"],
  ["Baked salmon, peas and buttered noodles", "Lemon pudding"],
  ["Turkey, stuffing and cranberry sauce", "Pumpkin pie"],
  ["Crab cakes, coleslaw and corn", "Vanilla ice cream"],
  ["Meatloaf, gravy and roast potatoes", "Shoofly pie"],
];
export const NIGHT = [
  ["Now", "Her button lights up the phone of the aide on her floor."],
  ["About 1 minute", "The aide speaks to her through the room. She does not have to get up."],
  ["About 4 minutes", "Somebody is at her door with the light from the hall behind them."],
  ["The same night", "You are called if she fell or is hurt, whatever the hour. If not, you hear in the morning."],
];
/** @typedef {{id:string, day:string, who:string, phone:string, guests:string, dish:string, avoid:string, things:Thing[], room:Room, help:Help[], state:"new"|"called"|"came"}} Lunch */
/** @param {{who:string, phone:string, day:string}} f */
export function check(f) {
  /** @type {Record<string, string>} */
  const e = {};
  if (!f.day) e.day = "Please pick a day.";
  if (f.who.trim().length < 2) e.who = "Please write your name.";
  if (f.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length !== 10) e.phone = "Please write a 10-digit phone number.";
  return e;
}
/** @param {Date} d */
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** The next days for lunch, starting tomorrow. @param {Date} now */
export const days = (now, n = 7) => Array.from({ length: n }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + i));
/** The diary: soonest lunch first, those already past at the end. @param {Lunch[]} L @param {string} today */
export const order = (L, today) => L.toSorted((a, b) => +(a.day < today) - +(b.day < today) || a.day.localeCompare(b.day));
/** @param {Date} now @returns {Lunch[]} */
export const samples = (now) => {
  const d = days(now).map(iso);
  return [
    { id: "s1", day: d[1], who: "Sample family A", phone: "717 555 0101", guests: "The two of us", dish: "Her own mother’s chicken corn soup", avoid: "No nuts", things: ["chair", "piano", "dog"], room: "one", help: ["pills"], state: "new" },
    { id: "s2", day: d[3], who: "Sample family B", phone: "717 555 0102", guests: "Just me first", dish: "", avoid: "", things: ["chair", "books"], room: "studio", help: ["pills", "walk"], state: "called" },
  ];
};
