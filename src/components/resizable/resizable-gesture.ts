// Implementation informed by studying: react-resizable-panels, zag-js/Ark UI Splitter, allotment,
// Primer React PageLayout, React Aria table column resizing. All code is independently written — see NOTICE.
import {
  clampDelta,
  fromPx,
  isResizableLength,
  parseLength,
  primaryReach,
  reachableRange,
  toPx,
  type LengthContext,
  type ResizableUnit,
} from "./resizable-layout.js";
import type {
  ResizableGroupContextValue,
  ResizableLayout,
  ResizableLayoutChangeReason,
} from "./types.js";

const SIZE = "--uiify-resizable-size";
const BASE = "--uiify-resizable-base-size";
const MIN = "--uiify-resizable-min-size";
const MAX = "--uiify-resizable-max-size";
const PANEL_CLASS = "uiify-resizable-panel";

export type ResizablePrimary = "before" | "after";

interface Side {
  readonly el: HTMLElement;
  readonly px: number;
  readonly unit: ResizableUnit;
  readonly min: number;
  readonly max: number;
  readonly isFill: boolean;
}

export interface AriaSnapshot {
  readonly primaryPx: number;
  readonly min: number;
  readonly max: number;
  readonly unit: ResizableUnit;
  readonly groupPx: number;
}

interface Measured {
  readonly group: HTMLElement;
  readonly panels: readonly HTMLElement[];
  readonly groupFill: HTMLElement | undefined;
  readonly before: Side;
  readonly after: Side;
  readonly primary: ResizablePrimary;
  readonly lengths: LengthContext;
  readonly scale: number;
  readonly range: { min: number; max: number };
}

export interface Gesture {
  /** Clamps, writes the live sizes of the two neighbors and returns the applied before-delta. */
  apply(beforeDeltaPx: number): number;
  commit(reason: ResizableLayoutChangeReason, event: Event | null): void;
  /** Restores the carriers captured at the start; no callback. */
  cancel(): void;
  /** Double-click: neighbors return to their default size (or to fill). */
  reset(event: Event | null): void;
  readonly range: { min: number; max: number };
  /** Pointer pixels per layout pixel (ancestor zoom or transform). */
  readonly scale: number;
  readonly lengths: LengthContext;
  aria(): AriaSnapshot;
}

export interface CarrierSnapshot {
  readonly entries: readonly { el: HTMLElement; live: string; fill: boolean }[];
  readonly layout: ResizableLayout;
}

function isPanel(el: Element | null): el is HTMLElement {
  return el !== null && el.classList.contains(PANEL_CLASS);
}

function panelsOf(group: HTMLElement): HTMLElement[] {
  return [...group.children].filter(isPanel);
}

function sizeString(el: HTMLElement): string {
  return el.style.getPropertyValue(SIZE) || el.style.getPropertyValue(BASE);
}

/** Layout of the sized panels, read from the inline carriers (a fill panel has no entry). */
export function readLayout(group: HTMLElement): ResizableLayout {
  const layout: Record<string, string> = {};
  for (const el of panelsOf(group)) {
    const size = sizeString(el);
    if (!el.hasAttribute("data-fill") && el.id && isResizableLength(size)) layout[el.id] = size;
  }
  return layout as ResizableLayout;
}

export function snapshotCarriers(group: HTMLElement): CarrierSnapshot {
  return {
    entries: panelsOf(group).map((el) => ({
      el,
      live: el.style.getPropertyValue(SIZE),
      fill: el.hasAttribute("data-fill"),
    })),
    layout: readLayout(group),
  };
}

export function restoreCarriers(snapshot: CarrierSnapshot): void {
  for (const { el, live, fill } of snapshot.entries) {
    if (live) el.style.setProperty(SIZE, live);
    else el.style.removeProperty(SIZE);
    if (fill) el.setAttribute("data-fill", "");
    else el.removeAttribute("data-fill");
  }
}

export function sameLayout(a: ResizableLayout, b: ResizableLayout): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

export function neighbor(handle: HTMLElement, next: boolean): HTMLElement | null {
  let el = next ? handle.nextElementSibling : handle.previousElementSibling;
  while (el && !isPanel(el)) el = next ? el.nextElementSibling : el.previousElementSibling;
  return el as HTMLElement | null;
}

function limit(el: HTMLElement, name: string, lengths: LengthContext, fallback: number): number {
  const value = el.style.getPropertyValue(name);
  return value ? toPx(value, lengths) : fallback;
}

function unitOf(el: HTMLElement): ResizableUnit {
  return parseLength(sizeString(el))?.unit ?? "%";
}

