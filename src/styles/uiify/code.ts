import { defineRecipe } from "../define.js";

// Inline code takes size, weight and colour from the text around it; the chip is a tint of
// `currentcolor`, so it reads on any surface. The compiled CSS keeps two generated extras on
// purpose: `box-decoration-clone` emits `-webkit-box-decoration-break`, the only form WebKit
// (Safari 26) supports (regression test: A8 in styles/code-styles.test.ts), and `bg-current/8`
// emits an `@supports` fallback. Both come from standard utilities; do not "clean them up".
export const code = defineRecipe("code", {
  base: "rounded-sm bg-current/8 px-1 py-0.5 font-mono leading-none wrap-anywhere box-decoration-clone",
});
