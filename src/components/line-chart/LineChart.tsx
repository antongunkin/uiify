import type {
  CSSProperties,
  ElementType,
  KeyboardEvent,
  PointerEvent,
  ReactElement,
  ReactNode,
  Ref,
} from "react";
import { composeEventHandlers } from "@gunkin/uiify/core/compose-event-handlers";
import { formatLabel } from "@gunkin/uiify/core/format-label";
import { cn, useRenderElement } from "@gunkin/uiify/core/render";
import { mergeRepeatedSlotProps } from "../../core/slot-props.js";
import { assignRef } from "../../hooks/utils/assign-ref.js";
import {
  axisLabelsFor,
  axisStyle,
  crosshairStyle,
  cursorStyle,
  geometryFor,
  marksFor,
  monthLabelsAt,
  monthLabelsFor,
  percent,
  planSegments,
  plannedGeometry,
  pointPosition,
  pointStyle,
  pointsStyle,
  positionCrosshairStyle,
  slotCrosshairStyle,
  timeMonthLabels,
  timePosition,
  timeValue,
  valueBoundsFor,
  valueLabelsFor,
  valuePosition,
} from "./line-chart-geometry.js";
import type { PlotPoint } from "./line-chart-geometry.js";
import type {
  LineChartAxisLabel,
  LineChartCompactSlotProps,
  LineChartCurve,
  LineChartDashStyle,
  LineChartData,
  LineChartLabels,
  LineChartMark,
  LineChartPointProps,
  LineChartPointerPosition,
  LineChartProps,
  LineChartReferenceArea,
  LineChartReferenceLine,
  LineChartSeries,
  LineChartSlotProps,
  LineChartViewExtraProps,
  LineChartXScale,
} from "./types.js";

export const DEFAULT_LINE_CHART_LABELS: LineChartLabels = {
  chart: "Line chart",
  points: "{label} points",
  dates: "{label} dates",
  values: "{label} values",
  data: "{label} data",
  time: "Time",
  value: "Value",
  point: "Point {time}",
  noData: "No data",
  legend: "Legend",
  summary: "{label}: from {first} to {last}, low {min}, high {max}",
  empty: "{label}: no data",
};

const DASH_CYCLE: readonly LineChartDashStyle[] = ["solid", "dashed", "dotted"];

export interface LineChartFormatters {
  readonly time: (time: string | number) => string;
  readonly value: (value: number | null) => string;
}

/** Table, readout and crosshair text. Unset formats print `String(time)` and the raw value. */
export function lineChartFormatters(
  locale: string,
  noData: string,
  valueFormat: Intl.NumberFormatOptions | undefined,
  timeFormat: Intl.DateTimeFormatOptions | undefined,
): LineChartFormatters {
  const numberFormat = valueFormat
    ? new Intl.NumberFormat(locale, { maximumFractionDigits: 2, ...valueFormat })
    : undefined;
  const dateFormat = timeFormat
    ? new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...timeFormat })
    : undefined;
  return {
    time: (time) => {
      if (!dateFormat) return String(time);
      const value = timeValue(time);
      return value === undefined ? String(time) : dateFormat.format(value);
    },
    value: (value) => {
      if (value === null) return noData;
      return numberFormat ? numberFormat.format(value) : String(value);
    },
  };
}

function getIndexedPartProps<T extends object>(
  props: (T & { readonly byItemIndex?: Readonly<Record<number, T>> }) | undefined,
  index: number,
): T {
  const { byItemIndex, ...common } = props ?? {};
  return mergeRepeatedSlotProps(common as T, byItemIndex?.[index]);
}

function styledPart<T extends { className?: string | undefined }>(
  props: T | undefined,
  className: string,
): T {
  return { ...props, className: cn(className, props?.className) } as T;
}

function withGeneratedStyle<T extends { readonly style?: object | undefined }>(
  props: T,
  generatedStyle: object,
): T {
  return { ...props, style: { ...generatedStyle, ...props.style } };
}

function forwardPointRef(ref: Ref<HTMLElement> | undefined) {
  return (element: HTMLElement | null): void | (() => void) => {
    const cleanup = assignRef(ref, element);
    if (typeof cleanup === "function") return cleanup;
    if (ref && typeof ref !== "function" && element !== null) {
      return () => assignRef(ref, null);
    }
  };
}

