import type { ElementType, DOMAttributes, ReactNode, Ref } from "react";
import type { RenderableProps } from "@gunkin/uiify/core/render";
import type { SlotProps } from "../../core/slot-props.js";
import type { LinePointGeometry } from "./line-chart-geometry.js";

type LineChartIndexedSlotProps<TProps extends object> = TProps & {
  readonly byItemIndex?: Readonly<Record<number, TProps>>;
};

type LineChartRepeatedSlotProps<TTag extends ElementType> = LineChartIndexedSlotProps<
  SlotProps<TTag>
>;

type LineChartPointElementProps = Omit<SlotProps<"div">, keyof DOMAttributes<HTMLElement> | "ref"> &
  Omit<DOMAttributes<HTMLElement>, "children" | "dangerouslySetInnerHTML"> & {
    readonly ref?: Ref<HTMLElement> | undefined;
  };

export interface LineChartSlotProps {
  readonly caption?: SlotProps<"figcaption">;
  readonly readout?: SlotProps<"div">;
  readonly readoutTime?: SlotProps<"span">;
  readonly readoutValue?: SlotProps<"span">;
  readonly plot?: SlotProps<"div">;
  readonly scrollViewport?: SlotProps<"div">;
  readonly canvas?: SlotProps<"div">;
  readonly viewport?: SlotProps<"div">;
  readonly points?: SlotProps<"ol">;
  readonly point?: LineChartIndexedSlotProps<LineChartPointElementProps>;
  readonly pointHit?: LineChartRepeatedSlotProps<"button">;
  readonly crosshair?: SlotProps<"div">;
  readonly crosshairMarker?: SlotProps<"span">;
  readonly timeViewport?: SlotProps<"div">;
  readonly timeAxis?: SlotProps<"ol">;
  readonly timeAxisLabel?: LineChartRepeatedSlotProps<"li">;
  readonly crosshairTime?: SlotProps<"li">;
  readonly valueAxis?: SlotProps<"ol">;
  readonly valueAxisLabel?: LineChartRepeatedSlotProps<"li">;
  readonly crosshairValue?: SlotProps<"li">;
  readonly liveScrollport?: SlotProps<"div">;
  readonly liveSpacer?: SlotProps<"div">;
  readonly livePointRow?: LineChartRepeatedSlotProps<"div">;
  readonly dataTable?: SlotProps<"table">;
  readonly dataTableHead?: SlotProps<"thead">;
  readonly dataTableHeaderRow?: SlotProps<"tr">;
  readonly dataTableTimeHeader?: SlotProps<"th">;
  readonly dataTableValueHeader?: SlotProps<"th">;
  readonly dataTableBody?: SlotProps<"tbody">;
  readonly dataTableRow?: LineChartRepeatedSlotProps<"tr">;
  readonly dataTableTimeCell?: LineChartRepeatedSlotProps<"th">;
  readonly dataTableValueCell?: LineChartRepeatedSlotProps<"td">;
  /** One list per series (`series` mode); `byItemIndex` is the series index. */
  readonly series?: LineChartRepeatedSlotProps<"ol">;
  /** Area fill under a point's incoming run (`area`); `byItemIndex` is the point index. */
  readonly pointFill?: LineChartRepeatedSlotProps<"span">;
  /** Per-x hit buttons list (`series` mode with `interactive`); its buttons use `pointHit`. */
  readonly hits?: SlotProps<"ol">;
  readonly areas?: SlotProps<"ol">;
  readonly area?: LineChartRepeatedSlotProps<"li">;
  readonly referenceLines?: SlotProps<"ol">;
  readonly referenceLine?: LineChartRepeatedSlotProps<"li">;
  readonly referenceLineLabel?: LineChartRepeatedSlotProps<"span">;
  readonly legend?: SlotProps<"ul">;
  readonly legendItem?: LineChartRepeatedSlotProps<"li">;
  readonly legendSwatch?: LineChartRepeatedSlotProps<"span">;
  /** Per-series readout entry; `byItemIndex` is the series index. */
  readonly readoutSeries?: LineChartRepeatedSlotProps<"span">;
  /** Per-series column header; `byItemIndex` is the series index. */
  readonly dataTableSeriesHeader?: LineChartRepeatedSlotProps<"th">;
  /** Per-series value cell; `byItemIndex` is the series index. */
  readonly dataTableSeriesCell?: LineChartRepeatedSlotProps<"td">;
}

/** Slots of `variant="compact"`: every part is a phrasing `span`. */
export interface LineChartCompactSlotProps {
  readonly points?: SlotProps<"span">;
  readonly point?: LineChartIndexedSlotProps<LineChartPointElementProps>;
  readonly pointFill?: LineChartRepeatedSlotProps<"span">;
  readonly referenceLines?: SlotProps<"span">;
  readonly referenceLine?: LineChartRepeatedSlotProps<"span">;
}

