import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const behaviorSource = readFileSync(resolve(import.meta.dirname, "behavior.css"), "utf8");
const elementManifest = JSON.parse(
  readFileSync(resolve(import.meta.dirname, "../elements/element-manifest.json"), "utf8"),
) as { elements: Record<string, { cssRules: string[] }> };

export function normalizeCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function behaviorLayer(): string {
  const start = behaviorSource.indexOf("@layer ui.behavior {");
  if (start === -1) throw new Error("behavior.css has no behavior layer");
  let depth = 0;
  for (let index = behaviorSource.indexOf("{", start); index < behaviorSource.length; index += 1) {
    if (behaviorSource[index] === "{") depth += 1;
    if (behaviorSource[index] === "}") depth -= 1;
    if (depth === 0) return normalizeCss(behaviorSource.slice(start, index + 1));
  }
  throw new Error("behavior.css has unbalanced braces");
}

describe("behavior.css", () => {
  it("provides sticky Header positioning without optional skins", () => {
    expect(behaviorLayer()).toContain(
      '.uiify-header[data-placement="sticky"] { position: sticky; inset-block-start: 0; }',
    );
  });

  it("conceals only enhanced hidden sticky Headers without removing their flow slot", () => {
    const layer = behaviorLayer().replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
    expect(layer).toContain(
      '.uiify-header[data-placement="sticky"][data-state="hidden"]:not(:focus-within, :has(dialog[open], details[open], :popover-open)) { translate: 0 -100%; }',
    );
    const headerRules = layer.match(/\.uiify-header[^{]*\{[^}]*\}/g) ?? [];
    expect(headerRules.join(" ")).not.toMatch(/display:|visibility:|position: fixed|block-size: 0/);
  });

  it("animates enhanced Header translation only when motion is allowed", () => {
    expect(behaviorLayer()).toContain(
      '@media (prefers-reduced-motion: no-preference) { .uiify-header[data-placement="sticky"][data-state] { transition: translate 200ms ease-out; } }',
    );
  });

  it("keeps a closed Sidebar panel in flow with a display consumers can override", () => {
    expect(behaviorLayer()).toContain(
      "[popover]:not(:popover-open, .uiify-sidebar) { display: none !important; }",
    );
    const css = normalizeCss(behaviorSource);
    expect(css).toMatch(/\.uiify-sidebar \{ display: flex; flex-direction: column;/);
    expect(css).not.toMatch(/\.uiify-sidebar[^{,]*\{[^}]*display: (?:flex|block)[^;]*!important/);
  });

  it("hides closed dialogs even when author CSS sets display", () => {
    expect(behaviorLayer()).toContain("dialog:not([open]) { display: none !important; }");
  });

  it("locks page scroll while a modal dialog is open", () => {
    expect(behaviorLayer()).toContain(
      ":root:has(dialog:modal) { overflow: hidden; scrollbar-gutter: stable; }",
    );
  });

  it("positions natively anchored surfaces without optional skins", () => {
    const layer = behaviorLayer();
    expect(layer).toContain(
      '[data-positioning="native"] { position: fixed; inset: auto; margin: 0; position-try-fallbacks: flip-block, flip-inline; }',
    );
    expect(layer).toContain(
      '[data-positioning="native"][data-anchor] { position-anchor: var(--uiify-anchor, attr(data-anchor type(<custom-ident>))); }',
    );
    for (const [side, margin] of Object.entries({
      top: "margin-block-end",
      right: "margin-left",
      bottom: "margin-block-start",
      left: "margin-right",
    })) {
      expect(layer).toContain(
        `[data-positioning="native"][data-side="${side}"] { position-area: ${side}; ${margin}: var(--uiify-anchor-offset, 0); }`,
      );
    }
    expect(layer).toContain(
      '[data-positioning="native"][data-side="bottom"][data-align="start"] { position-area: block-end span-inline-end; justify-self: start; }',
    );
  });

  it("does not put design tokens in the behavior layer", () => {
    expect(behaviorLayer()).not.toMatch(/var\(--(?:space|size|color|radius)-/);
  });

  it("leaves popover motion to optional skins", () => {
    const layer = behaviorLayer();
    expect(layer).not.toContain("[popover] { transition:");
    expect(layer).not.toContain("@starting-style { [popover]:popover-open");
  });

  it("matches the literal element manifest behavior rules", () => {
    const layer = behaviorLayer();
    for (const element of Object.values(elementManifest.elements)) {
      for (const rule of element.cssRules) {
        expect(layer).toContain(normalizeCss(rule));
      }
    }
  });

  it("keeps aligned popups anchored through logical alignment", () => {
    const layer = behaviorLayer();
    const rules: readonly [string, string, string][] = [
      ["top", "start", "block-start span-inline-end; justify-self: start"],
      ["top", "end", "block-start span-inline-start; justify-self: end"],
      ["bottom", "start", "block-end span-inline-end; justify-self: start"],
      ["bottom", "end", "block-end span-inline-start; justify-self: end"],
    ];
    for (const [side, align, body] of rules) {
      expect(layer).toContain(
        `[data-positioning="native"][data-side="${side}"][data-align="${align}"] { position-area: ${body}; }`,
      );
    }
    expect(layer).not.toMatch(/position-area: (top|bottom) span-(left|right)/);
  });

  it("matches physical side margins to the physical side", () => {
    const layer = behaviorLayer();
    expect(layer).toContain(
      '[data-positioning="native"][data-side="right"] { position-area: right; margin-left: var(--uiify-anchor-offset, 0); }',
    );
    expect(layer).toContain(
      '[data-positioning="native"][data-side="left"] { position-area: left; margin-right: var(--uiify-anchor-offset, 0); }',
    );
  });
});