/** One point and the segment from its predecessor; shared by the static list and virtual rows. */
export function LineChartPoint({
  as: Tag,
  point,
  previousPoint,
  curve,
  geometry: plannedPointGeometry,
  fill = false,
  hitLabel,
  mark,
  trend = true,
  index,
  count,
  min,
  max,
  interactive,
  isActive,
  isSelected,
  cursorY,
  onPointClick,
  onPointPointerLeave,
  onPointPointerMove,
  slotProps,
}: LineChartPointProps): ReactElement {
  const geometry =
    plannedPointGeometry ?? geometryFor(point, previousPoint, index, count, min, max, curve);
  const pointSlotProps = getIndexedPartProps(slotProps?.point, index);
  const { ref: pointRef, className: pointClassName, ...pointProps } = pointSlotProps;
  const pointHitSlotProps = getIndexedPartProps(slotProps?.pointHit, index);
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onPointClick?.(index);
  };
  const fillProps =
    fill && geometry.kind === "solid"
      ? getIndexedPartProps(slotProps?.pointFill, index)
      : undefined;

  return (
    <Tag
      aria-hidden={interactive ? undefined : true}
      data-first={geometry.kind === "none" ? "" : undefined}
      data-crosshair-active={interactive && isActive ? "" : undefined}
      data-point-selected={interactive && isSelected ? "" : undefined}
      data-time={String(point.time)}
      data-trend={trend ? geometry.trend : undefined}
      data-missing={geometry.missing ? "" : undefined}
      data-bridge={geometry.kind === "bridge" ? "" : undefined}
      data-mark={mark}
      {...pointProps}
      className={cn("uiify-line-chart-point", pointClassName)}
      {...(pointRef ? { ref: forwardPointRef(pointRef) } : {})}
      style={{
        ...pointStyle(geometry, isActive ? cursorY : undefined),
        ...pointSlotProps.style,
      }}
    >
      {fillProps ? (
        <span aria-hidden="true" {...styledPart(fillProps, "uiify-line-chart-fill")} />
      ) : null}
      {interactive ? (
        <button
          type="button"
          aria-label={hitLabel ?? `Point ${String(point.time)}`}
          aria-pressed={isSelected}
          {...pointHitSlotProps}
          className={cn("uiify-line-chart-point-hit", pointHitSlotProps.className)}
          onClick={composeEventHandlers(pointHitSlotProps.onClick, () => onPointClick?.(index))}
          onKeyDown={composeEventHandlers(pointHitSlotProps.onKeyDown, handleKeyDown)}
          onPointerLeave={composeEventHandlers(pointHitSlotProps.onPointerLeave, () =>
            onPointPointerLeave?.(),
          )}
          onPointerMove={composeEventHandlers(
            pointHitSlotProps.onPointerMove,
            (event: PointerEvent<HTMLButtonElement>) =>
              onPointPointerMove?.({ index, offsetY: event.nativeEvent.offsetY }),
          )}
        />
      ) : null}
    </Tag>
  );
}
LineChartPoint.displayName = "LineChartPoint";

/** Every prop of every `LineChart` mode, flattened for the implementation. */
interface LineChartAllProps extends LineChartViewExtraProps {
  readonly as?: ElementType;
  readonly render?: never;
  readonly "aria-label"?: string | undefined;
  readonly activePointIndex?: number;
  readonly area?: boolean;
  readonly connectNulls?: boolean;
  readonly cursorY?: number;
  readonly curve?: LineChartCurve;
  readonly data?: readonly LineChartData[];
  readonly interactive?: boolean;
  readonly labels?: Partial<LineChartLabels>;
  readonly legend?: boolean;
  readonly locale?: string;
  readonly onPointClick?: (index: number) => void;
  readonly onPointPointerLeave?: () => void;
  readonly onPointPointerMove?: (position: LineChartPointerPosition) => void;
  readonly referenceAreas?: readonly LineChartReferenceArea[];
  readonly referenceLines?: readonly LineChartReferenceLine[];
  readonly selectedPointIndex?: number;
  readonly series?: readonly LineChartSeries[];
  readonly showMark?: boolean | readonly LineChartMark[];
  readonly slotProps?: LineChartSlotProps & LineChartCompactSlotProps;
  readonly timeFormat?: Intl.DateTimeFormatOptions;
  readonly valueFormat?: Intl.NumberFormatOptions;
  readonly variant?: "default" | "compact";
  readonly xAxis?: readonly LineChartAxisLabel[];
  readonly xDomain?: readonly [string | number, string | number];
  readonly xScale?: LineChartXScale;
  readonly yAxis?: readonly LineChartAxisLabel[];
  readonly yDomain?: readonly [number, number];
  readonly className?: string;
  readonly [key: string]: unknown;
}

interface PlottedPoint {
  readonly point: LineChartData;
  /** Index in the series' `data`. */
  readonly index: number;
  readonly x: number;
}

interface ChartColumn {
  readonly key: string;
  readonly time: string | number;
  /** `undefined` when the time cannot be placed (time scale, non-ISO string). */
  readonly x: number | undefined;
}

interface ChartSeriesModel {
  readonly id: string | undefined;
  readonly label: string | undefined;
  readonly color: string | undefined;
  readonly dash: LineChartDashStyle | undefined;
  readonly data: readonly LineChartData[];
  readonly plotted: readonly PlottedPoint[];
}

interface ChartModel {
  readonly columns: readonly ChartColumn[];
  readonly series: readonly ChartSeriesModel[];
  /** Equal slot width in data mode on the point scale (default geometry). */
  readonly uniformSlot: number | undefined;
}

function columnKey(time: string | number, xScale: LineChartXScale): string {
  if (xScale === "time") {
    const value = timeValue(time);
    if (value !== undefined) return `t:${value}`;
  }
  return `${typeof time}:${String(time)}`;
}