export interface LineChartData {
  /** A number, or an ISO 8601 date/date-time string (UTC when it has no offset) for `xScale="time"`. */
  readonly time: string | number;
  /** `null` is a gap: no dot and no segment; the table prints `labels.noData`. */
  readonly value: number | null;
}

/** `stepAfter`: a value holds until the next point; `stepBefore`: it holds back to the previous one. */
export type LineChartCurve = "linear" | "stepAfter" | "stepBefore";

/** `point`: equal spacing by order; `time`: spacing proportional to `time`. */
export type LineChartXScale = "point" | "time";

export type LineChartMark = "first" | "last" | "min" | "max";

export type LineChartDashStyle = "solid" | "dashed" | "dotted";

export type LineChartVariant = "default" | "compact";

export interface LineChartSeries {
  /** Stable key; rendered as `data-series`. */
  readonly id: string;
  /** Legend text, table column header and readout entry. */
  readonly label: string;
  readonly data: readonly LineChartData[];
  /** Any CSS color. Defaults to the `--chart-1`…`--chart-5` cycle. */
  readonly color?: string;
  /** Defaults to `solid`, `dashed`, `dotted` by series index when there are several series. */
  readonly dashStyle?: LineChartDashStyle;
}

export interface LineChartReferenceArea {
  readonly from: string | number;
  readonly to: string | number;
  /** Shown in the legend and appended to table row headers inside the area. */
  readonly label?: string;
}

export interface LineChartReferenceLine {
  readonly value: number;
  /** Shown at the line's end and in the legend. */
  readonly label?: string;
}

export interface LineChartLabels {
  /** Accessible name when `aria-label` is not set. */
  readonly chart: string;
  readonly points: string;
  readonly dates: string;
  readonly values: string;
  readonly data: string;
  readonly time: string;
  readonly value: string;
  readonly point: string;
  readonly noData: string;
  readonly legend: string;
  /** Compact accessible name: `{label}`, `{first}`, `{last}`, `{min}`, `{max}`, `{start}`, `{end}`. */
  readonly summary: string;
  /** Compact accessible name when nothing is plotted. */
  readonly empty: string;
}

export interface LineChartAxisLabel {
  readonly label: ReactNode;
  /** Position on the axis as a percentage from 0 to 100. */
  readonly position: number;
}

export interface LineChartPointerPosition {
  readonly index: number;
  /** Pointer offset inside the point hit area, in CSS pixels. */
  readonly offsetY: number;
}

interface LineChartCommonProps {
  readonly "aria-label"?: string | undefined;
  /** Fill between the line and the bottom of the plot. Defaults to `false`. */
  readonly area?: boolean;
  /** Draw a dashed bridge across `null` values instead of a break. Defaults to `false`. */
  readonly connectNulls?: boolean;
  /** Defaults to `"linear"`. */
  readonly curve?: LineChartCurve;
  readonly labels?: Partial<LineChartLabels>;
  /** BCP 47 locale for default axis labels and formats. Defaults to `"en-US"`. */
  readonly locale?: string;
  /** Horizontal lines at values; included in the default value bounds. */
  readonly referenceLines?: readonly LineChartReferenceLine[];
  /** `true`: a dot on every point; `false`: none; a list: only those points, ringed. */
  readonly showMark?: boolean | readonly LineChartMark[];
  /** Formats table, readout and crosshair times. `timeZone` defaults to `"UTC"`. */
  readonly timeFormat?: Intl.DateTimeFormatOptions;
  /** Formats table, readout, crosshair and default value-axis numbers. */
  readonly valueFormat?: Intl.NumberFormatOptions;
  /** Time-scale domain. Defaults to the data extent. */
  readonly xDomain?: readonly [start: string | number, end: string | number];
  /** Defaults to `"point"`. */
  readonly xScale?: LineChartXScale;
  /** Value domain. Defaults to the data extent including reference lines. */
  readonly yDomain?: readonly [min: number, max: number];
}

interface LineChartDefaultProps extends LineChartCommonProps {
  readonly variant?: "default";
  readonly activePointIndex?: number;
  readonly cursorY?: number;
  readonly interactive?: boolean;
  /** Static legend. Defaults to shown with several series or any labelled area or line. */
  readonly legend?: boolean;
  readonly onPointClick?: (index: number) => void;
  readonly onPointPointerLeave?: () => void;
  readonly onPointPointerMove?: (position: LineChartPointerPosition) => void;
  /** Highlighted intervals on the time axis, drawn behind the lines. */
  readonly referenceAreas?: readonly LineChartReferenceArea[];
  readonly selectedPointIndex?: number;
  readonly slotProps?: LineChartSlotProps;
  readonly xAxis?: readonly LineChartAxisLabel[];
  readonly yAxis?: readonly LineChartAxisLabel[];
}

