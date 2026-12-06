import { describe, expect, it } from "vitest";
import { DEFAULT_RESIZABLE_LABELS } from "./resizable-labels.js";
import {
  ariaValues,
  beforeDeltaFromKey,
  beforeDeltaFromPointer,
  clampDelta,
  fromPx,
  isResizableLength,
  parseLength,
  primaryIndex,
  primaryReach,
  reachableRange,
  resolveMountSize,
  toPx,
  valueText,
} from "./resizable-layout.js";

const ctx = { rootFontPx: 16, groupPx: 1000 };

describe("parseLength / isResizableLength", () => {
  it("accepts only %, px and rem", () => {
    expect(parseLength("16rem")).toEqual({ value: 16, unit: "rem" });
    expect(parseLength(" 12.5% ")).toEqual({ value: 12.5, unit: "%" });
    for (const bad of ["50", "2em", "10vh", "", "px", "calc(1px)", "1 px"]) {
      expect(parseLength(bad)).toBeNull();
    }
  });
  it("rejects negative values and non-strings", () => {
    expect(isResizableLength("-1px")).toBe(false);
    expect(isResizableLength(50)).toBe(false);
    expect(isResizableLength("0px")).toBe(true);
  });
});

describe("toPx / fromPx", () => {
  it("converts units (A-02, A-12)", () => {
    expect(toPx("10rem", ctx)).toBe(160);
    expect(toPx("16rem", { ...ctx, rootFontPx: 20 })).toBe(320);
    expect(toPx("30%", ctx)).toBe(300);
    expect(toPx("90px", ctx)).toBe(90);
  });
  it("round-trips and strips trailing zeros", () => {
    expect(fromPx(360, "rem", { ...ctx, rootFontPx: 20 })).toBe("18rem");
    expect(fromPx(300.4, "px", ctx)).toBe("300px");
    expect(fromPx(333.333, "%", ctx)).toBe("33.33%");
    expect(fromPx(-5, "px", ctx)).toBe("0px");
    expect(fromPx(10, "%", { rootFontPx: 16, groupPx: 0 })).toBe("0%");
  });
});

describe("resolveMountSize (A-05)", () => {
  it("prefers layout, then defaultLayout, then defaultSize", () => {
    const input = {
      id: "a",
      layout: { a: "10px" } as const,
      defaultLayout: { a: "20px" } as const,
    };
    expect(resolveMountSize({ ...input, defaultSize: "30px" })).toBe("10px");
    expect(resolveMountSize({ id: "a", defaultLayout: { a: "20px" }, defaultSize: "30px" })).toBe(
      "20px",
    );
    expect(resolveMountSize({ id: "a", defaultSize: "30px" })).toBe("30px");
    expect(resolveMountSize({ id: "a" })).toBeUndefined();
  });
  it("skips invalid entries and prototype keys", () => {
    const bad = { a: "50" } as never;
    expect(resolveMountSize({ id: "a", layout: bad, defaultSize: "30px" })).toBe("30px");
    expect(resolveMountSize({ id: "constructor", layout: {} })).toBeUndefined();
  });
});

describe("primaryIndex", () => {
  it("picks the only sized neighbor, else the before one", () => {
    expect(primaryIndex(true, false)).toBe("after");
    expect(primaryIndex(false, true)).toBe("before");
    expect(primaryIndex(false, false)).toBe("before");
    expect(primaryIndex(true, true)).toBe("before");
  });
});

