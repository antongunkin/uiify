import postcss from "postcss";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { compileStyle } from "./build/compile.js";
import { validateRecipeSyntax } from "./build/validate.js";
import { defineStyle } from "./define.js";
import { code } from "./uiify/code.js";

describe("Code CSS", () => {
  it("uses standard utilities only", () => {
    expect(validateRecipeSyntax(code)).toEqual([]);
  });

  it("wraps long names, clones the chip per line and inherits size and colour", async () => {
    const compiled = await compileStyle(defineStyle("probe", [code]), {
      tailwindEntry: resolve(import.meta.dirname, "build/entry.css"),
      effectsCss: "",
    });
    const css = compiled.perRecipe.get("code")!;
    expect(css).toContain(".uiify-code");
    expect(css).toMatch(/overflow-wrap:\s*anywhere/);
    expect(css).toMatch(/(?<!-)box-decoration-break:\s*clone/);
    expect(css).toMatch(/-webkit-box-decoration-break:\s*clone/);
    expect(css).toMatch(/line-height:\s*1(?![.\d])/);
    expect(css).toMatch(/color-mix\([^)]*currentcolor/i);
    const props: string[] = [];
    postcss.parse(css).walkRules(/\.uiify-code/, (rule) => {
      rule.walkDecls((decl) => {
        props.push(decl.prop);
      });
    });
    expect(props).not.toContain("font-size");
    expect(props).not.toContain("font-weight");
    expect(props).not.toContain("color");
  });
});
