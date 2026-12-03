import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, type CSSProperties } from "react";
import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { LineChart } from "./LineChart.js";
import { LineChartClient } from "./client/LineChartClient.js";

const data = [
  { time: "2026-09-01", value: 10 },
  { time: "2026-10-01", value: 20 },
];
function outline(html: string): string[] {
  const host = document.createElement("div");
  host.innerHTML = html;
  return [...host.querySelectorAll("*")].map((element) =>
    `${element.localName} ${[...element.attributes]
      .map((attribute) => `${attribute.name}="${attribute.value}"`)
      .sort()
      .join(" ")}`.trim(),
  );
}
it("preserves default line chart DOM", () => {
  expect({
    base: outline(renderToStaticMarkup(<LineChart data={data} />)),
    interactive: outline(
      renderToStaticMarkup(<LineChart data={data} interactive activePointIndex={0} />),
    ),
    client: outline(renderToStaticMarkup(<LineChartClient data={data} />)),
    live: outline(renderToStaticMarkup(<LineChartClient data={data} visibleCount={1} />)),
  }).toMatchSnapshot();
});

it("forwards native chart defaults, explicit undefined and indexed geometry overrides", () => {
  render(
    <LineChart
      data={data}
      interactive
      activePointIndex={0}
      aria-label={undefined}
      data-uiify-line-chart="custom"
      data-testid="chart"
      slotProps={{
        plot: { "data-part": "custom-plot", "aria-hidden": false, "data-testid": "plot" },
        points: {
          "aria-label": undefined,
          style: { "--uiify-line-count": "7" } as CSSProperties,
          "data-testid": "points",
        },
        readout: { "aria-live": "assertive", "data-testid": "readout" },
        point: {
          "data-part": "custom-point",
          byItemIndex: {
            0: {
              "data-time": "custom",
              "data-trend": "custom",
              "aria-hidden": true,
              style: { "--uiify-line-x": "7%" } as CSSProperties,
              "data-testid": "point",
            },
          },
        },
        pointHit: {
          byItemIndex: {
            0: {
              type: "submit",
              "aria-label": undefined,
              "aria-pressed": undefined,
              "data-part": "custom-hit",
              "data-testid": "hit",
            },
          },
        },
        crosshair: {
          "aria-hidden": false,
          style: { "--uiify-line-crosshair-x": "7%" } as CSSProperties,
          "data-testid": "crosshair",
        },
        timeAxis: { "data-axis": "custom-time", "aria-label": undefined, "data-testid": "time" },
        valueAxis: { "data-axis": "custom-value", "data-testid": "value" },
        timeAxisLabel: {
          byItemIndex: {
            0: { style: { "--uiify-line-axis-x": "7%" } as CSSProperties, "data-testid": "tick" },
          },
        },
        crosshairTime: {
          style: { "--uiify-line-crosshair-x": "7%" } as CSSProperties,
          "data-testid": "crosshair-time",
        },
        crosshairValue: {
          style: { "--uiify-line-cursor-y": "7px" } as CSSProperties,
          "data-testid": "crosshair-value",
        },
        dataTable: { "aria-label": undefined, "data-part": "custom-table", "data-testid": "table" },
        dataTableTimeHeader: { scope: "row", "data-testid": "header" },
        dataTableTimeCell: { byItemIndex: { 0: { scope: undefined, "data-testid": "cell" } } },
      }}
    />,
  );
  expect(screen.getByTestId("chart").hasAttribute("aria-label")).toBe(false);
  expect(screen.getByTestId("chart").getAttribute("data-uiify-line-chart")).toBe("custom");
  expect(screen.getByTestId("plot").getAttribute("data-part")).toBe("custom-plot");
  expect(screen.getByTestId("plot").getAttribute("aria-hidden")).toBe("false");
  expect(screen.getByTestId("points").hasAttribute("aria-label")).toBe(false);
  expect(screen.getByTestId("points").style.getPropertyValue("--uiify-line-count")).toBe("7");
  expect(screen.getByTestId("readout").getAttribute("aria-live")).toBe("assertive");
  expect(screen.getByTestId("point").getAttribute("data-time")).toBe("custom");
  expect(screen.getByTestId("point").getAttribute("data-trend")).toBe("custom");
  expect(screen.getByTestId("point").style.getPropertyValue("--uiify-line-x")).toBe("7%");
  expect(screen.getByTestId("hit").getAttribute("type")).toBe("submit");
  expect(screen.getByTestId("hit").hasAttribute("aria-label")).toBe(false);
  expect(screen.getByTestId("hit").hasAttribute("aria-pressed")).toBe(false);
  expect(screen.getByTestId("hit").getAttribute("data-part")).toBe("custom-hit");
  expect(screen.getByTestId("crosshair").getAttribute("aria-hidden")).toBe("false");
  expect(screen.getByTestId("crosshair").style.getPropertyValue("--uiify-line-crosshair-x")).toBe(
    "7%",
  );
  expect(screen.getByTestId("time").getAttribute("data-axis")).toBe("custom-time");
  expect(screen.getByTestId("time").hasAttribute("aria-label")).toBe(false);
  expect(screen.getByTestId("value").getAttribute("data-axis")).toBe("custom-value");
  expect(screen.getByTestId("tick").style.getPropertyValue("--uiify-line-axis-x")).toBe("7%");
  expect(
    screen.getByTestId("crosshair-time").style.getPropertyValue("--uiify-line-crosshair-x"),
  ).toBe("7%");
  expect(
    screen.getByTestId("crosshair-value").style.getPropertyValue("--uiify-line-cursor-y"),
  ).toBe("7px");
  expect(screen.getByTestId("table").hasAttribute("aria-label")).toBe(false);
  expect(screen.getByTestId("header").getAttribute("scope")).toBe("row");
  expect(screen.getByTestId("cell").hasAttribute("scope")).toBe(false);
});

