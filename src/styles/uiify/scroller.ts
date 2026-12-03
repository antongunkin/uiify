import { defineRecipe } from "../define.js";

/**
 * Surface-colour fades at the edges (`bg-*` on each edge slot; swap both on a non-page surface),
 * an inset viewport ring with focused items lifted above the fade, and Button outline controls
 * that fade out at an end and stay hidden on coarse pointers. Geometry lives in effects.css.
 */
export const scroller = defineRecipe("scroller", {
  parts: ["viewport", "edge", "button"],
  requires: ["button"],
  base: {
    root: "isolate",
    viewport:
      "gap-2 py-1 rounded-md scrollbar-thin scrollbar-thumb-foreground/20 scrollbar-track-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring *:focus-visible:z-4",
    edge: "z-3 bg-background data-[edge=start]:rounded-s-md data-[edge=end]:rounded-e-md",
    button:
      "absolute inset-y-0 my-auto h-fit z-5 shadow-sm transition data-[variant=outline]:bg-popover data-[variant=outline]:hover-fine:available:bg-muted data-[variant=outline]:active:available:bg-muted aria-disabled:opacity-0 aria-disabled:pointer-events-none aria-disabled:focus-visible:opacity-50 pointer-coarse:hidden",
  },
});
