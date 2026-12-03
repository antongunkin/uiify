import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { LineChart, LineChartPoint } from "./LineChart.js";
import { LineChartClient } from "./client/LineChartClient.js";
import { planSegments } from "./line-chart-geometry.js";
import type { LineChartData } from "./types.js";

const points = (container: HTMLElement, list = ".uiify-line-chart-points") => [
  ...container.querySelectorAll<HTMLElement>(`${list} > .uiify-line-chart-point`),
];
const cssVar = (element: Element | undefined, name: string) =>
  (element as HTMLElement | undefined)?.style.getPropertyValue(name);

describe("LineChart curves and gaps", () => {
  it("marks step curves on the root and keeps linear charts unmarked", () => {
    const data = [
      { time: 1, value: 3 },
      { time: 2, value: 1 },
    ];
    const step = render(<LineChart data={data} curve="stepAfter" data-testid="step" />);
    expect(step.getByTestId("step").getAttribute("data-curve")).toBe("stepAfter");
    const linear = render(<LineChart data={data} data-testid="linear" />);
    expect(linear.getByTestId("linear").hasAttribute("data-curve")).toBe(false);
    expect(linear.getByTestId("linear").hasAttribute("data-show-mark")).toBe(false);
    expect(linear.getByTestId("linear").hasAttribute("data-x-scale")).toBe(false);
  });

  it("places time-scale points proportionally, with and without xDomain", () => {
    const data = [
      { time: 1, value: 1 },
      { time: 2, value: 2 },
      { time: 10, value: 3 },
    ];
    const { container, rerender } = render(<LineChart data={data} xScale="time" />);
    expect(points(container).map((point) => cssVar(point, "--uiify-line-x"))).toEqual([
      "0%",
      "11.1111%",
      "100%",
    ]);
    expect(container.querySelector("figure")?.getAttribute("data-x-scale")).toBe("time");
    rerender(<LineChart data={data} xScale="time" xDomain={[0, 20]} />);
    expect(points(container).map((point) => cssVar(point, "--uiify-line-x"))).toEqual([
      "5%",
      "10%",
      "50%",
    ]);
  });

  it("gives each uneven time-scale segment its own run", () => {
    const { container } = render(
      <LineChart
        data={[
          { time: 0, value: 1 },
          { time: 1, value: 2 },
          { time: 10, value: 3 },
        ]}
        xScale="time"
      />,
    );
    const [, second, third] = points(container);
    expect(cssVar(second, "--uiify-line-run")).toBe("10");
    expect(cssVar(third, "--uiify-line-run")).toBe("90");
    expect(cssVar(third, "--uiify-line-slot")).toBe("90%");
    expect(cssVar(third, "--uiify-line-prev-x")).toBe("10%");
  });

  it("leaves unparsable time strings out of the time-scale plot but keeps them in the table", () => {
    const { container } = render(
      <LineChart
        data={[
          { time: "2026-01-01", value: 1 },
          { time: "soon", value: 2 },
          { time: "2026-01-11", value: 3 },
        ]}
        xScale="time"
      />,
    );
    expect(points(container).map((point) => point.dataset.time)).toEqual([
      "2026-01-01",
      "2026-01-11",
    ]);
    expect(container.querySelector("tbody")?.textContent).toContain("soon");
  });

  it("breaks the line at null and prints No data in the table", () => {
    const { container } = render(
      <LineChart
        data={[
          { time: "a", value: 1 },
          { time: "b", value: null },
          { time: "c", value: 3 },
        ]}
      />,
    );
    const [, gap, next] = points(container);
    expect(gap?.hasAttribute("data-missing")).toBe(true);
    expect(next?.hasAttribute("data-first")).toBe(true);
    expect(next?.hasAttribute("data-bridge")).toBe(false);
    expect(container.querySelectorAll("tbody td")[1]?.textContent).toBe("No data");
  });

  it("bridges a gap from the last defined value with connectNulls", () => {
    const { container } = render(
      <LineChart
        data={[
          { time: "a", value: 1 },
          { time: "b", value: null },
          { time: "c", value: 3 },
        ]}
        connectNulls
      />,
    );
    const [, , next] = points(container);
    expect(next?.hasAttribute("data-bridge")).toBe(true);
    expect(next?.hasAttribute("data-first")).toBe(false);
    expect(cssVar(next, "--uiify-line-prev-x")).toBe("0%");
    expect(cssVar(next, "--uiify-line-run")).toBe("100");
  });

  it("ends a stepAfter run at the next point of any kind and never extends the last value", () => {
    const plans = planSegments(
      [
        { value: 10, x: 0 },
        { value: 20, x: 20 },
        { value: null, x: 50 },
      ],
      "stepAfter",
    );
    expect(plans[2]).toEqual({ kind: "solid", start: 1, from: 20, to: 20 });
    expect(plans).toHaveLength(3);
  });

  it("draws a step bridge across consecutive nulls: solid to the first null, then dashed", () => {
    const after = planSegments(
      [
        { value: 10, x: 0 },
        { value: null, x: 1 },
        { value: null, x: 2 },
        { value: 20, x: 3 },
      ],
      "stepAfter",
      true,
    );
    expect(after.map((plan) => plan.kind)).toEqual(["none", "solid", "bridge", "bridge"]);
    expect(after[1]).toMatchObject({ from: 10, to: 10 });
    expect(after[2]).toMatchObject({ start: 1, from: 10, to: 10 });
    expect(after[3]).toMatchObject({ start: 2, from: 10, to: 20 });

    const before = planSegments(
      [
        { value: 10, x: 0 },
        { value: null, x: 1 },
        { value: null, x: 2 },
        { value: 20, x: 3 },
      ],
      "stepBefore",
      true,
    );
    expect(before.map((plan) => plan.kind)).toEqual(["none", "bridge", "bridge", "solid"]);
    expect(before[1]).toMatchObject({ from: 10, to: 20 });
    expect(before[3]).toMatchObject({ start: 2, from: 20, to: 20 });

    const linear = planSegments(
      [
        { value: 10, x: 0 },
        { value: null, x: 1 },
        { value: null, x: 2 },
        { value: 20, x: 3 },
      ],
      "linear",
      true,
    );
    expect(linear.map((plan) => plan.kind)).toEqual(["none", "none", "none", "bridge"]);
    expect(linear[3]).toMatchObject({ start: 0, from: 10, to: 20 });
  });

  it("adds an area fill under solid runs only, following the curve", () => {
    const { container } = render(
      <LineChart
        data={[
          { time: "a", value: 1 },
          { time: "b", value: 2 },
          { time: "c", value: null },
          { time: "d", value: 4 },
        ]}
        curve="stepAfter"
        connectNulls
        area
      />,
    );
    const list = points(container);
    expect(list.map((point) => point.querySelector(".uiify-line-chart-fill") !== null)).toEqual([
      false,
      true,
      true,
      false,
    ]);
    expect(list[3]?.hasAttribute("data-bridge")).toBe(true);
    expect(list[1]?.querySelector(".uiify-line-chart-fill")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("derives live-row step geometry from the previous point only", () => {
    const row = (point: LineChartData, previousPoint: LineChartData | undefined, index: number) =>
      render(
        <LineChartPoint
          as="div"
          point={point}
          previousPoint={previousPoint}
          curve="stepAfter"
          index={index}
          count={3}
          min={1}
          max={2}
          interactive={false}
          isActive={false}
          isSelected={false}
        />,
      ).container.firstElementChild as HTMLElement;
    const gap = row({ time: 2, value: null }, { time: 1, value: 1 }, 1);
    expect(gap.tagName).toBe("DIV");
    expect(gap.hasAttribute("data-missing")).toBe(true);
    expect(gap.hasAttribute("data-first")).toBe(false);
    expect(cssVar(gap, "--uiify-line-rise")).toBe("0");
    const after = row({ time: 3, value: 2 }, { time: 2, value: null }, 2);
    expect(after.hasAttribute("data-first")).toBe(true);
  });
});

describe("LineChart marks", () => {
  const data: readonly LineChartData[] = [
    { time: 1, value: 5 },
    { time: 2, value: 1 },
    { time: 3, value: 9 },
    { time: 4, value: 1 },
    { time: 5, value: 9 },
    { time: 6, value: null },
  ];

  it("marks the last defined point only and flags the root", () => {
    const { container } = render(<LineChart data={data} showMark={["last"]} />);
    expect(container.querySelector("figure")?.getAttribute("data-show-mark")).toBe("some");
    expect(points(container).map((point) => point.dataset.mark ?? "")).toEqual([
      "",
      "",
      "",
      "",
      "last",
      "",
    ]);
  });

  it("uses the first occurrence for min and max and joins kinds", () => {
    const { container } = render(<LineChart data={data} showMark={["min", "max", "last"]} />);
    expect(points(container).map((point) => point.dataset.mark ?? "")).toEqual([
      "",
      "min",
      "max",
      "",
      "last",
      "",
    ]);
  });

  it("hides every mark with showMark false", () => {
    const { container } = render(<LineChart data={data} showMark={false} />);
    expect(container.querySelector("figure")?.getAttribute("data-show-mark")).toBe("none");
  });
});

describe("LineChart series", () => {
  const series = [
    {
      id: "a",
      label: "Seller A",
      data: [
        { time: "2026-01-01", value: 10 },
        { time: "2026-01-03", value: 12 },
      ],
    },
    {
      id: "b",
      label: "Seller B",
      color: "rebeccapurple",
      data: [
        { time: "2026-01-02", value: 11 },
        { time: "2026-01-03", value: 13 },
      ],
    },
  ];

  it("renders one table row per distinct time with No data where a series has none", () => {
    const { container } = render(<LineChart series={series} aria-label="Prices" />);
    const rows = [...container.querySelectorAll("tbody tr")].map((row) =>
      [...row.children].map((cell) => cell.textContent),
    );
    expect(rows).toEqual([
      ["2026-01-01", "10", "No data"],
      ["2026-01-03", "12", "13"],
      ["2026-01-02", "No data", "11"],
    ]);
    expect([...container.querySelectorAll("thead th")].map((cell) => cell.textContent)).toEqual([
      "Time",
      "Seller A",
      "Seller B",
    ]);
  });

  it("orders time-scale rows by time", () => {
    const { container } = render(<LineChart series={series} xScale="time" />);
    expect([...container.querySelectorAll("tbody th")].map((cell) => cell.textContent)).toEqual([
      "2026-01-01",
      "2026-01-02",
      "2026-01-03",
    ]);
  });

  it("lists series with data-series, the dash cycle and the consumer colour", () => {
    const { container } = render(<LineChart series={series} />);
    const lists = [...container.querySelectorAll<HTMLElement>(".uiify-line-chart-series")];
    expect(lists.map((list) => list.dataset.series)).toEqual(["a", "b"]);
    expect(lists.map((list) => list.dataset.dash)).toEqual(["solid", "dashed"]);
    expect(lists.every((list) => list.getAttribute("aria-hidden") === "true")).toBe(true);
    expect(lists.every((list) => list.classList.contains("uiify-line-chart-points"))).toBe(true);
    expect(cssVar(lists[0], "--uiify-line-series-color")).toBe("");
    expect(cssVar(lists[1], "--uiify-line-series-color")).toBe("rebeccapurple");
    expect(lists[0]?.querySelector("[data-trend]")).toBeNull();

    const legend = container.querySelector("ul.uiify-line-chart-legend");
    expect(legend?.getAttribute("aria-label")).toBe("Legend");
    expect(
      [...(legend?.querySelectorAll("li") ?? [])].map((item) => [
        item.getAttribute("data-kind"),
        item.textContent,
      ]),
    ).toEqual([
      ["series", "Seller A"],
      ["series", "Seller B"],
    ]);
    expect(cssVar(legend?.querySelectorAll("li")[1], "--uiify-line-series-color")).toBe(
      "rebeccapurple",
    );
  });

  it("lets an explicit dashStyle win and keeps a single series solid", () => {
    const { container } = render(
      <LineChart
        series={[
          { ...series[0]!, dashStyle: "dotted" },
          { ...series[1]!, dashStyle: "solid" },
        ]}
      />,
    );
    expect(
      [...container.querySelectorAll<HTMLElement>(".uiify-line-chart-series")].map(
        (list) => list.dataset.dash,
      ),
    ).toEqual(["dotted", "solid"]);
    const single = render(<LineChart series={[series[0]!]} />);
    expect(
      single.container.querySelector(".uiify-line-chart-series")?.getAttribute("data-dash"),
    ).toBe("solid");
    expect(single.container.querySelector(".uiify-line-chart-legend")).toBeNull();
  });

  it("renders per-x hit buttons and a readout with held step values", () => {
    const onPointClick = vi.fn();
    render(
      <LineChart
        series={series}
        curve="stepAfter"
        interactive
        activePointIndex={2}
        onPointClick={onPointClick}
        timeFormat={{ month: "short", day: "numeric" }}
      />,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
      "Point Jan 1",
      "Point Jan 3",
      "Point Jan 2",
    ]);
    const readout = document.querySelector(".uiify-line-chart-readout");
    expect(readout?.querySelector(".uiify-line-chart-readout-time")?.textContent).toBe("Jan 2");
    expect(
      [...(readout?.querySelectorAll(".uiify-line-chart-readout-series") ?? [])].map(
        (entry) => entry.textContent,
      ),
    ).toEqual(["Seller A No data", "Seller B 11"]);
    fireEvent.click(buttons[1]!);
    expect(onPointClick).toHaveBeenCalledWith(1);
  });

  it("holds the previous value at an x a series skips under stepAfter (time scale)", () => {
    render(
      <LineChart
        series={series}
        curve="stepAfter"
        xScale="time"
        interactive
        activePointIndex={1}
      />,
    );
    expect(
      [...document.querySelectorAll(".uiify-line-chart-readout-series")].map(
        (entry) => entry.textContent,
      ),
    ).toEqual(["Seller A 10", "Seller B 11"]);
  });

  it("shows one shared readout entry per series in the client entry", () => {
    render(<LineChartClient series={series} curve="stepAfter" xScale="time" />);
    expect(document.querySelectorAll(".uiify-line-chart-readout-series")).toHaveLength(2);
    expect(document.querySelectorAll(".uiify-line-chart-hits button")).toHaveLength(3);
  });
});

describe("LineChart reference areas and lines", () => {
  const data = [
    { time: "2026-03-01", value: 10 },
    { time: "2026-03-05", value: 20 },
    { time: "2026-03-09", value: 15 },
    { time: "2026-03-13", value: 12 },
  ];

  it("places an area, lists it in the legend and labels rows inside it", () => {
    const { container } = render(
      <LineChart
        data={data}
        referenceAreas={[{ from: "2026-03-04", to: "2026-03-09", label: "On sale" }]}
      />,
    );
    const area = container.querySelector<HTMLElement>(".uiify-line-chart-areas > li");
    expect(cssVar(area as HTMLElement, "--uiify-line-area-start")).toBe("33.3333%");
    expect(cssVar(area as HTMLElement, "--uiify-line-area-end")).toBe("66.6667%");
    expect(container.querySelector('[data-kind="area"]')?.textContent).toBe("On sale");
    expect([...container.querySelectorAll("tbody th")].map((cell) => cell.textContent)).toEqual([
      "2026-03-01",
      "2026-03-05, On sale",
      "2026-03-09, On sale",
      "2026-03-13",
    ]);
  });

  it("places a time-scale area by time", () => {
    const { container } = render(
      <LineChart
        data={data}
        xScale="time"
        referenceAreas={[{ from: "2026-03-01", to: "2026-03-07" }]}
      />,
    );
    const area = container.querySelector<HTMLElement>(".uiify-line-chart-area");
    expect(cssVar(area as HTMLElement, "--uiify-line-area-start")).toBe("0%");
    expect(cssVar(area as HTMLElement, "--uiify-line-area-end")).toBe("50%");
    expect(container.querySelector(".uiify-line-chart-legend")).toBeNull();
  });

  it("draws reference lines at their value and includes them in the value bounds", () => {
    const { container } = render(
      <LineChart data={data} referenceLines={[{ value: 30, label: "Regular price" }]} />,
    );
    const line = container.querySelector<HTMLElement>(".uiify-line-chart-reference-line");
    expect(cssVar(line as HTMLElement, "--uiify-line-y")).toBe("0%");
    expect(line?.textContent).toBe("Regular price");
    expect(container.querySelector('[data-axis="value"] li')?.textContent).toBe("30");
    expect(container.querySelector('[data-kind="reference-line"]')?.textContent).toBe(
      "Regular price",
    );
  });
});

describe("LineChart formatting and labels", () => {
  it("formats values and times and replaces copy through labels", () => {
    const { container } = render(
      <LineChart
        data={[
          { time: "2026-03-01", value: 1299 },
          { time: "2026-03-02", value: null },
        ]}
        labels={{ noData: "Sin datos", time: "Fecha" }}
        valueFormat={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        timeFormat={{ dateStyle: "medium" }}
      />,
    );
    const cells = [...container.querySelectorAll("tbody tr")].map((row) =>
      [...row.children].map((cell) => cell.textContent),
    );
    expect(cells).toEqual([
      ["Mar 1, 2026", "$1,299"],
      ["Mar 2, 2026", "Sin datos"],
    ]);
    expect(container.querySelector("thead th")?.textContent).toBe("Fecha");
    expect(container.querySelector('[data-axis="value"] li')?.textContent).toBe("$1,299");
  });
});

describe("LineChart compact variant", () => {
  const data = [
    { time: "2026-11-01", value: 1299 },
    { time: "2026-11-02", value: 1249 },
    { time: "2026-11-03", value: 1350 },
    { time: "2026-11-04", value: 1199 },
  ];

  it("renders a phrasing span named by the summary, with no axes, caption or table", () => {
    const html = renderToStaticMarkup(
      <p>
        Today{" "}
        <LineChart
          variant="compact"
          aria-label="Model X2"
          data={data}
          valueFormat={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        />
      </p>,
    );
    const host = document.createElement("div");
    host.innerHTML = html;
    const chart = host.querySelector(".uiify-line-chart") as HTMLElement;
    expect(chart.tagName).toBe("SPAN");
    expect(chart.getAttribute("role")).toBe("img");
    expect(chart.dataset.variant).toBe("compact");
    expect(chart.dataset.showMark).toBe("none");
    expect(chart.dataset.trend).toBe("down");
    expect(chart.getAttribute("aria-label")).toBe(
      "Model X2: from $1,299 to $1,199, low $1,199, high $1,350",
    );
    expect(host.querySelectorAll("li, table, figcaption, ol, svg, div")).toHaveLength(0);
    expect(chart.querySelectorAll("span.uiify-line-chart-point")).toHaveLength(4);
    expect(chart.querySelector(".uiify-line-chart-points")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("uses labels.summary placeholders and labels.empty", () => {
    const named = render(
      <LineChart
        variant="compact"
        data={data}
        labels={{ summary: "{label} {start}–{end}: {last}" }}
        timeFormat={{ month: "short", day: "numeric" }}
      />,
    );
    expect(named.container.firstElementChild?.getAttribute("aria-label")).toBe(
      "Line chart Nov 1–Nov 4: 1,199",
    );
    const empty = render(<LineChart variant="compact" aria-label="Model Y" data={[]} />);
    expect(empty.container.firstElementChild?.getAttribute("aria-label")).toBe("Model Y: no data");
  });

  it("draws area fills, steps, marks and reference lines with spans", () => {
    const { container } = render(
      <LineChart
        variant="compact"
        data={data}
        curve="stepAfter"
        area
        showMark={["last"]}
        referenceLines={[{ value: 1300, label: "Regular" }]}
      />,
    );
    const chart = container.firstElementChild as HTMLElement;
    expect(chart.dataset.curve).toBe("stepAfter");
    expect(chart.dataset.showMark).toBe("some");
    expect(chart.querySelectorAll("span.uiify-line-chart-fill")).toHaveLength(3);
    expect(chart.querySelector('[data-mark="last"]')?.getAttribute("data-time")).toBe("2026-11-04");
    expect(chart.querySelector("span.uiify-line-chart-reference-line")?.textContent).toBe("");
  });

  it("renders compact the same from the client entry", () => {
    expect(renderToStaticMarkup(<LineChartClient variant="compact" data={data} />)).toBe(
      renderToStaticMarkup(<LineChart variant="compact" data={data} />),
    );
  });
});