it("runs both consumer hit handlers and vetoes click, keyboard and pointer actions", () => {
  const onPointClick = vi.fn();
  const onPointPointerMove = vi.fn();
  const onPointPointerLeave = vi.fn();
  const common = vi.fn();
  const indexed = vi.fn();
  render(
    <LineChart
      data={data.slice(0, 1)}
      interactive
      onPointClick={onPointClick}
      onPointPointerMove={onPointPointerMove}
      onPointPointerLeave={onPointPointerLeave}
      slotProps={{
        pointHit: {
          onClick: (event) => {
            common();
            event.preventDefault();
          },
          onKeyDown: (event) => event.preventDefault(),
          onPointerMove: (event) => event.preventDefault(),
          onPointerLeave: (event) => event.preventDefault(),
          byItemIndex: { 0: { onClick: indexed } },
        },
      }}
    />,
  );
  const hit = screen.getByRole("button");
  fireEvent.click(hit);
  fireEvent.keyDown(hit, { key: "Enter" });
  fireEvent.pointerMove(hit);
  fireEvent.pointerLeave(hit);
  expect(common).toHaveBeenCalledOnce();
  expect(indexed).toHaveBeenCalledOnce();
  expect(onPointClick).not.toHaveBeenCalled();
  expect(onPointPointerMove).not.toHaveBeenCalled();
  expect(onPointPointerLeave).not.toHaveBeenCalled();
});

