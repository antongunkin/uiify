import { defineRecipe } from "../define.js";

/**
 * One flat look: a muted keycap with foreground text, so contrast holds on every surface. The
 * transparent border becomes the keycap outline in forced colours. Inline-block keys keep copy
 * text on one line and let lines break between keys.
 */
export const kbd = defineRecipe("kbd", {
  base: "inline-block min-w-5 px-1 mx-0.5 border border-transparent rounded-sm bg-muted text-foreground font-sans text-xs leading-4.5 font-medium text-center whitespace-nowrap align-middle",
});

/**
 * The group is the keys' parent, so it is its own recipe. It stays inline (not flex) so copied
 * text has no line breaks; `font-sans` undoes the preflight monospace `kbd` for "+" and "then".
 */
export const kbdGroup = defineRecipe("kbd-group", {
  base: "inline font-sans text-xs",
});
