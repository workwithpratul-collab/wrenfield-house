import { expect, it } from "vitest";
import { HELP, MENU, ROOMS, THINGS, care, check, days, fit, iso, order, samples, smallest, spell } from "../../src/domain/house.js";

const ALL = /** @type {import("../../src/domain/house.js").Thing[]} */ (Object.keys(THINGS));
it("is honest about what fits", () => {
  expect(fit("studio", ["chair", "dog", "pots"]).ok).toBe(true);
  expect(fit("studio", ["piano", "books"])).toEqual({ ok: false, over: 5, need: 101, have: 96 });
  expect(fit("studio", ["piano", "clock"]).ok).toBe(true);
  expect(smallest(ALL)).toBe("one");
  expect(smallest([])).toBe("studio");
  for (const r of /** @type {const} */ (["one", "corner"])) expect(fit(r, ALL).ok).toBe(true);
});
it("keeps the free wall inside the apartment", () => { for (const r of Object.values(ROOMS)) expect(r.free[0] + r.free[1]).toBeLessThanOrEqual(r.w); });
it("adds up help, and never more than a day", () => {
  expect(care([])).toEqual({ cost: 0, knocks: 0, minutes: 0, left: 1440 });
  const c = care(/** @type {import("../../src/domain/house.js").Help[]} */ (Object.keys(HELP)));
  expect(c.cost).toBe(2050);
  expect(c.knocks).toBe(11);
  expect(c.minutes + c.left).toBe(1440);
  expect([spell(40), spell(60), spell(1400)]).toEqual(["40 minutes", "1 hour", "23 hours and 20 minutes"]);
});
it("offers the next seven days, over a new year too", () => { expect(days(new Date(2026, 11, 30)).map(iso)).toEqual(["2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05", "2027-01-06"]); expect(MENU).toHaveLength(7); });
it("puts the soonest lunch first and past ones last", () => { const L = samples(new Date(2027, 0, 1)); expect(order([{ ...L[0], id: "old", day: "2026-12-30" }, L[1], L[0]], "2027-01-01").map((l) => l.id)).toEqual(["s1", "s2", "old"]); });
it("reads American phone numbers", () => { for (const phone of ["717 555 0101", "(717) 555-0101", "+1 717-555-0101"]) expect(check({ who: "Ann", phone, day: "2027-01-02" })).toEqual({}); expect(Object.keys(check({ who: "", phone: "12", day: "" }))).toEqual(["day", "who", "phone"]); });
