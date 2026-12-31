import { $, get, put } from "./dom.js";
/** Larger text, remembered from page to page. */
export function larger() {
  const b = $(".bigger");
  const set = (/** @type {boolean} */ on) => {
    document.documentElement.classList.toggle("large", on);
    b?.setAttribute("aria-pressed", String(on));
  };
  set(get("wrenfield.large") === "1");
  b?.addEventListener("click", () => {
    const on = !document.documentElement.classList.contains("large");
    put("wrenfield.large", on ? "1" : "0");
    set(on);
  });
}