export interface LineChartDataProps extends LineChartDefaultProps {
  readonly data: readonly LineChartData[];
  readonly series?: never;
}

export interface LineChartSeriesProps extends LineChartDefaultProps {
  /** Several series; point indices (`activePointIndex`…) address distinct x positions. */
  readonly series: readonly LineChartSeries[];
  readonly data?: never;
}

/** A word-sized chart (`span[role=img]`) named by `labels.summary`; no axes, legend or table. */
export interface LineChartCompactProps extends LineChartCommonProps {
  readonly variant: "compact";
  readonly data: readonly LineChartData[];
  readonly slotProps?: LineChartCompactSlotProps;
  readonly series?: never;
  readonly activePointIndex?: never;
  readonly cursorY?: never;
  readonly interactive?: never;
  readonly legend?: never;
  readonly onPointClick?: never;
  readonly onPointPointerLeave?: never;
  readonly onPointPointerMove?: never;
  readonly referenceAreas?: never;
  readonly selectedPointIndex?: never;
  readonly xAxis?: never;
  readonly yAxis?: never;
}

export type LineChartOwnProps = LineChartDataProps | LineChartSeriesProps | LineChartCompactProps;

export type LineChartProps<TAs extends ElementType = "figure"> = RenderableProps<
  TAs,
  LineChartOwnProps,
  Record<string, never>,
  HTMLElement
>;

interface LineChartLiveProps {
  /**
   * Live mode: sizes point slots so `visibleCount` fill the viewport and
   * virtualizes the full history with a horizontal VirtualScroll. The chart
   * follows new points while the reader is at the newest one; the value scale,
   * axes, readout, and data table follow the visible points. Zoom is disabled.
   * Only with `data` (not `series` or `variant="compact"`).
   */
  readonly visibleCount?: number;
}

export type LineChartClientOwnProps =
  | (LineChartDataProps & LineChartLiveProps)
  | (LineChartSeriesProps & { readonly visibleCount?: never })
  | (LineChartCompactProps & { readonly visibleCount?: never });

export type LineChartClientProps<TAs extends ElementType = "figure"> = RenderableProps<
  TAs,
  LineChartClientOwnProps,
  Record<string, never>,
  HTMLElement
>;

/** Internal props the client entry passes to `LineChart`; not part of the public API. */
export interface LineChartViewExtraProps {
  /** Replaces the static point list (e.g. with a virtualized layer). */
  readonly pointLayer?: ReactNode;
  /** Announce readout changes; off for streaming data. Defaults to `true`. */
  readonly announceReadout?: boolean;
  /**
   * Point slots across the content. When set, the crosshair sits at slot
   * centers — `(slotOffset + index + 0.5) / slotCount` — instead of spreading
   * `data` edge to edge.
   */
  readonly slotCount?: number;
  /** Slot of `data[0]` when `data` is a slice. Defaults to `0`. */
  readonly slotOffset?: number;
}

export type LineChartViewProps = LineChartOwnProps & LineChartViewExtraProps;

export interface LineChartPointProps {
  readonly as: "div" | "li" | "span";
  readonly point: LineChartData;
  readonly previousPoint: LineChartData | undefined;
  /** Defaults to `"linear"`. */
  readonly curve?: LineChartCurve | undefined;
  /** Precomputed geometry (static lists); live rows derive it from `previousPoint`. */
  readonly geometry?: LinePointGeometry | undefined;
  /** Render a `pointFill` child under a solid incoming run. */
  readonly fill?: boolean | undefined;
  /** Index reported to the pointer and click callbacks, and used for x in the static list. */
  readonly index: number;
  readonly count: number;
  readonly min: number;
  readonly max: number;
  readonly interactive: boolean;
  readonly isActive: boolean;
  readonly isSelected: boolean;
  readonly cursorY?: number | undefined;
  readonly onPointClick?: ((index: number) => void) | undefined;
  readonly onPointPointerLeave?: (() => void) | undefined;
  readonly onPointPointerMove?: ((position: LineChartPointerPosition) => void) | undefined;
  readonly slotProps?: Pick<LineChartSlotProps, "point" | "pointHit" | "pointFill"> | undefined;
  /** Hit button name; defaults to `Point {time}`. */
  readonly hitLabel?: string | undefined;
  /** Space-separated mark kinds (`data-mark`). */
  readonly mark?: string | undefined;
  /** Write `data-trend` (single-series charts). Defaults to `true`. */
  readonly trend?: boolean | undefined;
}
