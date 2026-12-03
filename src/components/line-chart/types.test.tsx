import { expect, it } from "vitest";
import type { LineChartClientProps, LineChartProps, LineChartSlotProps } from "./types.js";

it("accepts native slot props and item-index overrides", () => {
  const slots: LineChartSlotProps = {
    caption: { className: "caption", id: "caption", "data-testid": "caption" },
    point: {
      className: "point",
      byItemIndex: { 2: { className: "selected", "data-testid": "point-2" } },
    },
    pointHit: {
      byItemIndex: { 2: { "data-testid": "point-hit-2" } },
    },
    dataTableRow: { byItemIndex: { 2: { className: "row-2" } } },
    liveScrollport: { className: "scrollport", ref: (element) => void element },
  };
  const chart: LineChartProps = { data: [], slotProps: slots };
  expect(chart.slotProps).toBe(slots);
});

it("accepts native point state and marker overrides", () => {
  const chart: LineChartProps = {
    data: [],
    "aria-label": undefined,
    slotProps: {
      plot: { "data-part": "other" },
      point: { byItemIndex: { 0: { "data-crosshair-active": "", "aria-hidden": undefined } } },
      pointHit: { type: "submit", "aria-pressed": undefined },
    },
  };
  expect(chart.slotProps?.pointHit?.type).toBe("submit");
});

it("accepts series, curves, domains, marks and the compact variant", () => {
  const series: LineChartProps = {
    series: [{ id: "a", label: "A", data: [{ time: "2026-01-01", value: null }] }],
    curve: "stepAfter",
    xScale: "time",
    xDomain: ["2025-12-01", "2026-12-01"],
    yDomain: [900, 1500],
    connectNulls: true,
    area: true,
    referenceAreas: [{ from: "2026-03-01", to: "2026-03-10", label: "Sale" }],
    referenceLines: [{ value: 1299, label: "Regular" }],
    showMark: ["last"],
    legend: true,
    labels: { noData: "Sin datos" },
    valueFormat: { style: "currency", currency: "USD" },
    timeFormat: { dateStyle: "medium" },
    slotProps: { series: { byItemIndex: { 0: { className: "a" } } }, legendItem: {} },
  };
  const compact: LineChartProps<"span"> = {
    variant: "compact",
    data: [],
    showMark: ["min", "max"],
    slotProps: { points: { className: "line" }, pointFill: {} },
  };
  const live: LineChartClientProps = { data: [], visibleCount: 20, curve: "stepBefore" };
  expect([series.curve, compact.variant, live.visibleCount]).toEqual(["stepAfter", "compact", 20]);
});

it("rejects invalid prop combinations", () => {
  const series = [{ id: "a", label: "A", data: [] }] as const;
  // @ts-expect-error `data` and `series` are mutually exclusive.
  const both: LineChartProps = { data: [], series };
  // @ts-expect-error one of `data` or `series` is required.
  const neither: LineChartProps = {};
  // @ts-expect-error bare "step" is ambiguous; use stepAfter or stepBefore.
  const step: LineChartProps = { data: [], curve: "step" };
  // @ts-expect-error `xDomain` is a [start, end] pair.
  const domain: LineChartProps = { data: [], xScale: "time", xDomain: [0] };
  // @ts-expect-error live mode takes `data` only.
  const liveSeries: LineChartClientProps = { series, visibleCount: 10 };
  // @ts-expect-error live mode has no compact variant.
  const liveCompact: LineChartClientProps = { variant: "compact", data: [], visibleCount: 10 };
  // @ts-expect-error compact charts take `data`, not `series`.
  const compactSeries: LineChartProps = { variant: "compact", series };
  // @ts-expect-error compact charts are not interactive.
  const compactInteractive: LineChartProps = { variant: "compact", data: [], interactive: true };
  // @ts-expect-error compact charts have no legend.
  const compactLegend: LineChartProps = { variant: "compact", data: [], legend: true };
  // @ts-expect-error compact charts have no reference areas.
  const compactAreas: LineChartProps = { variant: "compact", data: [], referenceAreas: [] };
  // @ts-expect-error compact slot props have no caption.
  const compactSlots: LineChartProps = { variant: "compact", data: [], slotProps: { caption: {} } };
  expect([
    both,
    neither,
    step,
    domain,
    liveSeries,
    liveCompact,
    compactSeries,
    compactInteractive,
    compactLegend,
    compactAreas,
    compactSlots,
  ]).toHaveLength(11);
});
