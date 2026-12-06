import { compile } from "@tailwindcss/node";
import postcss, { type AtRule } from "postcss";
import { describe, expect, it } from "vitest";

/**
 * The consumer setup from the adapter header. Behavior must sit below the recipes and below every
 * utility, so a consumer's `className` and `components.app` rules always win over it.
 */
const consumerEntry = `
@import "tailwindcss";
@import "./tailwind.css";
@import "./generated/uiify.css";
`;

/** Full layer names (`components.ui.behavior`) in order of first appearance. */
function layerOrder(css: string) {
  const order: string[] = [];
  postcss.parse(css).walkAtRules("layer", (rule) => {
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

describe("Tailwind adapter cascade layers", () => {
  it("puts behavior below recipes, consumer overrides and utilities", async () => {
    const compiler = await compile(consumerEntry, { base: import.meta.dirname, onDependency() {} });
    const order = layerOrder(compiler.build([]));
    const topLevel = order.filter((layer) => !layer.includes("."));
    const components = order.filter((layer) => /^components\.[^.]+$/.test(layer));

    expect(topLevel).toEqual(["properties", "theme", "base", "components", "utilities"]);
    expect(components).toEqual([
      "components.ui",
      "components.uiify",
      "components.layout",
      "components.app",
    ]);
    expect(order).toContain("components.ui.behavior");
  });

  it("ships the layout and text geometry, below consumer overrides and utilities", async () => {
    const compiler = await compile(consumerEntry, { base: import.meta.dirname, onDependency() {} });
    const geometry: string[] = [];
    postcss.parse(compiler.build([])).walkRules((rule) => {
      if (
        rule.selector !== '[data-ui-layout="stack"]' &&
        rule.selector !== '[data-ui-text="heading"]'
      )
        return;
      const layers: string[] = [];
      for (let node = rule.parent; node; node = node.parent as AtRule["parent"])
        if (node.type === "atrule" && (node as AtRule).name === "layer")
          layers.unshift((node as AtRule).params);
      geometry.push(`${rule.selector} @ ${layers.join(".")}`);
    });
    expect(geometry).toContain('[data-ui-layout="stack"] @ components.layout');
    expect(geometry).toContain('[data-ui-text="heading"] @ components.layout');
  });

  it("lets a consumer utility change a closed Sidebar panel's display (brief D1)", async () => {
    const compiler = await compile(consumerEntry, { base: import.meta.dirname, onDependency() {} });
    const css = compiler.build(["hidden", "md:grid"]);
    const order = layerOrder(css);
    const found: { selector: string; layer: string; value: string; important: boolean }[] = [];
    postcss.parse(css).walkDecls("display", (decl) => {
      const rule = decl.parent as { selector?: string; parent?: AtRule["parent"] };
      const selector = rule.selector ?? "";
      if (
        !/\.uiify-sidebar(?![-\w])|^\.hidden$|^\.md\\:grid$|:popover-open, \.uiify-sidebar\)/.test(
          selector,
        )
      )
        return;
      const layers: string[] = [];
      for (let node = rule.parent; node; node = node.parent as AtRule["parent"])
        if (node.type === "atrule" && (node as AtRule).name === "layer")
          layers.unshift((node as AtRule).params);
      found.push({
        selector,
        layer: layers.join("."),
        value: decl.value,
        important: decl.important === true,
      });
    });
    // The panel's own display is a normal declaration in the behavior layer…
    expect(found).toContainEqual({
      selector: ".uiify-sidebar",
      layer: "components.ui.behavior",
      value: "flex",
      important: false,
    });
    // …the global closed-popover hide leaves the panel out…
    expect(
      found.some((rule) => rule.selector.includes(":not(:popover-open, .uiify-sidebar)")),
    ).toBe(true);
    // …only state hides on the panel are important…
    for (const rule of found.filter(
      (item) => item.important && /\.uiify-sidebar(?![-\w])/.test(item.selector),
    ))
      expect(rule.value, rule.selector).toBe("none");
    // …and utilities come after components, so `className="hidden md:grid"` wins.
    const utility = found.find((rule) => rule.selector === ".hidden");
    expect(utility).toMatchObject({ layer: "utilities", important: false });
    expect(order.indexOf("utilities")).toBeGreaterThan(order.indexOf("components"));
  });
});
