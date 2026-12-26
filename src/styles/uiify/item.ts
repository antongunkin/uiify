import { defineRecipe } from "../define.js";

export const item = defineRecipe("item", {
  parts: ["media", "content", "metadata", "actions"],
  requires: ["button"],
  // The actions go under the content on a phone (effects.css) and in an item narrower than `@xs` (20rem) on any
  // screen: a list in a narrow column of a wide screen does not squeeze its content to a few letters.
  base: {
    root: "@container grid items-center gap-y-1 gap-x-3.5 min-w-0 py-4 px-3",
    media:
      "inline-flex col-start-1 row-start-1 row-span-2 flex-none items-center justify-center @max-xs:self-start",
    content: "grid col-start-2 row-start-1 min-w-0 gap-1 wrap-anywhere @max-xs:self-start",
    metadata: "col-start-2 row-start-2 text-muted-foreground text-sm leading-normal",
    actions:
      "inline-flex col-start-3 row-start-1 row-span-2 items-center justify-self-end gap-2 @max-xs:col-start-2 @max-xs:row-start-3 @max-xs:row-span-1 @max-xs:justify-self-start",
  },
});
