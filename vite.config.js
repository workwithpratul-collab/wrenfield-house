import { defineConfig } from "vite";
import { makePages } from "./tools/pages.mjs";

const files = makePages();
/** Templates turn into pages again as soon as they are saved. */
const pages = {
  name: "pages",
  handleHotUpdate(/** @type {{file:string, server:any}} */ { file, server }) {
    if (!/\/pages\//.test(file)) return;
    makePages();
    server.ws.send({ type: "full-reload" });
  },
};
/** The letters of the headline are asked for early. */
const letters = {
  name: "letters",
  transformIndexHtml: {
    order: /** @type {const} */ ("post"),
    handler(/** @type {string} */ html, /** @type {any} */ ctx) {
      const up = "../".repeat(ctx.path.split("/").length - 2) || "./";
      const names = Object.keys(ctx.bundle ?? {}).filter((n) => /(zilla-700|atkinson-400).*woff2$/.test(n));
      return html.replace("</title>", `</title>${names.map((f) => `\n    <link rel="preload" as="font" type="font/woff2" crossorigin href="${up}${f}">`).join("")}`);
    },
  },
};
// Relative base so the same build works on GitHub Pages and on a domain.
export default defineConfig({ base: "./", plugins: [pages, letters], build: { rolldownOptions: { input: files }, assetsInlineLimit: 2048 } });
