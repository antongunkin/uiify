import { defineRecipe } from "../define.js";

const ring = "focus-visible:outline-2 focus-visible:outline-ring";

/**
 * A link is a top-level pill with the trigger's geometry. Inside a panel `effects.css` turns it
 * into a row: only a selector rooted at the panel's class cannot leak to a menu placed inside
 * another element with `data-align` (Dialog, Popover, Table).
 */
export const navigationMenu = defineRecipe("navigation-menu", {
  parts: ["list", "item", "trigger", "content", "link", "backdrop"],
  base: {
    root: "",
    list: "flex items-center gap-1 m-0 p-0 list-none",
    item: "",
    trigger: `inline-flex items-center gap-1 min-block-control-md px-control-button rounded-control border-0 bg-transparent text-foreground text-control font-medium leading-6 whitespace-nowrap cursor-pointer transition-colors hover-fine:bg-foreground/10 focus-visible:outline-offset-2 ${ring}`,
    // Dropdown: the popover surface. Full width: joined to the header, no radius, side or top border.
    content:
      "p-2 border border-border rounded-2xl bg-popover text-popover-foreground shadow-popover data-[full-width]:p-0 data-[full-width]:border-0 data-[full-width]:border-be data-[full-width]:rounded-none",
    link: `inline-flex items-center min-block-control-md px-control-button rounded-control text-foreground text-control font-medium leading-6 whitespace-nowrap no-underline transition-colors hover-fine:bg-foreground/10 aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground focus-visible:outline-offset-2 ${ring}`,
    backdrop: "",
  },
});
