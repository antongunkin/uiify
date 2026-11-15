import { resolve } from "node:path";
import postcss, { type AtRule, type Root } from "postcss";
import { describe, expect, it } from "vitest";
import { bundleCss } from "../../scripts/bundle-css.mjs";

const entries = ["index.css", "tokens.css", "reset.css", "layout.css", "controls.css"];

/** Full layer names (`components.uiify`) in order of first appearance. */
function layerOrder(root: Root) {
  const order: string[] = [];
  root.walkAtRules("layer", (rule) => {
    const parents: string[] = [];
    for (let node = rule.parent; node; node = node.parent as AtRule["parent"]) {
      if (node.type === "atrule" && (node as AtRule).name === "layer") {
        parents.unshift((node as AtRule).params.trim());
      }
    }
    for (const name of rule.params.split(",").map((part) => part.trim())) {
      if (!name) continue;
      const parts = [...parents, name].join(".").split(".");
      for (let index = 1; index <= parts.length; index += 1) {
        const layer = parts.slice(0, index).join(".");
        if (!order.includes(layer)) order.push(layer);
      }
    }
  });
  return order;
}

/** What consumer bundlers such as Vite do when they merge CSS: every `@layer a, b;` moves to the top. */
function hoistLayerStatements(css: string) {
  const root = postcss.parse(css);
  const statements = root.nodes.filter(
    (node): node is AtRule => node.type === "atrule" && node.name === "layer" && !node.nodes,
  );
  for (const statement of statements.reverse()) root.prepend(statement.remove());
  return root;
}

describe("bundled CSS entries", () => {
  it.each(entries)(
    "%s keeps its cascade layer order when a bundler hoists @layer statements",
    (entry) => {
      const css = bundleCss(resolve(import.meta.dirname, entry));
      expect(layerOrder(hoistLayerStatements(css))).toEqual(layerOrder(postcss.parse(css)));
    },
  );

  it("declares the index layer order in one statement before any rule", () => {
    const [first] = postcss.parse(bundleCss(resolve(import.meta.dirname, "index.css"))).nodes;
    expect(first).toMatchObject({ type: "atrule", name: "layer" });
    expect((first as AtRule).params.split(",").slice(0, 8)).toEqual([
      "reset",
      "tokens",
      "base",
      "demo",
      "components",
      "layout",
      "utilities",
      "theme",
    ]);
  });
});
