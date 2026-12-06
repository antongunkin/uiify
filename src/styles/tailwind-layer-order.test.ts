import { resolve } from "node:path";
import { compile } from "@tailwindcss/node";
import { transform } from "lightningcss";
import postcss from "postcss";
import { describe, expect, test } from "vitest";

/** Sublayers of `components` in the order the cascade first meets them. */
function componentLayers(css: string): string[] {
  const order: string[] = [];
  postcss.parse(css).walkAtRules("layer", (rule) => {
    const parents: string[] = [];
    for (let node = rule.parent; node && node.type !== "root"; node = node.parent) {
      const at = node as postcss.AtRule;
      if (at.type === "atrule" && at.name === "layer") parents.unshift(at.params);
    }
    for (const name of rule.params.split(",")) {
      const [root, sub] = [...parents, name.trim()].join(".").split(".");
      if (root === "components" && sub && !order.includes(sub)) order.push(sub);
    }
  });
  return order;
}

describe("Tailwind adapter layer order", () => {
  // Next and Vite minify with lightningcss, which reordered a dotted `@layer components.ui, …`
  // statement: layout geometry then lost to recipes.
  test("survives minification: behavior, recipes, layout, app", async () => {
    const compiler = await compile(
      '@import "tailwindcss" source(none); @import "./tailwind.css"; @import "./generated/uiify.css";',
      { base: resolve(__dirname), onDependency() {} },
    );
    const { code } = transform({
      filename: "adapter.css",
      code: Buffer.from(compiler.build([])),
      minify: true,
      targets: { chrome: 111 << 16, firefox: 128 << 16, safari: (16 << 16) | (4 << 8) },
    });
    expect(componentLayers(code.toString())).toEqual(["ui", "uiify", "layout", "app"]);
  });
});