/** The only place with geometry reads: gesture start, mount and observer callbacks. */
function measure(
  handle: HTMLElement,
  orientation: ResizableGroupContextValue["orientation"],
  primary: ResizablePrimary,
): Measured | null {
  const group = handle.parentElement;
  const beforeEl = neighbor(handle, false);
  const afterEl = neighbor(handle, true);
  if (!group || !beforeEl || !afterEl) return null;
  const horizontal = orientation === "horizontal";
  const rect = group.getBoundingClientRect(); // banned-read-ok: gesture start, once
  const layoutSize = horizontal ? group.offsetWidth : group.offsetHeight; // banned-read-ok: ancestor scale
  const scale = layoutSize > 0 ? (horizontal ? rect.width : rect.height) / layoutSize : 1;
  const style = getComputedStyle(group); // banned-read-ok: group padding and root font, once
  const padding = horizontal
    ? parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
    : parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  const inner = horizontal ? group.clientWidth : group.clientHeight; // banned-read-ok: group size once
  const lengths: LengthContext = {
    groupPx: Math.max(0, inner - (Number.isFinite(padding) ? padding : 0)),
    rootFontPx: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, // banned-read-ok: root font once
  };
  const panels = panelsOf(group);
  const fills = panels.filter((el) => el.hasAttribute("data-fill"));
  const groupFill = fills.at(-1) ?? panels.at(-1);
  const side = (el: HTMLElement): Side => {
    const box = el.getBoundingClientRect(); // banned-read-ok: neighbors at gesture start
    const isFill = el === groupFill;
    return {
      el,
      px: (horizontal ? box.width : box.height) / (scale || 1),
      unit: el.hasAttribute("data-fill") ? "%" : unitOf(el),
      min: limit(el, MIN, lengths, 0),
      max: isFill ? Infinity : limit(el, MAX, lengths, Infinity),
      isFill,
    };
  };
  const before = side(beforeEl);
  const after = side(afterEl);
  const range = reachableRange({
    beforePx: before.px,
    afterPx: after.px,
    beforeMin: before.min,
    beforeMax: before.max,
    afterMin: after.min,
    afterMax: after.max,
    beforeIsFill: before.isFill,
    afterIsFill: after.isFill,
  });
  return { group, panels, groupFill, before, after, primary, lengths, scale: scale || 1, range };
}

/** Measures the handle's primary panel for `aria-value*` without changing anything. */
export function measureAria(
  handle: HTMLElement,
  orientation: ResizableGroupContextValue["orientation"],
  primary: ResizablePrimary,
): AriaSnapshot | null {
  const m = measure(handle, orientation, primary);
  return m ? ariaOf(m, 0) : null;
}

function ariaOf(m: Measured, delta: number): AriaSnapshot {
  const side = m.primary === "before" ? m.before : m.after;
  const reach = primaryReach(m.primary, side.px, m.range);
  return {
    primaryPx: side.px + (m.primary === "before" ? delta : -delta),
    min: reach.min,
    max: reach.max,
    unit: side.isFill ? "%" : side.unit,
    groupPx: m.lengths.groupPx,
  };
}

export function beginGesture(
  handle: HTMLElement,
  orientation: ResizableGroupContextValue["orientation"],
  primary: ResizablePrimary,
  controlled: boolean,
  emit: ResizableGroupContextValue["emitLayoutChange"],
  getDefaultSize: ResizableGroupContextValue["getPanelDefaultSize"],
): Gesture | null {
  const m = measure(handle, orientation, primary);
  if (!m) return null;
  const snapshot = snapshotCarriers(m.group);

  // Fill conversion: every fill panel except the group's fill becomes sized at its rendered size.
  const horizontal = orientation === "horizontal";
  const converts = m.panels
    .filter((el) => el.hasAttribute("data-fill") && el !== m.groupFill)
    .map((el) => {
      const box = el.getBoundingClientRect(); // banned-read-ok: fill conversion at gesture start
      return { el, px: (horizontal ? box.width : box.height) / m.scale };
    });
  for (const { el, px } of converts) {
    el.style.setProperty(SIZE, fromPx(px, "%", m.lengths));
    el.removeAttribute("data-fill");
  }

  let applied = 0;
  const write = (side: Side, px: number) => {
    if (side.isFill) return;
    side.el.style.setProperty(SIZE, fromPx(px, side.unit, m.lengths));
  };

  const finish = (reason: ResizableLayoutChangeReason, event: Event | null) => {
    const layout = readLayout(m.group);
    if (controlled) restoreCarriers(snapshot);
    emit(layout, { reason, event });
  };

  return {
    range: m.range,
    scale: m.scale,
    lengths: m.lengths,
    apply(beforeDeltaPx) {
      applied = clampDelta(beforeDeltaPx, m.range);
      write(m.before, m.before.px + applied);
      write(m.after, m.after.px - applied);
      return applied;
    },
    commit(reason, event) {
      if (Math.abs(applied) < 1e-6) {
        restoreCarriers(snapshot);
        return;
      }
      finish(reason, event);
    },
    cancel() {
      restoreCarriers(snapshot);
    },
    reset(event) {
      for (const side of [m.before, m.after]) {
        if (side.isFill) continue;
        const size = getDefaultSize(side.el.id);
        if (size) {
          side.el.style.setProperty(SIZE, size);
        } else {
          side.el.style.removeProperty(SIZE);
          side.el.setAttribute("data-fill", "");
        }
      }
      // Converted panels that are not neighbors keep the state they had before the gesture.
      for (const { el } of converts) {
        if (el === m.before.el || el === m.after.el) continue;
        const entry = snapshot.entries.find((item) => item.el === el);
        if (!entry) continue;
        if (entry.live) el.style.setProperty(SIZE, entry.live);
        else el.style.removeProperty(SIZE);
        if (entry.fill) el.setAttribute("data-fill", "");
      }
      if (sameLayout(snapshot.layout, readLayout(m.group))) {
        restoreCarriers(snapshot);
        return;
      }
      finish("reset", event);
    },
    aria: () => ariaOf(m, applied),
  };
}
