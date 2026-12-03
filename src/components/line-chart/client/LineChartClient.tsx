"use client";

import { useCallback, useMemo, useState } from "react";
import type { CSSProperties, ElementType, ReactElement, Ref } from "react";
import { useChartViewport } from "../../../hooks/use-chart-viewport.js";
import { useMergedRefs } from "../../../hooks/use-merged-refs.js";
import { useResizeObserver } from "../../../hooks/use-resize-observer.js";
import {
  liveTimeAxis,
  useLiveChartWindow,
} from "../../internal/live-chart/use-live-chart-window.js";
import { useScrollbarReserve } from "../../internal/chart-scrollbar/use-scrollbar-reserve.js";
import { VirtualScroll } from "../../virtual-scroll/VirtualScroll.js";
import {
  DEFAULT_LINE_CHART_LABELS,
  LineChart,
  LineChartPoint,
  lineChartFormatters,
} from "../LineChart.js";
import { valueBoundsFor } from "../line-chart-geometry.js";
import { formatLabel } from "@gunkin/uiify/core/format-label";
import type {
  LineChartClientProps,
  LineChartData,
  LineChartDataProps,
  LineChartPointerPosition,
  LineChartProps,
  LineChartSeries,
  LineChartViewProps,
} from "../types.js";

interface CursorState extends LineChartPointerPosition {}

interface InteractiveLineStyle extends CSSProperties {
  "--uiify-line-scale": string;
  "--uiify-line-content-size"?: string;
  "--uiify-line-plot-height"?: string;
  "--uiify-line-run"?: string;
}

interface LivePoint {
  readonly id: string;
  readonly point: LineChartData;
}

/**
 * `.uiify-line-chart-plot`'s fixed price-axis column (4.5rem) plus its grid gap
 * (0.75rem) — see the LineChart recipe effects. `useChartViewport` measures the whole
 * `<figure>`, but points only ever get the width left over after this
 * column, so it must be subtracted before sizing `minItemWidth`.
 */
const Y_AXIS_COLUMN_WIDTH = 72 + 12;

const NO_DATA: readonly LineChartData[] = [];

/** Distinct times across series: the number of per-x hit slots. */
function columnCount(series: readonly LineChartSeries[]): number {
  return new Set(
    series.flatMap((entry) => entry.data.map((point) => `${typeof point.time}:${point.time}`)),
  ).size;
}

export function LineChartClient<TAs extends ElementType = "figure">(
  props: LineChartClientProps<TAs>,
): ReactElement | null {
  // Compact charts have no interaction: the client entry renders them like the server one.
  if ((props as { variant?: string }).variant === "compact") {
    return <LineChart {...(props as LineChartProps<TAs>)} />;
  }
  return <LineChartInteractive {...(props as LineChartClientProps<"figure">)} />;
}
LineChartClient.displayName = "LineChartClient";

