const CSS_WIDE = /^(?:inherit|initial|unset|revert|revert-layer)$/i;
const IDENTIFIER_CHARACTER = /[\w\x80-\uffff-]/;

/** Color and math functions a stored color may contain; everything else (`var()`, `attr()`, `if()`, `--x()`) is rejected. */
const FUNCTIONS = new Set(
  (
    "rgb rgba hsl hsla hwb lab lch oklab oklch color color-mix light-dark contrast-color " +
    "calc min max clamp round mod rem abs sign sin cos tan asin acos atan atan2 pow sqrt hypot log exp"
  ).split(" "),
);

/**
 * True when the trimmed text holds no CSS-wide keyword, substitution function, comment, escape,
 * declaration terminator or unbalanced parenthesis, so it is safe to store in a stylesheet.
 * Empty text is not a color. The same answer on server and client (no `CSS.supports`).
 * Character scan only, so long input cannot backtrack.
 */
export function isSafeColorText(text: string): boolean {
  const value = text.trim();
  if (value === "" || CSS_WIDE.test(value)) return false;
  let depth = 0;
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (char === "\\" || char === ";" || char === "{" || char === "}") return false;
    if (char === "/" && value[index + 1] === "*") return false;
    if (char === ")") depth--;
    else if (char === "(") {
      depth++;
      let start = index;
      while (start > 0 && IDENTIFIER_CHARACTER.test(value[start - 1] as string)) start--;
      const name = value.slice(start, index).toLowerCase();
      if (name !== "" && !FUNCTIONS.has(name)) return false;
    }
  }
  return depth === 0;
}

/** Safe text that the browser parses as a color; where there is no `CSS.supports` the scan is all there is. */
export function isValidColor(text: string): boolean {
  return (
    isSafeColorText(text) && (typeof CSS === "undefined" || CSS.supports("color", text.trim()))
  );
}

/** Non-empty text that is not a valid color. */
export function isInvalidColor(text: string): boolean {
  return text.trim() !== "" && !isValidColor(text);
}
