/** @param {string} s @param {ParentNode} [p] @returns {HTMLElement|null} */
export const $ = (s, p = document) => p.querySelector(s);
/** @param {string} s @param {ParentNode} [p] @returns {HTMLElement[]} */
export const $$ = (s, p = document) => [...p.querySelectorAll(s)].map((e) => /** @type {HTMLElement} */ (e));
/** @param {string} tag @param {Record<string, any>} [props] @param {...(Node|string)} kids @returns {any} */
export function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v;
    else if (k in e && !k.startsWith("aria")) /** @type {any} */ (e)[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...kids);
  return e;
}
/** @param {string} k */
export function get(k) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
/** @param {string} k @param {string} v */
export function put(k, v) {
  try {
    localStorage.setItem(k, v);
  } catch {
    // A private window may refuse. The page still works.
  }
}
/** A sheet closes when the space beside it is tapped. */
export function sheets() {
  for (const d of /** @type {HTMLDialogElement[]} */ ($$("dialog"))) d.addEventListener("click", (e) => e.target === d && d.close());
}