function LineChartInteractive(props: LineChartClientProps<"figure">): ReactElement | null {
  const {
    data: dataProp,
    series,
    visibleCount,
    xAxis,
    ref: consumerRef,
    style: consumerStyle,
    onPointClick: consumerOnPointClick,
    onPointPointerLeave: consumerOnPointPointerLeave,
    onPointPointerMove: consumerOnPointPointerMove,
    slotProps,
    ...consumerProps
  } = props as Omit<LineChartDataProps, "series" | "data"> & {
    data?: readonly LineChartData[];
    series?: readonly LineChartSeries[];
    visibleCount?: number;
    ref?: Ref<HTMLElement>;
    style?: CSSProperties;
  };
  const data = dataProp ?? NO_DATA;
  const itemCount = series ? columnCount(series) : data.length;
  const live = series === undefined && visibleCount !== undefined && visibleCount > 0;
  const viewport = useChartViewport(
    live
      ? {
          enabled: false,
          initialScale: 1,
          itemCount: visibleCount,
          measuredWidthOffset: Y_AXIS_COLUMN_WIDTH,
        }
      : { itemCount, measuredWidthOffset: Y_AXIS_COLUMN_WIDTH, minItemWidth: 24 },
  );
  const figureSize = useResizeObserver(viewport.ref);
  const liveWindow = useLiveChartWindow({
    count: data.length,
    visibleCount,
    itemWidth: viewport.itemWidth,
    figureHeight: figureSize?.height,
    scrollVariable: "--uiify-line-scroll-x",
    consumerStyle,
  });
  useScrollbarReserve(
    liveWindow.chartRef,
    "--uiify-line-scrollbar-size",
    consumerStyle,
    ".uiify-line-chart-scroll-viewport",
  );
  // Cursor and selection hold absolute indices so they survive scrolling and appends.
  const [cursor, setCursor] = useState<CursorState | null>(null);
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | undefined>();
  const chartRef = useMergedRefs<HTMLElement>(viewport.ref, consumerRef, liveWindow.chartRef);
  const handlePointClick = useCallback(
    (index: number) => {
      setSelectedPointIndex(index);
      consumerOnPointClick?.(index);
    },
    [consumerOnPointClick],
  );
  const handlePointPointerLeave = useCallback(() => {
    setCursor(null);
    consumerOnPointPointerLeave?.();
  }, [consumerOnPointPointerLeave]);
  const handlePointPointerMove = useCallback(
    (position: LineChartPointerPosition) => {
      setCursor(position);
      consumerOnPointPointerMove?.(position);
    },
    [consumerOnPointPointerMove],
  );
  const liveItems = useMemo<readonly LivePoint[]>(
    () => (live ? data.map((point, index) => ({ id: String(index), point })) : []),
    [data, live],
  );

  const style: InteractiveLineStyle = {
    "--uiify-line-scale": String(viewport.scale),
    ...consumerStyle,
  };

  if (!live) {
    const chartProps = {
      ...consumerProps,
      ...(xAxis ? { xAxis } : {}),
      ...(series ? { series } : { data }),
      activePointIndex: cursor?.index,
      cursorY: cursor?.offsetY,
      interactive: true,
      onPointClick: handlePointClick,
      onPointPointerLeave: handlePointPointerLeave,
      onPointPointerMove: handlePointPointerMove,
      ...(slotProps ? { slotProps } : {}),
      ref: chartRef,
      selectedPointIndex,
      style,
    } as LineChartProps<"figure">;
    return <LineChart {...chartProps} />;
  }

  const { sliceStart, sliceEnd, contentSize, plotHeight } = liveWindow;
  const slice = data.slice(sliceStart, sliceEnd);
  const { min, max } = valueBoundsFor(
    [slice],
    (consumerProps.referenceLines ?? []).map((line) => line.value),
    consumerProps.yDomain,
  );
  const labels = { ...DEFAULT_LINE_CHART_LABELS, ...consumerProps.labels };
  const formatters = lineChartFormatters(
    consumerProps.locale ?? "en-US",
    labels.noData,
    consumerProps.valueFormat,
    consumerProps.timeFormat,
  );
  const toSliceIndex = (index: number | undefined): number | undefined =>
    index !== undefined && index >= sliceStart && index < sliceEnd ? index - sliceStart : undefined;
  const { ref: liveScrollportRef, ...liveScrollportProps } = slotProps?.liveScrollport ?? {};
  const pointLayer = (
    <VirtualScroll
      height={plotHeight}
      items={liveItems}
      orientation="horizontal"
      overscan={2}
      rowHeight={viewport.itemWidth}
      scrollRef={liveWindow.scrollRef}
      onRangeChange={liveWindow.onRangeChange}
      renderRow={({ point }, index) => {
        // Overscan points stay inert, so focus never scrolls hidden points into view.
        const inSlice = index >= sliceStart && index < sliceEnd;
        const isActive = cursor?.index === index;
        return (
          <LineChartPoint
            as="div"
            point={point}
            previousPoint={data[index - 1]}
            curve={consumerProps.curve}
            fill={consumerProps.area}
            hitLabel={formatLabel(
              labels.point,
              { time: formatters.time(point.time) },
              consumerProps.locale,
            )}
            index={index}
            count={data.length}
            min={min}
            max={max}
            interactive={inSlice}
            isActive={isActive}
            isSelected={selectedPointIndex === index}
            cursorY={isActive ? cursor?.offsetY : undefined}
            onPointClick={handlePointClick}
            onPointPointerLeave={handlePointPointerLeave}
            onPointPointerMove={handlePointPointerMove}
            slotProps={slotProps}
          />
        );
      }}
      {...liveScrollportProps}
      {...(liveScrollportRef ? { ref: liveScrollportRef } : {})}
      slotProps={{
        ...(slotProps?.liveSpacer ? { spacer: slotProps.liveSpacer } : {}),
        ...(slotProps?.livePointRow ? { row: slotProps.livePointRow } : {}),
      }}
    />
  );

  const liveStyle: InteractiveLineStyle = {
    ...style,
    "--uiify-line-content-size": `${contentSize}px`,
    "--uiify-line-plot-height": `${plotHeight}px`,
    // One virtual row: the viewport holds `visibleCount` of them.
    "--uiify-line-run": String(100 / visibleCount),
    ...consumerStyle,
  };
  const chartProps = {
    ...consumerProps,
    data: slice,
    xAxis: xAxis ?? liveTimeAxis(data, sliceStart, sliceEnd, visibleCount),
    activePointIndex: toSliceIndex(cursor?.index),
    announceReadout: false,
    pointLayer,
    cursorY: cursor?.offsetY,
    interactive: true,
    ...(slotProps ? { slotProps } : {}),
    ref: chartRef,
    selectedPointIndex: toSliceIndex(selectedPointIndex),
    slotCount: data.length,
    slotOffset: sliceStart,
    style: liveStyle,
  } as LineChartProps<"figure"> & LineChartViewProps;

  return <LineChart {...chartProps} />;
}
LineChartInteractive.displayName = "LineChartInteractive";
