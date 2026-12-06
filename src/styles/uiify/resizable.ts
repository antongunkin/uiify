import type { ResizableOrientation } from "../../components/resizable/types.js";
import { defineRecipe } from "../define.js";

/** Provisional look until the concept image is accepted (docs/research/2026-12-05-resizable/plan.md, task 13). */
export const resizablePanelGroup = defineRecipe("resizable-panel-group", {
  base: "size-full",
});

/**
 * `data-orientation` is the group's: a handle in a horizontal group is a vertical line. The 24 px
 * hit area lives in behavior.css, so the visible line stays one pixel.
 */
export const resizableHandle = defineRecipe<{ orientation: ResizableOrientation }, "grip">(
  "resizable-handle",
  {
    parts: ["grip"],
    childParts: ["grip"],
    base: {
      root: "flex items-center justify-center bg-border transition-colors delay-150 hover:bg-ring active:bg-ring focus-visible:bg-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      grip: "pointer-events-none z-10 h-7 w-3.5 shrink-0 rounded-sm border border-input bg-muted shadow-xs",
    },
    variants: {
      orientation: {
        horizontal: { root: "w-px" },
        vertical: { root: "h-px", grip: "h-3.5 w-7" },
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);
