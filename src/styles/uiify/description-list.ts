import { defineRecipe } from "../define.js";

/**
 * A term and its details share a row while the list is `@sm` (24rem) wide and stack below it: by the list's own
 * width, so a list in a narrow card on a wide screen stacks too instead of breaking its values letter by letter.
 */
export const descriptionList = defineRecipe("description-list", {
  requires: ["surface"],
  parts: ["term", "details"],
  base: {
    root: "@container grid w-full min-w-0 gap-y-3 gap-x-6 m-0",
    term: "font-medium @max-sm:col-span-full @max-sm:not-first:mt-1",
    details: "min-w-0 m-0 wrap-anywhere @max-sm:col-span-full @max-sm:-mt-2",
  },
});
