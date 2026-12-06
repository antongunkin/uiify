# color-picker

Binding: color-picker

Let people choose a color value for a specific purpose.

## Use when

Let people set a color such as a theme accent. Add `editable` when people type theme or brand colors in any CSS syntax (`oklch(0.55 0.2 30)`, hex, `rgb()`, a name) and still want the native picker.

## Avoid when

Do not use color as the only way to identify a category. Use a labelled choice set when only a few named colors are allowed.

## Structure

Give the required visible `label`; match `colorSpace` and `alpha` to the stored value. `slotProps.field`, `label`, `surface`, `control` and `input` reach the field, label, swatch surface, text field and native input; `className` and `style` target the field. With `editable` the text field is the one form control: `name`, `ref`, `onChange` and other native props go to it. `label` may hold `<Code>`, `description` adds the hint, `labels={{ picker, invalid }}` localizes the swatch name and the error.

## Responsive

Keep the label, swatch and value visible in narrow layouts.

## States

Show invalid and disabled states. With `editable` the error appears after blur or Enter and clears on the first valid key; Escape reverts to the last valid color; empty text means unset (`onValueChange("")`); a pick replaces the typed format.

## Verify

Test the accessible names, keyboard use, alpha and color-space needs, and that meaning is not color alone. With `editable`: `onValueChange` gets only valid trimmed colors or `""`, form data holds the typed text once, typing works without JavaScript, and the server validates the text.

## Common mistake

A swatch without readable text. With `editable`: re-validating with `CSS.supports`, converting through a 2D canvas, storing raw `onChange` text, or writing the native value back into state; the text is the source of truth.

## Sources

- [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/color) (verified 2026-12-05)
- [www.w3.org](https://www.w3.org/WAI/tutorials/forms/labels/) (verified 2026-12-05)
- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) (verified 2026-12-05)
- [www.w3.org](https://www.w3.org/TR/css-color-4/#parsing) (verified 2026-12-05)