function timeDomain(
  lists: readonly (readonly LineChartData[])[],
  xDomain: readonly [string | number, string | number] | undefined,
): readonly [number, number] {
  const start = xDomain === undefined ? undefined : timeValue(xDomain[0]);
  const end = xDomain === undefined ? undefined : timeValue(xDomain[1]);
  if (start !== undefined && end !== undefined) return [start, end];
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const list of lists) {
    for (const point of list) {
      const value = timeValue(point.time);
      if (value === undefined) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  return min > max ? [0, 1] : [min, max];
}

function buildModel(
  data: readonly LineChartData[] | undefined,
  series: readonly LineChartSeries[] | undefined,
  xScale: LineChartXScale,
  xDomain: readonly [string | number, string | number] | undefined,
): ChartModel {
  const lists = series ? series.map((entry) => entry.data) : [data ?? []];
  const domain = xScale === "time" ? timeDomain(lists, xDomain) : undefined;
  const xOfTime = (time: string | number): number | undefined => {
    if (!domain) return undefined;
    const value = timeValue(time);
    return value === undefined ? undefined : timePosition(value, domain[0], domain[1]);
  };

  if (!series) {
    const points = data ?? [];
    const columns = points.map((point, index) => ({
      key: columnKey(point.time, xScale),
      time: point.time,
      x: domain ? xOfTime(point.time) : pointPosition(index, points.length),
    }));
    const plotted = points.flatMap((point, index) => {
      const x = columns[index]?.x;
      return x === undefined ? [] : [{ point, index, x }];
    });
    return {
      columns,
      series: [
        {
          id: undefined,
          label: undefined,
          color: undefined,
          dash: undefined,
          data: points,
          plotted,
        },
      ],
      uniformSlot: domain ? undefined : points.length > 1 ? 100 / (points.length - 1) : 100,
    };
  }

  const seen = new Map<string, { time: string | number; order: number; value?: number }>();
  for (const list of lists) {
    for (const point of list) {
      const key = columnKey(point.time, xScale);
      if (seen.has(key)) continue;
      const value = domain ? timeValue(point.time) : undefined;
      seen.set(key, {
        time: point.time,
        order: seen.size,
        ...(value === undefined ? {} : { value }),
      });
    }
  }
  const ordered = [...seen.entries()];
  if (domain) {
    ordered.sort(([, a], [, b]) => {
      if (a.value === undefined || b.value === undefined) {
        return a.value === undefined && b.value === undefined
          ? a.order - b.order
          : a.value === undefined
            ? 1
            : -1;
      }
      return a.value - b.value || a.order - b.order;
    });
  }
  const columns: ChartColumn[] = ordered.map(([key, entry], index) => ({
    key,
    time: entry.time,
    x: domain ? xOfTime(entry.time) : pointPosition(index, ordered.length),
  }));
  const xByKey = new Map(columns.map((column) => [column.key, column.x]));
  const many = series.length > 1;
  return {
    columns,
    series: series.map((entry, seriesIndex) => ({
      id: entry.id,
      label: entry.label,
      color: entry.color,
      dash: entry.dashStyle ?? (many ? DASH_CYCLE[seriesIndex % DASH_CYCLE.length] : "solid"),
      data: entry.data,
      plotted: entry.data.flatMap((point, index) => {
        const x = xByKey.get(columnKey(point.time, xScale));
        return x === undefined ? [] : [{ point, index, x }];
      }),
    })),
    uniformSlot: undefined,
  };
}

function compareTimes(a: string | number, b: string | number): number | undefined {
  const left = timeValue(a);
  const right = timeValue(b);
  if (left === undefined || right === undefined) return undefined;
  return left - right;
}

interface AreaSpan {
  readonly area: LineChartReferenceArea;
  readonly start: number;
  readonly end: number;
  /** Columns inside the area. */
  readonly columns: ReadonlySet<number>;
}

function areaSpans(
  areas: readonly LineChartReferenceArea[],
  columns: readonly ChartColumn[],
  xScale: LineChartXScale,
  xDomain: readonly [number, number] | undefined,
): AreaSpan[] {
  return areas.flatMap((area) => {
    const inside = new Set<number>();
    if (xScale === "time" && xDomain) {
      const from = timeValue(area.from);
      const to = timeValue(area.to);
      if (from === undefined || to === undefined) return [];
      const low = Math.min(from, to);
      const high = Math.max(from, to);
      columns.forEach((column, index) => {
        const value = timeValue(column.time);
        if (value !== undefined && value >= low && value <= high) inside.add(index);
      });
      return [
        {
          area,
          start: timePosition(low, xDomain[0], xDomain[1]),
          end: timePosition(high, xDomain[0], xDomain[1]),
          columns: inside,
        },
      ];
    }
    const first = columns.findIndex((column) => {
      const order = compareTimes(column.time, area.from);
      return order === undefined ? String(column.time) === String(area.from) : order >= 0;
    });
    let last = -1;
    columns.forEach((column, index) => {
      const order = compareTimes(column.time, area.to);
      if (order === undefined ? String(column.time) === String(area.to) : order <= 0) last = index;
    });
    if (first < 0 || last < first) return [];
    for (let index = first; index <= last; index += 1) inside.add(index);
    return [
      {
        area,
        start: columns[first]?.x ?? 0,
        end: columns[last]?.x ?? 100,
        columns: inside,
      },
    ];
  });
}

/** Value of a series at a column: exact, else the value a step curve holds there. */
function seriesValueAt(
  model: ChartSeriesModel,
  column: ChartColumn,
  curve: LineChartCurve,
  xScale: LineChartXScale,
): number | null {
  const exact = model.data.find((point) => columnKey(point.time, xScale) === column.key);
  if (exact) return exact.value;
  if (curve === "linear" || column.x === undefined) return null;
  const x = column.x;
  if (curve === "stepAfter") {
    let held: PlottedPoint | undefined;
    for (const entry of model.plotted) if (entry.x <= x) held = entry;
    const next = model.plotted.find((entry) => entry.x > x);
    return held && next ? held.point.value : null;
  }
  const next = model.plotted.find((entry) => entry.x >= x);
  const before = model.plotted.some((entry) => entry.x < x);
  return next && before ? next.point.value : null;
}

interface SeriesStyle extends CSSProperties {
  "--uiify-line-series-color"?: string;
}

function seriesColorStyle(color: string | undefined): SeriesStyle {
  return color === undefined ? {} : { "--uiify-line-series-color": color };
}

interface AreaStyle extends CSSProperties {
  "--uiify-line-area-start": string;
  "--uiify-line-area-end": string;
}

interface HitStyle extends CSSProperties {
  "--uiify-line-hit-start": string;
  "--uiify-line-hit-end": string;
}

interface ReferenceLineStyle extends CSSProperties {
  "--uiify-line-y": string;
}

function markKinds(
  showMark: boolean | readonly LineChartMark[],
): readonly LineChartMark[] | undefined {
  return typeof showMark === "boolean" ? undefined : showMark;
}

function showMarkAttribute(
  showMark: boolean | readonly LineChartMark[],
): "none" | "some" | undefined {
  if (showMark === false) return "none";
  if (showMark === true) return undefined;
  return "some";
}

interface PointListOptions {
  readonly as: "li" | "span";
  readonly area: boolean;
  readonly connectNulls: boolean;
  readonly curve: LineChartCurve;
  readonly interactive: boolean;
  readonly marks: readonly LineChartMark[] | undefined;
  readonly max: number;
  readonly min: number;
  readonly trend: boolean;
  readonly uniformSlot: number | undefined;
  readonly activePointIndex?: number | undefined;
  readonly cursorY?: number | undefined;
  readonly selectedPointIndex?: number | undefined;
  readonly onPointClick?: ((index: number) => void) | undefined;
  readonly onPointPointerLeave?: (() => void) | undefined;
  readonly onPointPointerMove?: ((position: LineChartPointerPosition) => void) | undefined;
  readonly hitLabel?: ((point: LineChartData) => string) | undefined;
  readonly slotProps?: Pick<LineChartSlotProps, "point" | "pointHit" | "pointFill"> | undefined;
}

function renderPointList(model: ChartSeriesModel, options: PointListOptions): ReactNode[] {
  const points: PlotPoint[] = model.plotted.map((entry) => ({
    value: entry.point.value,
    x: entry.x,
  }));
  const plans = planSegments(points, options.curve, options.connectNulls);
  const marks = options.marks ? marksFor(points, options.marks) : undefined;
  return model.plotted.map((entry, position) => {
    const plan = plans[position];
    const geometry = plan
      ? plannedGeometry(points, plan, position, options.min, options.max, options.uniformSlot)
      : undefined;
    return (
      <LineChartPoint
        key={`${entry.point.time}-${entry.index}`}
        as={options.as}
        point={entry.point}
        previousPoint={model.plotted[position - 1]?.point}
        geometry={geometry}
        fill={options.area}
        hitLabel={options.hitLabel?.(entry.point)}
        mark={marks?.get(position)?.join(" ")}
        trend={options.trend}
        index={entry.index}
        count={model.data.length}
        min={options.min}
        max={options.max}
        interactive={options.interactive}
        isActive={options.activePointIndex === entry.index}
        isSelected={options.selectedPointIndex === entry.index}
        cursorY={options.cursorY}
        onPointClick={options.onPointClick}
        onPointPointerLeave={options.onPointPointerLeave}
        onPointPointerMove={options.onPointPointerMove}
        slotProps={options.slotProps}
      />
    );
  });
}

function trendOf(data: readonly LineChartData[]): "down" | "flat" | "up" | undefined {
  const values = data.flatMap((point) => (point.value === null ? [] : [point.value]));
  const first = values[0];
  const last = values.at(-1);
  if (first === undefined || last === undefined) return undefined;
  if (last === first) return "flat";
  return last > first ? "up" : "down";
}

function compactElement(props: LineChartAllProps): RenderOptions {
  const {
    as,
    render,
    data = [],
    area = false,
    connectNulls = false,
    curve = "linear",
    labels: labelOverrides,
    locale = "en-US",
    referenceLines = [],
    showMark = false,
    slotProps,
    timeFormat,
    valueFormat,
    variant,
    xDomain,
    xScale = "point",
    yDomain,
    "aria-label": ariaLabel,
    series: _series,
    ...consumerProps
  } = props;
  const labels = { ...DEFAULT_LINE_CHART_LABELS, ...labelOverrides };
  const model = buildModel(data, undefined, xScale, xDomain);
  const { min, max } = valueBoundsFor(
    [data],
    referenceLines.map((line) => line.value),
    yDomain,
  );
  const plottedValues = (model.series[0]?.plotted ?? []).flatMap((entry) =>
    entry.point.value === null ? [] : [{ time: entry.point.time, value: entry.point.value }],
  );
  const label = ariaLabel ?? labels.chart;
  const summaryFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, ...valueFormat });
  const formatters = lineChartFormatters(locale, labels.noData, valueFormat, timeFormat);
  const first = plottedValues[0];
  const last = plottedValues.at(-1);
  const summary =
    first && last
      ? formatLabel(
          labels.summary,
          {
            label,
            first: summaryFormat.format(first.value),
            last: summaryFormat.format(last.value),
            min: summaryFormat.format(Math.min(...plottedValues.map((entry) => entry.value))),
            max: summaryFormat.format(Math.max(...plottedValues.map((entry) => entry.value))),
            start: formatters.time(first.time),
            end: formatters.time(last.time),
          },
          locale,
        )
      : formatLabel(labels.empty, { label }, locale);
  const seriesModel = model.series[0] as ChartSeriesModel;

  return {
    as,
    defaultTag: "span",
    props: {
      "aria-label": summary,
      role: "img",
      "data-variant": variant,
      "data-curve": curve === "linear" ? undefined : curve,
      "data-x-scale": xScale === "time" ? "time" : undefined,
      "data-show-mark": showMarkAttribute(showMark),
      "data-trend": trendOf(seriesModel.plotted.map((entry) => entry.point)),
      ...consumerProps,
      className: cn("uiify-line-chart", consumerProps.className),
      children: (
        <>
          {referenceLines.length > 0 ? (
            <span
              aria-hidden="true"
              {...styledPart(slotProps?.referenceLines, "uiify-line-chart-reference-lines")}
            >
              {referenceLines.map((line, index) => (
                <span
                  key={`${line.value}-${index}`}
                  {...withGeneratedStyle(
                    styledPart(
                      getIndexedPartProps(slotProps?.referenceLine, index),
                      "uiify-line-chart-reference-line",
                    ),
                    {
                      "--uiify-line-y": percent(valuePosition(line.value, min, max)),
                    } satisfies ReferenceLineStyle,
                  )}
                />
              ))}
            </span>
          ) : null}
          <span
            aria-hidden="true"
            {...styledPart(slotProps?.points, "uiify-line-chart-points")}
            style={{ ...pointsStyle(data.length), ...slotProps?.points?.style }}
          >
            {renderPointList(seriesModel, {
              as: "span",
              area,
              connectNulls,
              curve,
              interactive: false,
              marks: markKinds(showMark),
              max,
              min,
              trend: false,
              uniformSlot: model.uniformSlot,
              slotProps: {
                ...(slotProps?.point ? { point: slotProps.point } : {}),
                ...(slotProps?.pointFill ? { pointFill: slotProps.pointFill } : {}),
              },
            })}
          </span>
        </>
      ),
    },
    render,
    state: {},
  };
}

