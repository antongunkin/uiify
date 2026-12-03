import { defineRecipe } from "../define.js";

/**
 * Hiding, reveal and stacking live in `behavior.css`. Surface classes apply only in the revealed
 * state, so the hidden box stays 1×1; the border keeps an edge in forced colors.
 */
export const skipLink = defineRecipe("skip-link", {
  base: [
    "inset-bs-2 start-2 text-popover-foreground text-sm leading-5 font-medium underline underline-offset-3 hover-fine:decoration-2",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "focus-visible:px-3 focus-visible:py-1.5 focus-visible:border focus-visible:border-border focus-visible:rounded-lg focus-visible:bg-popover focus-visible:shadow-popover",
    "active:px-3 active:py-1.5 active:border active:border-border active:rounded-lg active:bg-popover active:shadow-popover",
  ].join(" "),
});

/** The last two lines keep a grouped link from drawing its own chip inside the shared surface. */
export const skipLinkGroup = defineRecipe("skip-link-group", {
  base: [
    "inset-bs-2 start-2 flex flex-col gap-1 text-popover-foreground *:px-3 *:py-1.5",
    "has-focus-visible:p-2 has-focus-visible:border has-focus-visible:border-border has-focus-visible:rounded-2xl has-focus-visible:bg-popover has-focus-visible:shadow-popover",
    "has-active:p-2 has-active:border has-active:border-border has-active:rounded-2xl has-active:bg-popover has-active:shadow-popover",
    "has-focus-visible:*:focus-visible:border-0 has-focus-visible:*:focus-visible:shadow-none",
    "has-active:*:active:border-0 has-active:*:active:shadow-none",
  ].join(" "),
});

export const skipLinkTarget = defineRecipe("skip-link-target", {
  base: "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
});
