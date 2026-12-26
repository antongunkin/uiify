import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

/**
 * Layout parts set `overflow-wrap: anywhere`, which counts every letter as a break when a column's
 * minimum width is measured: an inherited value squeezes a table to one letter per line instead of
 * letting its Scroller scroll.
 */
const read = (path: string) => readFileSync(resolve(import.meta.dirname, path), "utf8");

function wrapOf(css: string, matches: (selector: string) => boolean): string[] {
  const values: string[] = [];
  postcss.parse(css).walkDecls("overflow-wrap", (decl) => {
    const rule = decl.parent as postcss.Rule;
    if (rule.selectors.some(matches)) values.push(decl.value);
  });
  return values;
}

describe("Table words", () => {
  it("stay whole inside a layout part", () => {
    expect(wrapOf(read("generated/uiify.css"), (selector) => selector === ".uiify-table")).toEqual([
      "break-word",
    ]);
  });

  it("stay whole when a cell holds a layout or text part", () => {
    expect(
      wrapOf(read("layout.generated.css"), (selector) => selector.startsWith(":is(td, th) ")),
    ).toEqual(["inherit"]);
  });
});

/** A sticky cell paints its row's background over the columns that scroll under it. */
describe("Table sticky cells", () => {
  const rules: postcss.Rule[] = [];
  postcss.parse(read("uiify/effects.css")).walkRules((rule) => {
    rules.push(rule);
  });
  const valueOf = (part: RegExp, prop: string) => {
    const rule = rules.find(({ selector }) => part.test(selector.replace(/\s+/g, " ")));
    const decl = rule?.nodes.find((node) => node.type === "decl" && node.prop === prop);
    return decl?.type === "decl" ? decl.value : undefined;
  };

  it("are opaque in the header and the footer: their rows pass on the section's background", () => {
    expect(
      valueOf(
        /^\.uiify-table :is\(\.uiify-table-header, \.uiify-table-footer\) > \.uiify-table-row$/,
        "background-color",
      ),
    ).toBe("inherit");
  });

  it("are opaque in a selected row, whose own tint is translucent", () => {
    const selected = /^\.uiify-table-row\[data-selected\] > :is\(.+\)\[data-sticky\]$/;
    expect(valueOf(selected, "background-color")).toBe("var(--card)");
    expect(valueOf(selected, "background-image")).toContain("var(--accent)");
  });
});
