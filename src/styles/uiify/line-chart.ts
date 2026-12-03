import type { LineChartVariant } from "../../components/line-chart/types.js";
import { defineRecipe } from "../define.js";

const parts = [
  "plot",
  "scroll-viewport",
  "canvas",
  "viewport",
  "caption",
  "readout",
  "readout-time",
  "points",
  "point",
  "point-hit",
  "crosshair",
  "crosshair-marker",
  "value-axis",
  "value-axis-label",
  "time-viewport",
  "time-axis",
  "time-axis-label",
  "crosshair-time",
  "crosshair-value",
  "data",
  "series",
  "fill",
  "hits",
  "areas",
  "area",
  "reference-lines",
  "reference-line",
  "reference-line-label",
  "legend",
  "legend-item",
  "legend-swatch",
  "readout-series",
] as const;

export const lineChart = defineRecipe<{ variant: LineChartVariant }, (typeof parts)[number]>(
  "line-chart",
  {
    parts,
    childParts: ["points", "reference-lines"],
    base: {
      root: "relative block w-full min-h-84 px-3 pt-4 pb-2 overflow-clip overscroll-none isolate bg-transparent",
      plot: "relative grid gap-x-3 min-w-0 min-h-72 overscroll-none",
      "scroll-viewport":
        "col-start-1 row-span-2 row-start-1 min-w-0 min-h-72 overflow-x-auto overflow-y-hidden @container",
      canvas: "grid min-w-full min-h-full",
      viewport:
        "@container relative col-start-1 row-start-1 min-w-0 min-h-72 overflow-clip overscroll-none",
      caption: "absolute z-1 inset-bs-3 start-4 text-xs font-semibold tracking-wide uppercase",
      readout:
        "absolute z-1 inset-bs-3 end-4 flex gap-2.5 items-baseline text-xs tabular-nums leading-none whitespace-nowrap",
      "readout-time": "font-semibold",
      points: "absolute inset-y-4 inset-x-0 block m-0 p-0 list-none",
      point: "absolute min-w-0 list-none",
      "point-hit":
        "absolute z-3 inset-0 size-full m-0 p-0 border-0 appearance-none bg-transparent text-transparent cursor-crosshair focus-visible:outline-2 focus-visible:-outline-offset-2",
      crosshair: "absolute z-4 inset-0 h-full pointer-events-none",
      "crosshair-marker": "absolute text-base leading-none -translate-x-1/2 -translate-y-1/2",
      "value-axis": "relative col-start-2 row-start-1 min-w-0 m-0 p-0 list-none",
      "value-axis-label": "absolute inset-x-0 truncate text-xs tabular-nums leading-none text-end",
      "time-viewport": "relative col-start-1 row-start-2 min-w-0 overflow-clip overscroll-none",
      "time-axis": "relative inset-y-0 min-w-0 m-0 p-0 list-none",
      "time-axis-label": "absolute inset-bs-1.5 text-xs whitespace-nowrap",
      "crosshair-time": "absolute inset-bs-1.5 px-2 py-1 text-xs whitespace-nowrap font-semibold",
      "crosshair-value":
        "absolute inset-x-0 px-2 py-1 truncate text-xs tabular-nums leading-none text-end font-semibold",
      data: "sr-only",
      "readout-series": "whitespace-nowrap",
      fill: "absolute z-0 inset-0 pointer-events-none bg-current/15",
      hits: "absolute z-3 inset-y-4 inset-x-0 m-0 p-0 list-none",
      areas: "absolute inset-y-4 inset-x-0 m-0 p-0 list-none pointer-events-none",
      area: "absolute inset-y-0 bg-muted-foreground/10",
      "reference-lines": "absolute inset-y-4 inset-x-0 m-0 p-0 list-none pointer-events-none",
      "reference-line":
        "absolute inset-x-0 h-0 border-0 border-bs border-dashed border-muted-foreground",
      "reference-line-label":
        "absolute end-0 inset-bs-0 -translate-y-full pbe-0.5 text-xs leading-none whitespace-nowrap text-muted-foreground",
      legend:
        "flex flex-wrap gap-x-4 gap-y-1 mbs-2 m-0 p-0 list-none text-xs text-muted-foreground",
      "legend-item": "inline-flex items-center gap-1.5",
      "legend-swatch": "inline-block w-4 h-0 border-0 border-bs-2 border-solid",
    },
    variants: {
      variant: {
        // `default` renders no `data-variant`.
        default: "",
        // A word-sized chart that sits on the text line (inside `p`, `td`, a tile).
        compact: {
          // `align-bottom` with a 1lh box keeps the line box exactly one line tall.
          root: "inline-block w-16 h-lh min-h-0 p-0 align-bottom overflow-visible",
          points: "inset-y-1",
          "reference-lines": "inset-y-1",
        },
      },
    },
  },
);
