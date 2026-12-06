import { formatLabel } from "@gunkin/uiify/core/format-label";
import type {
  ResizableLabels,
  ResizableLayout,
  ResizableLength,
  ResizableOrientation,
} from "./types.js";

export type ResizableUnit = "%" | "px" | "rem";

export interface LengthContext {
  readonly rootFontPx: number;
  readonly groupPx: number;
}

const LENGTH = /^(-?\d+(?:\.\d+)?)(%|px|rem)$/;

export function parseLength(value: string): { value: number; unit: ResizableUnit } | null {
  const match = LENGTH.exec(value.trim());
  if (!match) return null;
  return { value: Number(match[1]), unit: match[2] as ResizableUnit };
}

export function isResizableLength(value: unknown): value is ResizableLength {
  if (typeof value !== "string") return false;
  const parsed = parseLength(value);
  return parsed !== null && parsed.value >= 0;
}

export function toPx(length: string, context: LengthContext): number {
  const parsed = parseLength(length);
  if (!parsed) return 0;
  if (parsed.unit === "px") return parsed.value;
  if (parsed.unit === "rem") return parsed.value * context.rootFontPx;
  return (parsed.value * context.groupPx) / 100;
}

function round(value: number, digits: number): number {
  return Number(value.toFixed(digits));
}

export function fromPx(px: number, unit: ResizableUnit, context: LengthContext): ResizableLength {
  const safe = Math.max(0, px);
  if (unit === "px") return `${Math.round(safe)}px`;
  if (unit === "rem") {
    return `${context.rootFontPx > 0 ? round(safe / context.rootFontPx, 3) : 0}rem`;
  }
  return `${context.groupPx > 0 ? round((safe / context.groupPx) * 100, 2) : 0}%`;
}

function validEntry(layout: ResizableLayout | undefined, id: string): ResizableLength | undefined {
  if (!layout || !Object.hasOwn(layout, id)) return undefined;
  const value = layout[id];
  return isResizableLength(value) ? value : undefined;
}

/** `layout[id]` → `defaultLayout[id]` → `defaultSize` → `undefined` (a fill panel). */
export function resolveMountSize(input: {
  readonly id: string;
  readonly layout?: ResizableLayout | undefined;
  readonly defaultLayout?: ResizableLayout | undefined;
  readonly defaultSize?: ResizableLength | undefined;
}): ResizableLength | undefined {
  return (
    validEntry(input.layout, input.id) ??
    validEntry(input.defaultLayout, input.id) ??
    (isResizableLength(input.defaultSize) ? input.defaultSize : undefined)
  );
}

/** The panel a handle reports and moves for: its only sized neighbor, else the one before it. */
export function primaryIndex(beforeIsFill: boolean, afterIsFill: boolean): "before" | "after" {
  return beforeIsFill && !afterIsFill ? "after" : "before";
}

interface DirectionOptions {
  readonly orientation: ResizableOrientation;
  readonly rtl: boolean;
}

/** The change applied to the panel before the handle in DOM order. */
export function beforeDeltaFromPointer(dPhysical: number, options: DirectionOptions): number {
  return options.orientation === "horizontal" && options.rtl ? -dPhysical : dPhysical;
}

export function beforeDeltaFromKey(
  key: string,
  options: DirectionOptions & { readonly stepPx: number; readonly shift: boolean },
): number | null {
  const amount = options.stepPx * (options.shift ? 4 : 1);
  if (options.orientation === "horizontal") {
    if (key !== "ArrowRight" && key !== "ArrowLeft") return null;
    const sign = key === "ArrowRight" ? 1 : -1;
    return sign * (options.rtl ? -1 : 1) * amount;
  }
  if (key === "ArrowDown") return amount;
  if (key === "ArrowUp") return -amount;
  return null;
}

export function clampDelta(delta: number, range: { min: number; max: number }): number {
  return Math.min(Math.max(delta, range.min), range.max);
}

export interface Neighbors {
  readonly beforePx: number;
  readonly afterPx: number;
  readonly beforeMin: number;
  readonly beforeMax: number;
  readonly afterMin: number;
  readonly afterMax: number;
  readonly beforeIsFill: boolean;
  readonly afterIsFill: boolean;
}

/** Reachable range of the before-delta. A fill neighbor only has a minimum. */
export function reachableRange(n: Neighbors): { min: number; max: number } {
  let min = n.beforeMin - n.beforePx;
  let max = n.beforeIsFill ? Infinity : n.beforeMax - n.beforePx;
  min = Math.max(min, n.afterIsFill ? -Infinity : n.afterPx - n.afterMax);
  max = Math.min(max, n.afterPx - n.afterMin);
  if (min > max) return { min: 0, max: 0 };
  return { min, max };
}

/** Reachable size of the primary panel for a before-delta range. */
export function primaryReach(
  primary: "before" | "after",
  primaryPx: number,
  range: { min: number; max: number },
): { min: number; max: number } {
  return primary === "before"
    ? { min: primaryPx + range.min, max: primaryPx + range.max }
    : { min: primaryPx - range.max, max: primaryPx - range.min };
}

/** px for px/rem panels, percent of the group for percent panels and fill primaries. */
export function ariaValues(
  primary: { px: number; min: number; max: number },
  unit: ResizableUnit,
  groupPx: number,
): { now: number; min: number; max: number } {
  const convert = (px: number) => {
    const bounded = Number.isFinite(px) ? px : groupPx;
    return unit === "%" ? Math.round((bounded / (groupPx || 1)) * 100) : Math.round(bounded);
  };
  return { now: convert(primary.px), min: convert(primary.min), max: convert(primary.max) };
}

export function valueText(
  labels: ResizableLabels,
  unit: ResizableUnit,
  value: number,
  locale: string,
): string {
  return formatLabel(unit === "%" ? labels.valuePercent : labels.valuePixels, { value }, locale);
}
