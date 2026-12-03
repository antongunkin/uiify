import type { ChipSize, ChipVariant } from "../../components/chip/types.js";
import { defineRecipe } from "../define.js";

/**
 * The native states that mean "selected": any current-item token, a pressed button, or a checked
 * toggle chip. Each one is listed so the recipe needs no arbitrary selector.
 */
const SELECTED_STATES = [
  "aria-pressed",
  "has-checked",
  "aria-[current=page]",
  "aria-[current=true]",
  "aria-[current=step]",
  "aria-[current=location]",
  "aria-[current=date]",
  "aria-[current=time]",
];

const HOVER = "hover-fine:not-disabled:not-has-disabled";

/**
 * The selected fill. It sits in `base` and again in `outline`, so it outranks that variant's own
 * fill (as Button's selected look does).
 */
const selected = SELECTED_STATES.map(
  (state) => `${state}:bg-primary ${state}:text-primary-foreground ${state}:${HOVER}:bg-primary/88`,
).join(" ");

/** The outline rim disappears into the selected fill. */
const selectedRim = SELECTED_STATES.map((state) => `${state}:inset-ring-transparent`).join(" ");

/**
 * Every chip is a target (link, button, toggle or removable), so every chip answers to hover. The
 * transparent border keeps an edge in forced colors. The leading check mark, the focus ring that
 * crosses parts and the forced-colors selection live in `effects.css`; hit areas in `behavior.css`.
 */
export const chip = defineRecipe<{ variant: ChipVariant; size: ChipSize }, "remove" | "control">(
  "chip",
  {
    parts: ["remove", "control"],
    childParts: ["remove", "control"],
    base: {
      root: [
        "inline-flex w-fit max-w-full items-center gap-1.5 min-h-8 px-3 py-1 border border-transparent rounded-full",
        "bg-foreground/10 text-foreground text-sm leading-5 font-medium no-underline transition-colors enabled:cursor-pointer",
        `${HOVER}:bg-foreground/16`,
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:opacity-50 disabled:cursor-not-allowed has-disabled:opacity-50 has-disabled:cursor-not-allowed",
        selected,
      ].join(" "),
      remove:
        "shrink-0 -my-1 -ms-1 -me-2 p-0 border-0 rounded-full bg-transparent text-inherit text-xs leading-none no-underline cursor-pointer transition-colors hover-fine:not-disabled:bg-current/10 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed",
      control:
        "absolute inset-0 size-full m-0 opacity-0 cursor-pointer disabled:cursor-not-allowed",
    },
    variants: {
      variant: {
        // `default` renders no `data-variant`; the tonal base styles it.
        default: "",
        // An inset ring draws the rim, so both variants keep the same box size.
        outline: `bg-transparent inset-ring inset-ring-border ${HOVER}:bg-foreground/10 ${selected} ${selectedRim}`,
      },
      size: {
        sm: "gap-1 min-h-6 px-2.5 py-0.5 text-xs leading-4",
        // `md` is the base.
        md: "",
        lg: "min-h-10 px-4 py-1.5 text-base leading-6",
      },
    },
  },
);

export const chipGroup = defineRecipe("chip-group", {
  parts: ["item"],
  childParts: ["item"],
  base: {
    root: "flex flex-wrap items-center gap-2 m-0 p-0 list-none rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    item: "flex min-w-0 max-w-full",
  },
});