it("merges point ref cleanup and client root refs while preserving live native props", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private readonly callback: ResizeObserverCallback) {}
      observe(target: Element): void {
        this.callback(
          [
            {
              target,
              contentRect: new DOMRectReadOnly(0, 0, 684, 312),
              borderBoxSize: [{ inlineSize: 684, blockSize: 312 }],
              contentBoxSize: [{ inlineSize: 684, blockSize: 312 }],
              devicePixelContentBoxSize: [],
            },
          ],
          this,
        );
      }
      unobserve(): void {}
      disconnect(): void {}
    },
  );
  const rootRef = createRef<HTMLElement>();
  const commonCleanup = vi.fn();
  const indexedCleanup = vi.fn();
  const commonRef = vi.fn(() => commonCleanup);
  const indexedRef = vi.fn(() => indexedCleanup);
  const { unmount } = render(
    <LineChartClient
      data={data.slice(0, 1)}
      visibleCount={1}
      ref={rootRef}
      style={
        {
          "--uiify-line-scale": "7",
          "--uiify-line-content-size": "7px",
          "--uiify-line-plot-height": "7px",
          "--uiify-line-run": "7",
        } as CSSProperties
      }
      slotProps={{
        liveScrollport: {
          role: "note",
          "data-part": "live-custom",
          "data-uiify-virtual-scroll": "custom",
          "data-testid": "scrollport",
        },
        livePointRow: {
          role: "note",
          byItemIndex: { 0: { "aria-posinset": undefined, "data-testid": "row" } },
        },
        point: { ref: commonRef, byItemIndex: { 0: { ref: indexedRef, "data-testid": "point" } } },
      }}
    />,
  );
  expect(rootRef.current?.style.getPropertyValue("--uiify-line-scale")).toBe("7");
  expect(rootRef.current?.style.getPropertyValue("--uiify-line-content-size")).toBe("7px");
  expect(rootRef.current?.style.getPropertyValue("--uiify-line-plot-height")).toBe("7px");
  expect(rootRef.current?.style.getPropertyValue("--uiify-line-run")).toBe("7");
  expect(screen.getByTestId("scrollport").getAttribute("role")).toBe("note");
  expect(screen.getByTestId("scrollport").getAttribute("data-uiify-virtual-scroll")).toBe("custom");
  expect(screen.getByTestId("row").hasAttribute("aria-posinset")).toBe(false);
  expect(commonRef).toHaveBeenCalledWith(screen.getByTestId("point"));
  expect(indexedRef).toHaveBeenCalledWith(screen.getByTestId("point"));
  expect(screen.getByTestId("point").tagName).toBe("DIV");
  unmount();
  expect(commonCleanup).toHaveBeenCalled();
  expect(indexedCleanup).toHaveBeenCalled();
  expect(rootRef.current).toBeNull();
  vi.unstubAllGlobals();
});

it("keeps consumer live scroll styles on mount and scroll, including undefined removal", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private readonly callback: ResizeObserverCallback) {}
      observe(target: Element): void {
        this.callback(
          [
            {
              target,
              contentRect: new DOMRectReadOnly(0, 0, 684, 312),
              borderBoxSize: [{ inlineSize: 684, blockSize: 327 }],
              contentBoxSize: [{ inlineSize: 684, blockSize: 312 }],
              devicePixelContentBoxSize: [],
            },
          ],
          this,
        );
      }
      unobserve(): void {}
      disconnect(): void {}
    },
  );
  const liveData = Array.from({ length: 30 }, (_, index) => ({ ...data[0]!, time: index }));
  const rootRef = createRef<HTMLElement>();
  const scrollportRef = createRef<HTMLDivElement>();
  const { rerender, unmount } = render(
    <LineChartClient
      data={liveData}
      visibleCount={10}
      ref={rootRef}
      style={{ "--uiify-line-scroll-x": "7px" } as CSSProperties}
      slotProps={{ liveScrollport: { ref: scrollportRef } }}
    />,
  );
  expect(rootRef.current?.style.getPropertyValue("--uiify-line-scroll-x")).toBe("7px");
  const element = scrollportRef.current!;
  element.scrollLeft = 60;
  fireEvent.scroll(element);
  expect(rootRef.current?.style.getPropertyValue("--uiify-line-scroll-x")).toBe("7px");
  rerender(
    <LineChartClient
      data={liveData}
      visibleCount={10}
      ref={rootRef}
      style={{ "--uiify-line-scroll-x": undefined } as CSSProperties}
      slotProps={{ liveScrollport: { ref: scrollportRef } }}
    />,
  );
  element.scrollLeft = 120;
  fireEvent.scroll(element);
  expect(rootRef.current?.style.getPropertyValue("--uiify-line-scroll-x")).toBe("");
  unmount();
  vi.unstubAllGlobals();
});

