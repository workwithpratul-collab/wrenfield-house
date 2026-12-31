import { $ } from "./dom.js";
/** The menu on a phone. On a wide screen the links are always there. */
export function menu() {
  const b = $(".open-menu"), n = $("#menu");
  if (!b || !n) return;
  const set = (/** @type {boolean} */ on) => {
    b.setAttribute("aria-expanded", String(on));
    b.textContent = on ? "Close" : "Menu";
    document.body.classList.toggle("menu", on);
  };
  b.addEventListener("click", () => set(b.getAttribute("aria-expanded") !== "true"));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || b.getAttribute("aria-expanded") !== "true") return;
    set(false);
    b.focus();
  });
  n.addEventListener("click", (e) => e.target instanceof HTMLAnchorElement && set(false));
}
