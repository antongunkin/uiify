// Implementation informed by studying: shadcn/ui, Primer React, Mantine, MUI, daisyUI, Material Web
// All code is independently written — see NOTICE for license details.
import { defineRecipe } from "../define.js";

/** Inset focus ring: rows sit in a scroll box (`SidebarContent`) that would clip an outer ring. */
const ringInset =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** Outer ring for small icon buttons (actions, close): an inset ring would cover the 16px icon. */
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * Hover is a lighter tint than current and never repaints the current row (NavigationMenu owner
 * decision 2026-12-02: current = `bg-accent` + `font-medium`, hover = `bg-accent/60`). Current also
 * takes the accent text and, under forced colours, an outline (background colours are dropped).
 */
const rowState = [
  "transition-colors",
  "hover-fine:available:not-selected:bg-accent/60 active:available:bg-accent",
  "selected:bg-accent selected:text-accent-foreground selected:font-medium",
  "forced-colors:selected:outline-1 forced-colors:selected:-outline-offset-1",
  ringInset,
  "unavailable:opacity-50 unavailable:cursor-not-allowed",
].join(" ");

/** A 32px row; `effects.css` makes every size a 32px square in the icon rail. */
const row = [
  "flex items-center gap-2 inline-full block-8 px-2 overflow-hidden",
  "rounded-lg border-0 bg-transparent text-foreground text-sm leading-5 text-start no-underline whitespace-nowrap cursor-pointer",
  rowState,
  "data-[size=sm]:block-7 data-[size=sm]:text-xs data-[size=lg]:block-12 data-[size=lg]:p-2",
  "data-[variant=outline]:inset-ring data-[variant=outline]:inset-ring-border",
].join(" ");

/** Ghost icon button with Button's control geometry and tonal hover (Button `ghost` + `icon`). */
const iconControl =
  "inline-grid place-items-center size-control-md shrink-0 p-0 border-0 text-foreground cursor-pointer transition-colors";

/**
 * Sidebar (concept `docs/research/2026-12-05-sidebar/concept/`, accepted). The panel is the page
 * surface with an inner-edge border; the floating card, inset frame, scrim, chevrons, action
 * reveal, rail squares and motion are in `effects.css` (they depend on behavior's fixed 48rem,
 * on parent/sibling relations or on generated content).
 */
export const sidebar = defineRecipe("sidebar", {
  parts: [
    "provider",
    "trigger",
    "trigger-input",
    "trigger-icon",
    "trigger-sheet",
    "rail",
    "close",
    "inset",
    "header",
    "content",
    "footer",
    "separator",
    "group",
    "group-label",
    "group-trigger",
    "group-action",
    "group-content",
    "menu",
    "menu-item",
    "menu-button",
    "menu-trigger",
    "menu-action",
    "menu-badge",
    "menu-sub",
    "menu-sub-item",
    "menu-sub-button",
    "backdrop",
  ],
  base: {
    // Inner-edge border for the default variant only; `inset` has no surface of its own (the
    // provider's muted frame shows through) except as an open sheet, which is raised.
    root: [
      "inline-64 bg-background text-foreground text-sm border-border",
      "not-data-variant:data-[side=start]:border-e not-data-variant:data-[side=end]:border-s",
      "data-[variant=inset]:not-open:bg-transparent",
      "open:shadow-modal",
    ].join(" "),
    provider: "",
    // The switch and the sheet button are transparent overlays; the wrapper looks and focuses
    // like a ghost icon Button.
    trigger: `${iconControl} rounded-control hover-fine:bg-foreground/10 has-active:bg-foreground/16 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring`,
    "trigger-input": "cursor-pointer",
    "trigger-icon": "inline-grid place-items-center *:size-4",
    "trigger-sheet": "cursor-pointer",
    // A 2px line on the panel edge while the pointer is over the 16px strip.
    rail: "cursor-ew-resize after:absolute after:inset-bs-0 after:inset-be-0 after:start-1/2 after:inline-0.5 after:transition-colors hover-fine:after:bg-foreground/20",
    // Sheet close: a round button on the scrim, just past the panel's inner edge (inline start for
    // an end panel).
    close: [
      `absolute z-1 inset-bs-2 start-full ms-2 ${iconControl} rounded-full bg-background shadow-sm hover-fine:bg-accent active:bg-accent ${ring} *:size-4`,
      "in-data-[side=end]:start-auto in-data-[side=end]:end-full in-data-[side=end]:ms-0 in-data-[side=end]:me-2",
    ].join(" "),
    inset: "",
    header: "flex flex-col gap-2 p-2",
    content: "flex flex-col gap-2",
    footer: "flex flex-col gap-2 p-2",
    separator: "m-0 mx-2 shrink-0 border-0 border-bs border-solid border-border",
    group: "relative flex flex-col inline-full min-inline-0 p-2",
    "group-label":
      "flex items-center shrink-0 block-8 m-0 px-2 rounded-lg text-xs font-medium text-muted-foreground",
    "group-trigger": `flex items-center gap-2 block-8 px-2 rounded-lg text-xs font-medium text-muted-foreground cursor-pointer select-none list-none transition-colors hover-fine:bg-accent/60 hover-fine:text-foreground ${ringInset}`,
    "group-action": `absolute inset-bs-3.5 end-3 grid place-items-center size-5 p-0 rounded-md border-0 bg-transparent text-muted-foreground cursor-pointer transition-colors hover-fine:bg-foreground/10 hover-fine:text-foreground ${ring} *:size-4`,
    "group-content": "flex flex-col gap-2 inline-full text-sm",
    menu: "flex flex-col gap-0.5 inline-full min-inline-0 m-0 p-0 list-none",
    "menu-item": "relative",
    "menu-button": row,
    "menu-trigger": `${row} list-none select-none`,
    "menu-action": `absolute inset-bs-1 end-1 grid place-items-center size-6 p-0 rounded-md border-0 bg-transparent text-muted-foreground cursor-pointer transition hover-fine:bg-foreground/10 hover-fine:text-foreground aria-expanded:bg-foreground/10 ${ring} *:size-4`,
    "menu-badge":
      "ms-auto shrink-0 min-inline-5 text-center text-xs font-medium tabular-nums text-muted-foreground",
    "menu-sub":
      "flex flex-col gap-0.5 m-0 ms-4 p-0 ps-2 py-0.5 border-0 border-s border-solid border-border list-none",
    "menu-sub-item": "relative",
    "menu-sub-button": [
      "flex items-center gap-2 inline-full block-7 px-2 overflow-hidden",
      "rounded-lg border-0 bg-transparent text-foreground text-sm leading-5 text-start no-underline whitespace-nowrap cursor-pointer",
      rowState,
      "data-[size=sm]:text-xs",
    ].join(" "),
    backdrop: "",
  },
});