it("forwards new series, legend, area, reference and fill parts and lets consumer markers win", () => {
  render(
    <LineChart
      series={[
        {
          id: "a",
          label: "A",
          data: [
            { time: 0, value: 2 },
            { time: 1, value: 1 },
            { time: 2, value: null },
            { time: 3, value: 3 },
          ],
        },
        { id: "b", label: "B", data: [{ time: 2, value: 2 }] },
      ]}
      connectNulls
      area
      interactive
      showMark={["last"]}
      referenceAreas={[{ from: 1, to: 2, label: "Sale" }]}
      referenceLines={[{ value: 2, label: "Regular" }]}
      slotProps={{
        series: {
          className: "series",
          byItemIndex: { 0: { "data-series": "custom", "data-testid": "series" } },
        },
        point: {
          byItemIndex: {
            2: { "data-missing": "custom", "data-testid": "missing" },
            3: { "data-bridge": "custom", "data-mark": "custom", "data-testid": "bridge" },
          },
        },
        pointFill: { className: "fill", "data-testid": "fill" },
        hits: { className: "hits", "data-testid": "hits" },
        pointHit: { byItemIndex: { 0: { "aria-label": "First", "data-testid": "hit" } } },
        areas: { "data-testid": "areas" },
        area: {
          style: { "--uiify-line-area-start": "7%" } as CSSProperties,
          "data-testid": "area",
        },
        referenceLines: { className: "lines", "data-testid": "lines" },
        referenceLine: { byItemIndex: { 0: { "data-testid": "line" } } },
        referenceLineLabel: { className: "line-label", "data-testid": "line-label" },
        legend: { "aria-label": "Key", "data-testid": "legend" },
        legendItem: { byItemIndex: { 0: { "data-kind": "custom", "data-testid": "item" } } },
        legendSwatch: { className: "swatch", "data-testid": "swatch" },
        readoutSeries: { byItemIndex: { 1: { "data-series": "custom", "data-testid": "entry" } } },
        dataTableSeriesHeader: { byItemIndex: { 1: { scope: undefined, "data-testid": "th" } } },
        dataTableSeriesCell: { className: "cell", byItemIndex: { 0: { "data-testid": "td" } } },
      }}
    />,
  );
  expect(screen.getByTestId("series").getAttribute("data-series")).toBe("custom");
  expect(screen.getByTestId("series").className).toContain("series");
  expect(screen.getByTestId("series").className).toContain("uiify-line-chart-series");
  expect(screen.getByTestId("missing").getAttribute("data-missing")).toBe("custom");
  expect(screen.getByTestId("bridge").getAttribute("data-bridge")).toBe("custom");
  expect(screen.getByTestId("bridge").getAttribute("data-mark")).toBe("custom");
  expect(screen.getAllByTestId("fill")[0]?.className).toContain("uiify-line-chart-fill fill");
  expect(screen.getByTestId("hits").className).toContain("uiify-line-chart-hits hits");
  expect(screen.getByTestId("hit").getAttribute("aria-label")).toBe("First");
  expect(screen.getByTestId("areas").getAttribute("aria-hidden")).toBe("true");
  expect(screen.getByTestId("area").style.getPropertyValue("--uiify-line-area-start")).toBe("7%");
  expect(screen.getByTestId("lines").className).toContain("lines");
  expect(screen.getByTestId("line").className).toContain("uiify-line-chart-reference-line");
  expect(screen.getByTestId("line-label").className).toContain("line-label");
  expect(screen.getByTestId("legend").getAttribute("aria-label")).toBe("Key");
  expect(screen.getByTestId("item").getAttribute("data-kind")).toBe("custom");
  expect(screen.getAllByTestId("swatch")[0]?.className).toContain("swatch");
  expect(screen.getByTestId("entry").getAttribute("data-series")).toBe("custom");
  expect(screen.getByTestId("th").hasAttribute("scope")).toBe(false);
  expect(screen.getAllByTestId("td")[0]?.className).toBe("cell");
});

it("forwards compact parts and lets consumer props replace the summary role", () => {
  render(
    <LineChart
      variant="compact"
      data={data}
      area
      referenceLines={[{ value: 15 }]}
      role="presentation"
      data-variant="custom"
      data-testid="compact"
      slotProps={{
        points: { className: "line", "data-testid": "points" },
        point: { byItemIndex: { 1: { "data-testid": "point" } } },
        pointFill: { "data-testid": "fill" },
        referenceLines: { "data-testid": "lines" },
        referenceLine: { className: "ref", "data-testid": "line" },
      }}
    />,
  );
  expect(screen.getByTestId("compact").getAttribute("role")).toBe("presentation");
  expect(screen.getByTestId("compact").getAttribute("data-variant")).toBe("custom");
  expect(screen.getByTestId("points").className).toBe("uiify-line-chart-points line");
  expect(screen.getByTestId("point").tagName).toBe("SPAN");
  expect(screen.getByTestId("fill").tagName).toBe("SPAN");
  expect(screen.getByTestId("lines").tagName).toBe("SPAN");
  expect(screen.getByTestId("line").className).toContain("ref");
});