describe("deltas (A-31, A-33, A-40)", () => {
  const h = { orientation: "horizontal", rtl: false } as const;
  const rtl = { orientation: "horizontal", rtl: true } as const;
  const v = { orientation: "vertical", rtl: false } as const;
  const key = { stepPx: 16, shift: false };
  it("maps pointer movement and mirrors it in RTL", () => {
    expect(beforeDeltaFromPointer(10, h)).toBe(10);
    expect(beforeDeltaFromPointer(10, rtl)).toBe(-10);
    expect(beforeDeltaFromPointer(10, { orientation: "vertical", rtl: true })).toBe(10);
  });
  it("maps spatial arrows, Shift and cross-axis keys", () => {
    expect(beforeDeltaFromKey("ArrowRight", { ...h, ...key })).toBe(16);
    expect(beforeDeltaFromKey("ArrowLeft", { ...h, ...key })).toBe(-16);
    expect(beforeDeltaFromKey("ArrowLeft", { ...rtl, ...key })).toBe(16);
    expect(beforeDeltaFromKey("ArrowRight", { ...rtl, ...key })).toBe(-16);
    expect(beforeDeltaFromKey("ArrowRight", { ...h, stepPx: 16, shift: true })).toBe(64);
    expect(beforeDeltaFromKey("ArrowDown", { ...v, ...key })).toBe(16);
    expect(beforeDeltaFromKey("ArrowUp", { ...v, ...key })).toBe(-16);
    expect(beforeDeltaFromKey("ArrowUp", { ...h, ...key })).toBeNull();
    expect(beforeDeltaFromKey("ArrowRight", { ...v, ...key })).toBeNull();
    expect(beforeDeltaFromKey("a", { ...h, ...key })).toBeNull();
  });
});

describe("reachableRange and clampDelta", () => {
  const base = {
    beforePx: 256,
    afterPx: 734,
    beforeMin: 192,
    beforeMax: 400,
    afterMin: 320,
    afterMax: Infinity,
    beforeIsFill: false,
    afterIsFill: true,
  };
  it("sized before, fill after", () => {
    const range = reachableRange(base);
    expect(range).toEqual({ min: -64, max: 144 });
    expect(clampDelta(500, range)).toBe(144);
    expect(clampDelta(-500, range)).toBe(-64);
  });
  it("two sized neighbors", () => {
    const range = reachableRange({
      ...base,
      afterIsFill: false,
      afterPx: 500,
      afterMin: 100,
      afterMax: 600,
    });
    expect(range).toEqual({ min: -64, max: 144 });
  });
  it("fill before, sized after", () => {
    const range = reachableRange({
      ...base,
      beforeIsFill: true,
      afterIsFill: false,
      beforePx: 700,
      beforeMin: 320,
      beforeMax: Infinity,
      afterPx: 300,
      afterMin: 200,
      afterMax: 500,
    });
    expect(range).toEqual({ min: -200, max: 100 });
  });
  it("is zero when both neighbors sit at their minimums (A-62)", () => {
    expect(
      reachableRange({ ...base, beforePx: 224, beforeMin: 224, afterPx: 320, afterMin: 320 }),
    ).toEqual({ min: 0, max: 0 });
  });
  it("collapses an impossible range to no movement", () => {
    expect(
      reachableRange({ ...base, beforePx: 100, beforeMin: 200, afterPx: 100, afterMin: 200 }),
    ).toEqual({ min: 0, max: 0 });
  });
});

describe("primaryReach / ariaValues / valueText (A-42, A-43)", () => {
  it("reports reachable primary sizes", () => {
    const range = { min: -64, max: 144 };
    expect(primaryReach("before", 256, range)).toEqual({ min: 192, max: 400 });
    expect(primaryReach("after", 288, range)).toEqual({ min: 144, max: 352 });
  });
  it("uses px for px/rem and percent for % panels", () => {
    const primary = { px: 256, min: 192.4, max: Infinity };
    expect(ariaValues(primary, "rem", 1000)).toEqual({ now: 256, min: 192, max: 1000 });
    expect(ariaValues({ px: 250, min: 100, max: 500 }, "%", 1000)).toEqual({
      now: 25,
      min: 10,
      max: 50,
    });
  });
  it("formats text with the locale", () => {
    expect(valueText(DEFAULT_RESIZABLE_LABELS, "px", 256, "en-US")).toBe("256 pixels");
    expect(valueText(DEFAULT_RESIZABLE_LABELS, "%", 25, "en-US")).toBe("25 percent");
    expect(valueText(DEFAULT_RESIZABLE_LABELS, "px", 1024, "de-DE")).toBe("1.024 pixels");
  });
});
