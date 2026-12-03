// API research: Radix UI ScrollArea, Base UI ScrollArea, MUI Tabs (scrollable); independently authored from UIify design notes.
import type { ScrollerBox, ScrollerEdgeState, ScrollerMetrics } from "../types.js";

/** Share of the visible width one control press scrolls. */
const PAGE = 0.8;
/** Sub-pixel layout noise that must not trigger a scroll. */
const SLACK = 0.5;

/** Whether the row sits at its start or end; RTL `scrollLeft` is negative, so use its size. */
export function scrollerEdges({
  scrollLeft,
  scrollWidth,
  clientWidth,
}: ScrollerMetrics): ScrollerEdgeState {
  const position = Math.abs(scrollLeft);
  return { atStart: position < 1, atEnd: position >= scrollWidth - clientWidth - 1 };
}

/** Physical `scrollBy` distance for one press: next moves toward the inline end. */
export function scrollerPage(clientWidth: number, forward: boolean, rtl: boolean): number {
  return clientWidth * PAGE * (forward ? 1 : -1) * (rtl ? -1 : 1);
}

/** Smooth only when the user has not asked for reduced motion. */
export function scrollerBehavior(noMotionPreference: boolean): ScrollBehavior {
  return noMotionPreference ? "smooth" : "instant";
}

/**
 * The part of the viewport no shade or control covers: every obstacle shrinks the zone from the
 * physical side it sits on (decided by its centre against the viewport's centre).
 */
export function scrollerClearZone(viewport: ScrollerBox, obstacles: readonly ScrollerBox[]) {
  let { left, right } = viewport;
  const centre = viewport.left + viewport.right;
  for (const box of obstacles) {
    if (box.right <= box.left) continue;
    if (box.left + box.right < centre) left = Math.max(left, box.right);
    else right = Math.min(right, box.left);
  }
  return { left, right };
}

/**
 * Physical scroll distance that brings `item` fully inside `zone`. An item wider than the zone
 * aligns its inline start instead (and stays there on the next call).
 */
export function scrollerClearance(item: ScrollerBox, zone: ScrollerBox, rtl: boolean): number {
  if (item.right - item.left > zone.right - zone.left)
    return rtl ? item.right - zone.right : item.left - zone.left;
  if (item.left < zone.left - SLACK) return item.left - zone.left;
  if (item.right > zone.right + SLACK) return item.right - zone.right;
  return 0;
}

/** Physical scroll distance that centres `item` in `zone`, or 0 when it is already inside. */
export function scrollerCentring(item: ScrollerBox, zone: ScrollerBox): number {
  if (item.left >= zone.left - SLACK && item.right <= zone.right + SLACK) return 0;
  return (item.left + item.right - zone.left - zone.right) / 2;
}
