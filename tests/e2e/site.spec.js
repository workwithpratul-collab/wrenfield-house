import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** @param {import("@playwright/test").Page} page */
const watch = (page) => {
  /** @type {string[]} */
  const bad = [];
  page.on("pageerror", (e) => bad.push(String(e)));
  page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  return bad;
};
/** @param {import("@playwright/test").Page} page @param {string} id */
const go = (page, id) => page.evaluate((s) => scrollTo(0, /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect().top + scrollY - /** @type {HTMLElement} */ (document.querySelector(".top")).offsetHeight), id);
for (const p of ["", "apartments/", "care/", "people/", "visiting/", "plain/", "diary/"])
  for (const large of [false, true])
    test(`/${p}${large ? " with larger text" : ""} loads clean, fits and is accessible`, async ({ page }) => {
      const bad = watch(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      if (large) await page.addInitScript(() => localStorage.setItem("wrenfield.large", "1"));
      await page.goto(`./${p}`);
      await page.waitForLoadState("networkidle");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator(".end")).toContainText("This is a concept");
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
      expect(bad).toEqual([]);
    });
test("her armchair arrives, and the rest when asked", async ({ page }) => {
  await page.goto("./?probe");
  const chair = page.locator('[data-thing="chair"]');
  if (!(await page.locator("html.flat").count())) await expect(chair).toHaveAttribute("aria-pressed", "true", { timeout: 15000 });
  else await chair.click();
  await page.locator('[data-thing="piano"]').click();
  await page.locator('[data-thing="books"]').click();
  await go(page, "#fit");
  await expect(page.locator("#verdict")).toContainText("fit in the one bedroom");
  await page.locator('[data-room="studio"]').click();
  await expect(page.locator("#verdict")).toContainText("5 inches too short");
  await expect(page.locator('[data-room="corner"] .fits')).toHaveText("Everything fits");
});
test("the first screen shows the headline, the room and all six things", async ({ page }) => {
  await page.goto("./?probe");
  await expect(page.locator("h1")).toBeInViewport({ ratio: 1 });
  for (const b of await page.locator("[data-thing]").all()) await expect(b).toBeInViewport({ ratio: 1 });
});
test("help changes the day and the price", async ({ page }) => {
  await page.goto("./?probe");
  await expect(page.locator("#knock")).toContainText("The day is hers");
  await page.locator(".help label", { hasText: "Her medicines" }).click();
  await page.locator(".help label", { hasText: "Walking to meals" }).click();
  await expect(page.locator("#knock")).toHaveText("Somebody knocks 5 times a day, for about 25 minutes in all. The other 23 hours and 35 minutes are hers.");
  await expect(page.locator("#bill")).toHaveText("$6,550 a month");
});
test("the night button tells the story and can be undone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./?probe");
  await page.locator("#press").click();
  await expect(page.locator("#steps li.in")).toHaveCount(4);
  await expect(page.locator(".night.on")).toHaveCount(1);
  await page.locator("#press").click();
  await expect(page.locator("#steps li.in")).toHaveCount(0);
});
test("a lunch reaches the diary with her dish and her things", async ({ page }) => {
  await page.goto("./?probe");
  await page.locator('[data-thing="dog"]').click();
  await go(page, "#lunch");
  await page.locator("#form .go").click();
  await expect(page.locator("#e-day")).toContainText("pick a day");
  await page.locator("#days label").nth(2).click();
  await expect(page.locator("#on")).toContainText("then");
  await page.locator("#dish").fill("Lemon chicken");
  await page.locator("#avoid").fill("Shellfish");
  await page.locator("#who").fill("Test Daughter");
  await page.locator("#phone").fill("717 555 0199");
  await page.locator("#form .go").click();
  await expect(page.locator("#sent")).toContainText("nobody will call you");
  await expect(page.locator("#sent h3")).toBeFocused();
  await page.locator("#sent a").click();
  const l = page.locator(".seat", { hasText: "Test Daughter" });
  await expect(l).toContainText("Cook: Lemon chicken");
  await expect(l).toContainText("Must not eat: Shellfish");
  await expect(l).toContainText("dog");
  await l.locator("select").selectOption("called");
  await page.reload();
  await expect(page.locator(".seat", { hasText: "Test Daughter" }).locator("select")).toHaveValue("called");
  await page.locator("#clear").click();
  await expect(page.locator(".seat", { hasText: "Test Daughter" })).toHaveCount(0);
});
test("nothing covers a control", async ({ page }) => {
  await page.goto("./?probe");
  for (const [step, c] of [["#room", "[data-thing]"], ["#lunch", "#days label"]]) {
    await go(page, step);
    await page.waitForTimeout(400);
    expect(await page.evaluate((c) => [...document.querySelectorAll(c)].filter((b) => { const r = b.getBoundingClientRect(); return r.bottom > innerHeight + 1 || !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }).length, c), step).toBe(0);
  }
});
test("it still answers when the browser cannot draw", async ({ page }) => {
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = /** @type {any} */ (function (/** @type {string} */ k, /** @type {any[]} */ ...a) { return k === "webgl2" ? null : /** @type {any} */ (g).call(this, k, ...a); }); });
  await page.goto("./");
  await page.locator('[data-thing="clock"]').click();
  await expect(page.locator("#verdict")).toContainText("The tall clock fits");
});
test("the menu on a phone opens, closes and gives focus back", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("./");
  const b = page.locator(".open-menu");
  await b.click();
  await expect(page.locator("#menu a").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu a").first()).toBeHidden();
  await expect(b).toBeFocused();
});
