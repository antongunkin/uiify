import { defineRecipe } from "../define.js";

/** Inset ring: rows touch and the panel scrolls, so an outer ring would overlap and clip. */
const ring = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

/**
 * Tree rows for side panels (accepted concept, docs/research/2026-12-05-tree/concept): 32 px
 * rows that touch, hover `accent/60`, selection and current page a full `accent` fill, an inset
 * focus ring, dimmed disabled rows and tinted dragged rows. The row sets no `ps-*`: behavior.css
 * owns the indentation. Chevron glyph, drop line and the link-branch toggle's hover are in effects.
 */
export const tree = defineRecipe("tree", {
  parts: ["item", "item-indicator", "item-label", "item-metadata", "group", "status"],
  base: {
    root: "grid min-inline-0",
    item: [
      "flex items-center gap-1.5 min-block-8 pe-2 rounded-lg",
      "text-sm leading-5 text-foreground cursor-default select-none",
      "hover-fine:available:not-selected:bg-accent/60",
      "selected:bg-accent selected:text-accent-foreground selected:font-medium",
      ring,
      "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring",
      "data-disabled:opacity-50",
      // A dragged row (and its visible descendants) keeps full-contrast text: a muted tint and a
      // dashed inset outline instead of the concept's 50 % opacity, which failed axe mid-drag.
      // Measured (Chromium, 2026-12-05): label 15.19 / 13.37, metadata 5.36 / 4.73 (light / dark);
      // a dragged selected row keeps the accent fill: label 5.19 / 5.42, metadata 4.67 / 4.96.
      "data-dragging:bg-muted data-dragging:outline-1 data-dragging:outline-dashed data-dragging:-outline-offset-1 data-dragging:outline-muted-foreground",
      "data-[drop-position=inside]:bg-accent data-[drop-position=inside]:outline-2 data-[drop-position=inside]:-outline-offset-2 data-[drop-position=inside]:outline-primary",
    ].join(" "),
    // One box for every indicator: 24×32 (a toggle target ≥ 24 px) that still takes 16 px of the
    // row, so leaf labels align with branch labels.
    "item-indicator": `inline-grid place-items-center inline-6 block-8 -mx-1 flex-none rounded-lg text-muted-foreground cursor-pointer motion-safe:transition-transform ${ring}`,
    "item-label":
      "flex-1 min-inline-0 truncate text-inherit no-underline focus-visible:outline-none",
    "item-metadata": "flex-none text-xs leading-4 text-muted-foreground",
    group: "",
    status: "",
  },
});
