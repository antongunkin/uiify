import type { CSSProperties, ReactNode } from "react";
import type { LineChartAxisLabel, LineChartCurve, LineChartData, LineChartMark } from "./types.js";

export interface PointStyle extends CSSProperties {
  "--uiify-line-prev-x"?: string;
  "--uiify-line-prev-y"?: string;
  "--uiify-line-rise"?: string;
  "--uiify-line-run"?: string;
  "--uiify-line-slot": string;
  "--uiify-line-x": string;
  "--uiify-line-y": string;
  "--uiify-line-cursor-y"?: string;
}

export interface PointsStyle extends CSSProperties {
  "--uiify-line-count": string;
  /** One segment's width in percentage points of the viewport width, unitless. */
  "--uiify-line-run": string;
  "--uiify-line-segment-slot": string;
}

export interface CrosshairStyle extends CSSProperties {
  "--uiify-line-crosshair-x": string;
  "--uiify-line-cursor-y"?: string;
}

export interface CursorStyle extends CSSProperties {
  "--uiify-line-cursor-y"?: string;
}

export interface AxisStyle extends CSSProperties {
  "--uiify-line-axis-x"?: string;
  "--uiify-line-axis-y"?: string;
}

export type LineTrend = "down" | "flat" | "up";

/** `none`: no incoming segment (run start or gap); `solid`: a drawn run; `bridge`: a dashed gap bridge. */
export type LineSegmentKind = "bridge" | "none" | "solid";

export interface LinePointGeometry {
  readonly kind: LineSegmentKind;
  readonly missing: boolean;
  readonly previousX: string | undefined;
  readonly previousY: string | undefined;
  /** `y − previousY` in percentage points of the point box height, unitless. */
  readonly rise: string | undefined;
  /** The point's own segment width when it differs from the list's uniform run, unitless. */
  readonly run: string | undefined;
  readonly slot: string;
  readonly trend: LineTrend;
  readonly x: string;
  readonly y: string;
}

/** A point placed on the x axis (0–100). */
export interface PlotPoint {
  readonly value: number | null;
  readonly x: number;
}

/** How a point's box (from `points[start].x` to its own x) draws the incoming run. */
export interface SegmentPlan {
  readonly kind: LineSegmentKind;
  /** Index of the point where the box starts; the point itself when `kind` is `none`. */
  readonly start: number;
  /** Value at the box start (`previousY`). */
  readonly from: number | null;
  /** Value at the box end (`y`); for a gap's flat run, the held value. */
  readonly to: number | null;
}

export function percent(value: number): string {
  const rounded = Math.round(value * 10000) / 10000;
  return `${rounded}%`;
}

/** Distance from the plot top, in percent, of `value` between `min` and `max`. */
export function valuePosition(value: number, min: number, max: number): number {
  return valueToPercent(value, min, max - min);
}

function valueToPercent(value: number, min: number, range: number): number {
  if (range === 0) return 50;
  return Math.min(100, Math.max(0, ((min + range - value) / range) * 100));
}

