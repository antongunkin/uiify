/* Lightning CSS bundling for the package's CSS entries. */
import { bundle } from "lightningcss";

/**
 * Bundles and minifies one CSS entry, opening it with one `@layer` statement that names every
 * layer (sublayers included) in cascade order. Lightning CSS splits a source order statement into
 * fragments placed among the layer blocks; a consumer bundler that hoists `@layer` statements (Vite)
 * would then reorder the layers, so the full order goes first, as in the sources.
 * @param {string} filename
 * @param {import("lightningcss").Targets} [targets]
 * @returns {string}
 */
export function bundleCss(filename, targets) {
  /** @type {string[]} */
  const order = [];
  /** @param {string[]} segments */
  const add = (segments) => {
    for (let index = 1; index <= segments.length; index += 1) {
      const layer = segments.slice(0, index).join(".");
      if (!order.includes(layer)) order.push(layer);
    }
  };
  // Only unconditional, named layers: anonymous layers and layers under @media/@supports cannot be
  // declared in a top-level statement without changing what they mean.
  /** @param {import("lightningcss").Rule[]} rules @param {string[]} parent */
  const walk = (rules, parent) => {
    for (const rule of rules) {
      if (rule.type === "layer-statement") {
        for (const name of rule.value.names) add([...parent, ...name]);
      } else if (rule.type === "layer-block" && rule.value.name) {
        const layer = [...parent, ...rule.value.name];
        add(layer);
        walk(rule.value.rules, layer);
      }
    }
  };
  const { code } = bundle({
    filename,
    targets,
    minify: true,
    drafts: { customMedia: true },
    visitor: { StyleSheet: (sheet) => void walk(sheet.rules, []) },
  });
  const css = code.toString();
  return order.length ? `@layer ${order.join(",")};${css}` : css;
}
