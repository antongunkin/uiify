/* Bundle and minify the CSS entries for this package's .browserslistrc. */
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { browserslistToTargets } from "lightningcss";
import browserslist from "browserslist";
import { bundleCss } from "./bundle-css.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const targets = browserslistToTargets(browserslist(undefined, { path: root }));

/** @type {Array<{ entry: string, out: string }>} */
const entries = [
  { entry: "src/styles/index.css", out: "dist/styles/index.css" },
  { entry: "src/styles/tokens.css", out: "dist/styles/tokens.css" },
  { entry: "src/styles/reset.css", out: "dist/styles/reset.css" },
  { entry: "src/styles/layout.css", out: "dist/styles/layout.css" },
  { entry: "src/styles/controls.css", out: "dist/styles/controls.css" },
];

await mkdir(resolve(root, "dist/styles"), { recursive: true });

for (const { entry, out } of entries) {
  await writeFile(resolve(root, out), bundleCss(resolve(root, entry), targets));
}

console.log("@gunkin/uiify/styles built (lightningcss → dist/styles/{index,tokens,reset}.css)");
