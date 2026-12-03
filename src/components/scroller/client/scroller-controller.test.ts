import { describe, expect, it } from "vitest";
import {
  scrollerBehavior,
  scrollerCentring,
  scrollerClearance,
  scrollerClearZone,
  scrollerEdges,
  scrollerPage,
} from "./scroller-controller.js";

describe("scrollerEdges", () => {
  it("reports both ends when nothing overflows", () => {
    expect(scrollerEdges({ scrollLeft: 0, scrollWidth: 300, clientWidth: 300 })).toEqual({
      atStart: true,
      atEnd: true,
    });
  });

  it("tracks start, middle and end in LTR and RTL (negative scrollLeft)", () => {
    for (const sign of [1, -1]) {
      const at = (position: number) =>
        scrollerEdges({ scrollLeft: sign * position, scrollWidth: 1000, clientWidth: 400 });
      expect(at(0)).toEqual({ atStart: true, atEnd: false });
      expect(at(300)).toEqual({ atStart: false, atEnd: false });
      expect(at(599.5)).toEqual({ atStart: false, atEnd: true });
    }
  });
});

describe("scrollerPage", () => {
  it("moves 80% of the visible width toward the inline end, mirrored in RTL", () => {
    expect(scrollerPage(500, true, false)).toBe(400);
    expect(scrollerPage(500, false, false)).toBe(-400);
    expect(scrollerPage(500, true, true)).toBe(-400);
    expect(scrollerPage(500, false, true)).toBe(400);
  });
});

describe("scrollerBehavior", () => {
  it("scrolls smoothly only without a reduced-motion preference", () => {
    expect(scrollerBehavior(true)).toBe("smooth");
    expect(scrollerBehavior(false)).toBe("instant");
  });
});

describe("scrollerClearZone", () => {
  const viewport = { left: 0, right: 400 };

  it("shrinks the zone from the side each obstacle sits on", () => {
    expect(
      scrollerClearZone(viewport, [
        { left: 0, right: 24 },
        { left: 376, right: 400 },
        { left: 364, right: 396 },
      ]),
    ).toEqual({ left: 24, right: 364 });
  });

  it("ignores empty obstacles (hidden controls, headless edges)", () => {
    expect(scrollerClearZone(viewport, [{ left: 400, right: 400 }])).toEqual(viewport);
  });
});

describe("scrollerClearance", () => {
  const zone = { left: 24, right: 376 };

  it("does not scroll an item already clear of the edges", () => {
    expect(scrollerClearance({ left: 30, right: 100 }, zone, false)).toBe(0);
    expect(scrollerClearance({ left: 23.8, right: 100 }, zone, false)).toBe(0);
  });

  it("scrolls by the physical overlap at either end", () => {
    expect(scrollerClearance({ left: 340, right: 420 }, zone, false)).toBe(44);
    expect(scrollerClearance({ left: -10, right: 60 }, zone, true)).toBe(-34);
  });

  it("aligns the inline start of an item wider than the zone, then stays put", () => {
    expect(scrollerClearance({ left: 100, right: 600 }, zone, false)).toBe(76);
    expect(scrollerClearance({ left: 24, right: 524 }, zone, false)).toBe(0);
    expect(scrollerClearance({ left: -200, right: 300 }, zone, true)).toBe(-76);
    expect(scrollerClearance({ left: -124, right: 376 }, zone, true)).toBe(0);
  });
});

describe("scrollerCentring", () => {
  const zone = { left: 0, right: 400 };

  it("leaves a fully visible item alone", () => {
    expect(scrollerCentring({ left: 10, right: 90 }, zone)).toBe(0);
  });

  it("centres a partly or fully hidden item", () => {
    expect(scrollerCentring({ left: 380, right: 460 }, zone)).toBe(220);
    expect(scrollerCentring({ left: -500, right: -420 }, zone)).toBe(-660);
  });
});