export function getValueBounds(
  data: readonly LineChartData[],
  extra: readonly number[] = [],
): { max: number; min: number } {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;

  for (const value of [...data.map((point) => point.value), ...extra]) {
    if (value === null || !Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }

  if (min > max) return { max: 1, min: 0 };
  return { max, min };
}

/** `yDomain`, else the defined values of every list plus reference line values. */
export function valueBoundsFor(
  lists: readonly (readonly LineChartData[])[],
  referenceValues: readonly number[],
  domain: readonly [number, number] | undefined,
): { max: number; min: number } {
  if (domain) return { max: Math.max(domain[0], domain[1]), min: Math.min(domain[0], domain[1]) };
  return getValueBounds(lists.flat(), referenceValues);
}

const ISO_TIME =
  /^\d{4}-\d{2}(?:-\d{2})?(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;

/**
 * Milliseconds (or the number itself) for the time scale; `undefined` when the value is not a
 * finite number or an ISO 8601 date/date-time. Date-times without an offset are read as UTC.
 */
export function timeValue(time: string | number): number | undefined {
  if (typeof time === "number") return Number.isFinite(time) ? time : undefined;
  const match = ISO_TIME.exec(time);
  if (!match) return undefined;
  const iso = time.includes("T") && match[1] === undefined ? `${time}Z` : time;
  const value = Date.parse(iso);
  return Number.isNaN(value) ? undefined : value;
}

/** Position of `time` in a time domain, clamped to 0–100. */
export function timePosition(time: number, start: number, end: number): number {
  if (end === start) return 50;
  return Math.min(100, Math.max(0, ((time - start) / (end - start)) * 100));
}

/** The gap/run rules of a curve for one series' plotted points (in order). */
export function planSegments(
  points: readonly PlotPoint[],
  curve: LineChartCurve = "linear",
  connectNulls = false,
): SegmentPlan[] {
  const lastDefinedBefore: Array<number | undefined> = [];
  let last: number | undefined;
  points.forEach((point, index) => {
    lastDefinedBefore[index] = last;
    if (point.value !== null) last = index;
  });
  const nextDefinedAfter: Array<number | undefined> = [];
  let next: number | undefined;
  for (let index = points.length - 1; index >= 0; index -= 1) {
    nextDefinedAfter[index] = next;
    if (points[index]?.value !== null) next = index;
  }

  return points.map((point, index): SegmentPlan => {
    const none: SegmentPlan = { kind: "none", start: index, from: null, to: point.value };
    const previous = points[index - 1];
    if (previous === undefined) return none;
    const before = lastDefinedBefore[index];
    const after = nextDefinedAfter[index];
    const beforeValue = before === undefined ? null : (points[before]?.value ?? null);
    const afterValue = after === undefined ? null : (points[after]?.value ?? null);

    if (curve === "linear") {
      if (point.value === null) return none;
      if (previous.value !== null) {
        return { kind: "solid", start: index - 1, from: previous.value, to: point.value };
      }
      if (connectNulls && before !== undefined) {
        return { kind: "bridge", start: before, from: beforeValue, to: point.value };
      }
      return none;
    }

    if (curve === "stepAfter") {
      // A value holds until the next point of any kind; a gap's dashed run carries it on.
      if (previous.value !== null) {
        return {
          kind: "solid",
          start: index - 1,
          from: previous.value,
          to: point.value ?? previous.value,
        };
      }
      const continues = point.value !== null || after !== undefined;
      if (connectNulls && before !== undefined && continues) {
        return {
          kind: "bridge",
          start: index - 1,
          from: beforeValue,
          to: point.value ?? beforeValue,
        };
      }
      return none;
    }

    // stepBefore: a value holds back to the previous point of any kind.
    if (point.value !== null) {
      return {
        kind: "solid",
        start: index - 1,
        from: previous.value ?? point.value,
        to: point.value,
      };
    }
    if (connectNulls && before !== undefined && afterValue !== null) {
      return {
        kind: "bridge",
        start: index - 1,
        from: previous.value ?? afterValue,
        to: afterValue,
      };
    }
    return none;
  });
}

function round(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/**
 * CSS geometry of one point box. `uniformSlot` is the list's equal slot width (point scale with
 * `data`): a one-slot segment then writes no own run, so default markup stays unchanged.
 */
export function plannedGeometry(
  points: readonly PlotPoint[],
  plan: SegmentPlan,
  index: number,
  min: number,
  max: number,
  uniformSlot: number | undefined,
): LinePointGeometry {
  const point = points[index] as PlotPoint;
  const range = max - min;
  const missing = point.value === null;
  if (plan.kind === "none" || plan.from === null) {
    const nextX = points[index + 1]?.x;
    const slot = uniformSlot ?? (nextX === undefined ? 0 : Math.max(0, nextX - point.x));
    return {
      kind: "none",
      missing,
      previousX: undefined,
      previousY: undefined,
      rise: undefined,
      run: undefined,
      slot: percent(slot),
      trend: "flat",
      x: percent(point.x),
      y: percent(point.value === null ? 50 : valueToPercent(point.value, min, range)),
    };
  }
  const startX = points[plan.start]?.x ?? point.x;
  const to = plan.to ?? plan.from;
  const y = valueToPercent(to, min, range);
  const previousY = valueToPercent(plan.from, min, range);
  const oneSlot = uniformSlot !== undefined && index - plan.start === 1;
  const width = Math.max(0, point.x - startX);
  return {
    kind: plan.kind,
    missing,
    previousX: percent(startX),
    previousY: percent(previousY),
    rise: String(round(y - previousY)),
    run: oneSlot ? undefined : String(round(width)),
    slot: percent(oneSlot ? uniformSlot : width),
    trend: trendFor(to, plan.from),
    x: percent(point.x),
    y: percent(y),
  };
}

/** Mark kinds per point index: first/last defined point, first occurrence of min/max. */
export function marksFor(
  points: readonly { readonly value: number | null }[],
  kinds: readonly LineChartMark[],
): Map<number, LineChartMark[]> {
  const marks = new Map<number, LineChartMark[]>();
  let first: number | undefined;
  let last: number | undefined;
  let low: number | undefined;
  let high: number | undefined;
  points.forEach((point, index) => {
    if (point.value === null) return;
    first ??= index;
    last = index;
    if (low === undefined || point.value < (points[low]?.value ?? 0)) low = index;
    if (high === undefined || point.value > (points[high]?.value ?? 0)) high = index;
  });
  const at: Record<LineChartMark, number | undefined> = { first, last, min: low, max: high };
  for (const kind of kinds) {
    const index = at[kind];
    if (index === undefined) continue;
    const list = marks.get(index) ?? [];
    if (!list.includes(kind)) list.push(kind);
    marks.set(index, list);
  }
  return marks;
}

export interface AxisLabel {
  readonly label: ReactNode;
  readonly position: number;
}

function monthKey(time: string | number): string {
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return String(time);
  return `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
}

function monthLabel(time: string | number, locale: string): string {
  const date = new Date(time);
  if (Number.isNaN(date.getTime())) return String(time);
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    timeZone: "UTC",
    year: "2-digit",
  }).format(date);
}

export function pointPosition(index: number, count: number): number {
  if (count <= 1) return 50;
  return (index / (count - 1)) * 100;
}

export function monthLabelsFor(data: readonly LineChartData[], locale: string): AxisLabel[] {
  const labels: AxisLabel[] = [];
  const seen = new Set<string>();

  data.forEach((point, index) => {
    const key = monthKey(point.time);
    if (seen.has(key)) return;
    seen.add(key);
    labels.push({
      label: monthLabel(point.time, locale),
      position: pointPosition(index, data.length),
    });
  });

  return labels;
}

/** Month labels at the first point of each month, placed at the given x positions. */
export function monthLabelsAt(
  entries: readonly { readonly time: string | number; readonly x: number }[],
  locale: string,
): AxisLabel[] {
  const labels: AxisLabel[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    const key = monthKey(entry.time);
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push({ label: monthLabel(entry.time, locale), position: entry.x });
  }
  return labels;
}

/**
 * Time-scale month labels: month starts inside the domain, thinned to at most `maxLabels`.
 * Domains spanning fewer than two month starts (e.g. plain numbers) fall back to `fallback`.
 */
export function timeMonthLabels(
  start: number,
  end: number,
  locale: string,
  fallback: readonly AxisLabel[],
  maxLabels = 5,
): readonly AxisLabel[] {
  const low = Math.min(start, end);
  const high = Math.max(start, end);
  const first = new Date(low);
  if (Number.isNaN(first.getTime())) return fallback;
  const months: number[] = [];
  const year = first.getUTCFullYear();
  let month = first.getUTCMonth();
  if (Date.UTC(year, month, 1) < low) month += 1;
  for (let time = Date.UTC(year, month, 1); time <= high && months.length < 1000;) {
    months.push(time);
    month += 1;
    time = Date.UTC(year, month, 1);
  }
  if (months.length < 2) return fallback;
  const step = Math.ceil(months.length / maxLabels);
  return months
    .filter((_, index) => index % step === 0)
    .map((time) => ({ label: monthLabel(time, locale), position: timePosition(time, start, end) }));
}

export function valueLabelsFor(
  min: number,
  max: number,
  locale: string,
  format?: Intl.NumberFormatOptions,
): AxisLabel[] {
  const tickCount = 6;
  const range = max - min;
  const formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, ...format });

  return Array.from({ length: tickCount }, (_, index) => {
    const ratio = index / (tickCount - 1);
    const value = max - range * ratio;
    return {
      label: formatter.format(value),
      position: ratio * 100,
    };
  });
}

function trendFor(value: number, previousValue: number | null | undefined): LineTrend {
  if (previousValue === undefined || previousValue === null || value === previousValue) {
    return "flat";
  }
  return value > previousValue ? "up" : "down";
}

/** Geometry of a point from its predecessor only (equal slots; live rows). */
export function geometryFor(
  point: LineChartData,
  previousPoint: LineChartData | undefined,
  index: number,
  count: number,
  min: number,
  max: number,
  curve: LineChartCurve = "linear",
): LinePointGeometry {
  const points: PlotPoint[] = [
    ...(previousPoint === undefined
      ? []
      : [{ value: previousPoint.value, x: pointPosition(index - 1, count) }]),
    { value: point.value, x: pointPosition(index, count) },
  ];
  const last = points.length - 1;
  const plan = planSegments(points, curve)[last] as SegmentPlan;
  return plannedGeometry(points, plan, last, min, max, count > 1 ? 100 / (count - 1) : 100);
}

export function pointStyle(geometry: LinePointGeometry, cursorY: number | undefined): PointStyle {
  return {
    ...(geometry.previousX === undefined ? {} : { "--uiify-line-prev-x": geometry.previousX }),
    ...(geometry.previousY === undefined ? {} : { "--uiify-line-prev-y": geometry.previousY }),
    ...(geometry.rise === undefined ? {} : { "--uiify-line-rise": geometry.rise }),
    ...(geometry.run === undefined ? {} : { "--uiify-line-run": geometry.run }),
    "--uiify-line-slot": geometry.slot,
    "--uiify-line-x": geometry.x,
    "--uiify-line-y": geometry.y,
    ...(cursorY === undefined ? {} : { "--uiify-line-cursor-y": `${Math.max(0, cursorY)}px` }),
  };
}

export function pointsStyle(count: number): PointsStyle {
  return {
    "--uiify-line-count": String(Math.max(count, 1)),
    "--uiify-line-run": String(Math.round((count > 1 ? 100 / (count - 1) : 100) * 10000) / 10000),
    "--uiify-line-segment-slot": percent(count > 1 ? 100 / (count - 1) : 100),
  };
}

export function crosshairStyle(
  index: number,
  count: number,
  cursorY: number | undefined,
): CrosshairStyle {
  return {
    "--uiify-line-crosshair-x": percent(pointPosition(index, count)),
    ...(cursorY === undefined ? {} : { "--uiify-line-cursor-y": `${Math.max(0, cursorY)}px` }),
  };
}

/** Crosshair at an x position in percent (time scale, series). */
export function positionCrosshairStyle(x: number, cursorY: number | undefined): CrosshairStyle {
  return {
    "--uiify-line-crosshair-x": percent(x),
    ...(cursorY === undefined ? {} : { "--uiify-line-cursor-y": `${Math.max(0, cursorY)}px` }),
  };
}

/** Crosshair at the center of slot `index` of `count` equal slots (live mode). */
export function slotCrosshairStyle(
  index: number,
  count: number,
  cursorY: number | undefined,
): CrosshairStyle {
  return {
    "--uiify-line-crosshair-x": percent(((index + 0.5) / Math.max(count, 1)) * 100),
    ...(cursorY === undefined ? {} : { "--uiify-line-cursor-y": `${Math.max(0, cursorY)}px` }),
  };
}

export function cursorStyle(cursorY: number | undefined): CursorStyle {
  return cursorY === undefined ? {} : { "--uiify-line-cursor-y": `${Math.max(0, cursorY)}px` };
}

export function axisStyle(axis: "x" | "y", position: number): AxisStyle {
  const value = percent(Math.min(100, Math.max(0, position)));
  if (axis === "x") return { "--uiify-line-axis-x": value };
  return { "--uiify-line-axis-y": value };
}

export function axisLabelsFor(
  overrides: readonly LineChartAxisLabel[] | undefined,
  fallback: readonly AxisLabel[],
): readonly AxisLabel[] {
  return overrides ?? fallback;
}