type RenderOptions = Parameters<typeof useRenderElement<Record<string, never>>>[0];

export function LineChart<TAs extends ElementType = "figure">(
  props: LineChartProps<TAs>,
): ReactElement | null {
  const allProps = props as unknown as LineChartAllProps;
  return useRenderElement(
    allProps.variant === "compact" ? compactElement(allProps) : defaultElement(allProps),
  );
}
LineChart.displayName = "LineChart";

function defaultElement(allProps: LineChartAllProps): RenderOptions {
  const {
    as,
    render,
    data,
    series,
    xAxis,
    yAxis,
    activePointIndex,
    area = false,
    connectNulls = false,
    curve = "linear",
    cursorY,
    interactive = false,
    labels: labelOverrides,
    legend,
    locale = "en-US",
    onPointClick,
    onPointPointerLeave,
    onPointPointerMove,
    referenceAreas = [],
    referenceLines = [],
    selectedPointIndex,
    showMark = true,
    slotProps,
    timeFormat,
    valueFormat,
    variant: _variant,
    xDomain,
    xScale = "point",
    yDomain,
    pointLayer,
    announceReadout = true,
    slotCount,
    slotOffset = 0,
    ...consumerProps
  } = allProps;
  const labels = { ...DEFAULT_LINE_CHART_LABELS, ...labelOverrides };
  const formatters = lineChartFormatters(locale, labels.noData, valueFormat, timeFormat);
  const model = buildModel(data, series, xScale, xDomain);
  const seriesMode = series !== undefined;
  const points = data ?? [];
  const { min, max } = valueBoundsFor(
    model.series.map((entry) => entry.data),
    referenceLines.map((line) => line.value),
    yDomain,
  );
  const label = (consumerProps["aria-label"] as string | undefined) ?? labels.chart;
  const pointScaleData = !seriesMode && xScale === "point";
  const domain =
    xScale === "time"
      ? timeDomain(
          model.series.map((entry) => entry.data),
          xDomain,
        )
      : undefined;
  const columnLabels = monthLabelsAt(
    model.columns.flatMap((column) =>
      column.x === undefined ? [] : [{ time: column.time, x: column.x }],
    ),
    locale,
  );
  const timeLabels = axisLabelsFor(
    xAxis,
    domain
      ? timeMonthLabels(domain[0], domain[1], locale, columnLabels)
      : pointScaleData
        ? monthLabelsFor(points, locale)
        : columnLabels,
  );
  const valueLabels = axisLabelsFor(yAxis, valueLabelsFor(min, max, locale, valueFormat));
  const columnCount = model.columns.length;
  const readoutIndex =
    activePointIndex ??
    selectedPointIndex ??
    (seriesMode
      ? columnCount > 0
        ? columnCount - 1
        : undefined
      : points.length > 0
        ? points.length - 1
        : undefined);
  const readoutPoint = readoutIndex === undefined || seriesMode ? undefined : points[readoutIndex];
  const readoutColumn =
    readoutIndex === undefined || !seriesMode ? undefined : model.columns[readoutIndex];
  const crosshairPoint =
    activePointIndex === undefined || seriesMode ? undefined : points[activePointIndex];
  const crosshairColumn =
    activePointIndex === undefined || !seriesMode ? undefined : model.columns[activePointIndex];
  const crosshairTimeText = crosshairColumn
    ? formatters.time(crosshairColumn.time)
    : crosshairPoint
      ? formatters.time(crosshairPoint.time)
      : undefined;
  const marks = markKinds(showMark);
  const hitLabel = (point: { readonly time: string | number }) =>
    formatLabel(labels.point, { time: formatters.time(point.time) }, locale);
  const spans = areaSpans(referenceAreas, model.columns, xScale, domain);
  const rowAreaLabels = (column: number): string =>
    spans
      .filter((span) => span.area.label !== undefined && span.columns.has(column))
      .map((span) => `, ${span.area.label}`)
      .join("");
  const listOptions = {
    area,
    connectNulls,
    curve,
    marks,
    max,
    min,
    uniformSlot: model.uniformSlot,
  };

  const pointList =
    pointLayer ??
    (seriesMode ? (
      model.series.map((entry, index) => {
        const seriesSlot = getIndexedPartProps(slotProps?.series, index);
        return (
          <ol
            key={entry.id ?? index}
            aria-hidden="true"
            data-series={entry.id}
            data-dash={entry.dash}
            {...styledPart(seriesSlot, "uiify-line-chart-points uiify-line-chart-series")}
            style={{
              ...pointsStyle(columnCount),
              ...seriesColorStyle(entry.color),
              ...seriesSlot.style,
            }}
          >
            {renderPointList(entry, {
              ...listOptions,
              as: "li",
              interactive: false,
              trend: false,
              slotProps,
            })}
          </ol>
        );
      })
    ) : (
      <ol
        aria-label={formatLabel(labels.points, { label }, locale)}
        {...styledPart(slotProps?.points, "uiify-line-chart-points")}
        style={{ ...pointsStyle(points.length), ...slotProps?.points?.style }}
      >
        {renderPointList(model.series[0] as ChartSeriesModel, {
          ...listOptions,
          as: "li",
          interactive,
          trend: true,
          activePointIndex,
          cursorY,
          selectedPointIndex,
          onPointClick,
          onPointPointerLeave,
          onPointPointerMove,
          hitLabel,
          slotProps,
        })}
      </ol>
    ));
  const crosshairFor = (index: number, y: number | undefined) => {
    if (slotCount !== undefined) return slotCrosshairStyle(slotOffset + index, slotCount, y);
    if (seriesMode || xScale === "time") {
      return positionCrosshairStyle(model.columns[index]?.x ?? 0, y);
    }
    return crosshairStyle(index, points.length, y);
  };
  const crosshairActive =
    interactive &&
    activePointIndex !== undefined &&
    (crosshairPoint ?? crosshairColumn) !== undefined;
  const legendItems: ReactNode[] = [];
  const showLegend =
    legend ??
    ((series?.length ?? 0) > 1 ||
      referenceAreas.some((entry) => entry.label !== undefined) ||
      referenceLines.some((entry) => entry.label !== undefined));
  if (showLegend) {
    const legendItem = (
      key: string,
      kind: "series" | "area" | "reference-line",
      text: string,
      extra: Record<string, unknown>,
      style: CSSProperties,
    ) => {
      const index = legendItems.length;
      const itemProps = getIndexedPartProps(slotProps?.legendItem, index);
      legendItems.push(
        <li
          key={key}
          data-kind={kind}
          {...extra}
          {...styledPart(itemProps, "uiify-line-chart-legend-item")}
          style={{ ...style, ...itemProps.style }}
        >
          <span
            aria-hidden="true"
            {...styledPart(
              getIndexedPartProps(slotProps?.legendSwatch, index),
              "uiify-line-chart-legend-swatch",
            )}
          />
          {text}
        </li>,
      );
    };
    model.series.forEach((entry, index) => {
      if (entry.label === undefined) return;
      legendItem(
        `series-${entry.id ?? index}`,
        "series",
        entry.label,
        { "data-series": entry.id, "data-dash": entry.dash },
        seriesColorStyle(entry.color),
      );
    });
    const areaLabels = new Set<string>();
    for (const entry of referenceAreas) {
      if (entry.label === undefined || areaLabels.has(entry.label)) continue;
      areaLabels.add(entry.label);
      legendItem(`area-${entry.label}`, "area", entry.label, {}, {});
    }
    referenceLines.forEach((entry, index) => {
      if (entry.label === undefined) return;
      legendItem(`line-${index}`, "reference-line", entry.label, {}, {});
    });
  }

  return {
    as,
    defaultTag: "figure",
    props: {
      "aria-label": label,

      "data-interactive": interactive ? "" : undefined,
      "data-curve": curve === "linear" ? undefined : curve,
      "data-x-scale": xScale === "time" ? "time" : undefined,
      "data-show-mark": showMarkAttribute(showMark),
      ...consumerProps,
      className: cn("uiify-line-chart", consumerProps.className),
      children: (
        <>
          <figcaption {...styledPart(slotProps?.caption, "uiify-line-chart-caption")}>
            {label}
          </figcaption>
          {interactive && readoutPoint ? (
            <div
              aria-live={announceReadout ? "polite" : "off"}
              {...slotProps?.readout}
              className={cn("uiify-line-chart-readout", slotProps?.readout?.className)}
            >
              <span
                {...slotProps?.readoutTime}
                className={cn("uiify-line-chart-readout-time", slotProps?.readoutTime?.className)}
              >
                {formatters.time(readoutPoint.time)}
              </span>
              <span {...slotProps?.readoutValue}>{formatters.value(readoutPoint.value)}</span>
            </div>
          ) : null}
          {interactive && readoutColumn ? (
            <div
              aria-live={announceReadout ? "polite" : "off"}
              {...slotProps?.readout}
              className={cn("uiify-line-chart-readout", slotProps?.readout?.className)}
            >
              <span
                {...slotProps?.readoutTime}
                className={cn("uiify-line-chart-readout-time", slotProps?.readoutTime?.className)}
              >
                {formatters.time(readoutColumn.time)}
              </span>
              {model.series.map((entry, index) => {
                const entryProps = getIndexedPartProps(slotProps?.readoutSeries, index);
                return (
                  <span
                    key={entry.id ?? index}
                    data-series={entry.id}
                    {...styledPart(entryProps, "uiify-line-chart-readout-series")}
                    style={{ ...seriesColorStyle(entry.color), ...entryProps.style }}
                  >
                    {`${entry.label ?? ""} ${formatters.value(
                      seriesValueAt(entry, readoutColumn, curve, xScale),
                    )}`}
                  </span>
                );
              })}
            </div>
          ) : null}
          <div
            aria-hidden={interactive ? undefined : true}
            {...slotProps?.plot}
            className={cn("uiify-line-chart-plot", slotProps?.plot?.className)}
          >
            <div
              {...slotProps?.scrollViewport}
              className={cn(
                "uiify-line-chart-scroll-viewport",
                slotProps?.scrollViewport?.className,
              )}
            >
              <div
                {...slotProps?.canvas}
                className={cn("uiify-line-chart-canvas", slotProps?.canvas?.className)}
              >
                <div
                  {...slotProps?.viewport}
                  className={cn("uiify-line-chart-viewport", slotProps?.viewport?.className)}
                >
                  {spans.length > 0 ? (
                    <ol
                      aria-hidden="true"
                      {...styledPart(slotProps?.areas, "uiify-line-chart-areas")}
                    >
                      {spans.map((span, index) => (
                        <li
                          key={`${span.area.from}-${span.area.to}-${index}`}
                          {...withGeneratedStyle(
                            styledPart(
                              getIndexedPartProps(slotProps?.area, index),
                              "uiify-line-chart-area",
                            ),
                            {
                              "--uiify-line-area-start": percent(span.start),
                              "--uiify-line-area-end": percent(span.end),
                            } satisfies AreaStyle,
                          )}
                        />
                      ))}
                    </ol>
                  ) : null}
                  {referenceLines.length > 0 ? (
                    <ol
                      aria-hidden="true"
                      {...styledPart(slotProps?.referenceLines, "uiify-line-chart-reference-lines")}
                    >
                      {referenceLines.map((line, index) => (
                        <li
                          key={`${line.value}-${index}`}
                          {...withGeneratedStyle(
                            styledPart(
                              getIndexedPartProps(slotProps?.referenceLine, index),
                              "uiify-line-chart-reference-line",
                            ),
                            {
                              "--uiify-line-y": percent(valuePosition(line.value, min, max)),
                            } satisfies ReferenceLineStyle,
                          )}
                        >
                          {line.label === undefined ? null : (
                            <span
                              {...styledPart(
                                getIndexedPartProps(slotProps?.referenceLineLabel, index),
                                "uiify-line-chart-reference-line-label",
                              )}
                            >
                              {line.label}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  ) : null}
                  {pointList}
                  {seriesMode && interactive ? (
                    <ol
                      aria-label={formatLabel(labels.points, { label }, locale)}
                      {...styledPart(slotProps?.hits, "uiify-line-chart-hits")}
                    >
                      {model.columns.map((column, index) => {
                        if (column.x === undefined) return null;
                        const previous = model.columns[index - 1]?.x;
                        const next = model.columns[index + 1]?.x;
                        const hitProps = getIndexedPartProps(slotProps?.pointHit, index);
                        const hitStyle: HitStyle = {
                          "--uiify-line-hit-start": percent(
                            previous === undefined ? column.x : (previous + column.x) / 2,
                          ),
                          "--uiify-line-hit-end": percent(
                            next === undefined ? column.x : (next + column.x) / 2,
                          ),
                        };
                        return (
                          <li key={column.key}>
                            <button
                              type="button"
                              aria-label={hitLabel(column)}
                              aria-pressed={selectedPointIndex === index}
                              data-crosshair-active={activePointIndex === index ? "" : undefined}
                              data-point-selected={selectedPointIndex === index ? "" : undefined}
                              {...hitProps}
                              className={cn("uiify-line-chart-point-hit", hitProps.className)}
                              style={{ ...hitStyle, ...hitProps.style }}
                              onClick={composeEventHandlers(hitProps.onClick, () =>
                                onPointClick?.(index),
                              )}
                              onKeyDown={composeEventHandlers(
                                hitProps.onKeyDown,
                                (event: KeyboardEvent<HTMLButtonElement>) => {
                                  if (event.key !== "Enter" && event.key !== " ") return;
                                  event.preventDefault();
                                  onPointClick?.(index);
                                },
                              )}
                              onPointerLeave={composeEventHandlers(hitProps.onPointerLeave, () =>
                                onPointPointerLeave?.(),
                              )}
                              onPointerMove={composeEventHandlers(
                                hitProps.onPointerMove,
                                (event: PointerEvent<HTMLButtonElement>) =>
                                  onPointPointerMove?.({
                                    index,
                                    offsetY: event.nativeEvent.offsetY,
                                  }),
                              )}
                            />
                          </li>
                        );
                      })}
                    </ol>
                  ) : null}
                  {crosshairActive && activePointIndex !== undefined ? (
                    <div
                      aria-hidden="true"
                      {...styledPart(slotProps?.crosshair, "uiify-line-chart-crosshair")}
                      style={{
                        ...crosshairFor(activePointIndex, cursorY),
                        ...slotProps?.crosshair?.style,
                      }}
                    >
                      <span
                        {...styledPart(
                          slotProps?.crosshairMarker,
                          "uiify-line-chart-crosshair-marker",
                        )}
                      >
                        +
                      </span>
                    </div>
                  ) : null}
                </div>
                <div {...styledPart(slotProps?.timeViewport, "uiify-line-chart-time-viewport")}>
                  <ol
                    data-axis="time"
                    aria-label={formatLabel(labels.dates, { label }, locale)}
                    {...styledPart(slotProps?.timeAxis, "uiify-line-chart-time-axis")}
                  >
                    {timeLabels.map((axisLabel, index) => (
                      <li
                        key={`${axisLabel.position}-${index}`}
                        {...withGeneratedStyle(
                          styledPart(
                            getIndexedPartProps(slotProps?.timeAxisLabel, index),
                            "uiify-line-chart-time-axis-label",
                          ),
                          axisStyle("x", axisLabel.position),
                        )}
                      >
                        {axisLabel.label}
                      </li>
                    ))}
                    {crosshairActive && activePointIndex !== undefined ? (
                      <li
                        {...styledPart(slotProps?.crosshairTime, "uiify-line-chart-crosshair-time")}
                        style={{
                          ...crosshairFor(activePointIndex, undefined),
                          ...slotProps?.crosshairTime?.style,
                        }}
                      >
                        {crosshairTimeText}
                      </li>
                    ) : null}
                  </ol>
                </div>
              </div>
            </div>
            <ol
              data-axis="value"
              aria-label={formatLabel(labels.values, { label }, locale)}
              {...styledPart(slotProps?.valueAxis, "uiify-line-chart-value-axis")}
            >
              {valueLabels.map((axisLabel, index) => (
                <li
                  key={`${axisLabel.position}-${index}`}
                  {...withGeneratedStyle(
                    styledPart(
                      getIndexedPartProps(slotProps?.valueAxisLabel, index),
                      "uiify-line-chart-value-axis-label",
                    ),
                    axisStyle("y", axisLabel.position),
                  )}
                >
                  {axisLabel.label}
                </li>
              ))}
              {crosshairActive && crosshairPoint ? (
                <li
                  {...styledPart(slotProps?.crosshairValue, "uiify-line-chart-crosshair-value")}
                  style={{ ...cursorStyle(cursorY), ...slotProps?.crosshairValue?.style }}
                >
                  {formatters.value(crosshairPoint.value)}
                </li>
              ) : null}
            </ol>
          </div>
          {legendItems.length > 0 ? (
            <ul
              aria-label={labels.legend}
              {...styledPart(slotProps?.legend, "uiify-line-chart-legend")}
            >
              {legendItems}
            </ul>
          ) : null}
          <table
            aria-label={formatLabel(labels.data, { label }, locale)}
            {...styledPart(slotProps?.dataTable, "uiify-line-chart-data")}
          >
            <thead {...slotProps?.dataTableHead}>
              <tr {...slotProps?.dataTableHeaderRow}>
                <th scope="col" {...slotProps?.dataTableTimeHeader}>
                  {labels.time}
                </th>
                {seriesMode ? (
                  model.series.map((entry, index) => (
                    <th
                      key={entry.id ?? index}
                      scope="col"
                      {...getIndexedPartProps(slotProps?.dataTableSeriesHeader, index)}
                    >
                      {entry.label}
                    </th>
                  ))
                ) : (
                  <th scope="col" {...slotProps?.dataTableValueHeader}>
                    {labels.value}
                  </th>
                )}
              </tr>
            </thead>
            <tbody {...slotProps?.dataTableBody}>
              {seriesMode
                ? model.columns.map((column, index) => (
                    <tr key={column.key} {...getIndexedPartProps(slotProps?.dataTableRow, index)}>
                      <th scope="row" {...getIndexedPartProps(slotProps?.dataTableTimeCell, index)}>
                        {`${formatters.time(column.time)}${rowAreaLabels(index)}`}
                      </th>
                      {model.series.map((entry, seriesIndex) => {
                        const exact = entry.data.find(
                          (point) => columnKey(point.time, xScale) === column.key,
                        );
                        return (
                          <td
                            key={entry.id ?? seriesIndex}
                            {...getIndexedPartProps(slotProps?.dataTableSeriesCell, seriesIndex)}
                          >
                            {formatters.value(exact ? exact.value : null)}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                : points.map((point, index) => (
                    <tr
                      key={`${point.time}-${index}`}
                      {...getIndexedPartProps(slotProps?.dataTableRow, slotOffset + index)}
                    >
                      <th
                        scope="row"
                        {...getIndexedPartProps(slotProps?.dataTableTimeCell, slotOffset + index)}
                      >
                        {`${formatters.time(point.time)}${rowAreaLabels(index)}`}
                      </th>
                      <td
                        {...getIndexedPartProps(slotProps?.dataTableValueCell, slotOffset + index)}
                      >
                        {formatters.value(point.value)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </>
      ),
    },
    render,
    state: {},
  };
}
