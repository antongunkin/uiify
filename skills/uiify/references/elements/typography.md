# typography

Binding: typography

Style readable text while preserving document heading semantics.

## Use when

Text needs a role in a shared visual hierarchy, such as page title, section heading, body copy, or metadata.

## Avoid when

Do not add a typography wrapper to text that should inherit its surrounding style unchanged. `Code` is not for multi-line code (a `pre > code` block), keys (a native `kbd`) or status labels (`Badge`).

## Structure

Compose `Heading` and `Text` from `@gunkin/uiify`. `Heading.level` chooses the native h1–h6 element; `size`, `weight`, `tone`, `leading`, `align`, `measure`, and `wrap` control appearance independently.

`Code` marks a path, file name or identifier inside text: `<Text>Saved to <Code>theme.css</Code>.</Text>`. It renders `<code dir="ltr" translate="no">` and takes size, weight and colour from the text around it; it has no size, tone or variant props. Inside a `Badge` wrap the mixed text in one `span`.

## Responsive

Appearance props accept `base`, `sm`, `md`, and `lg` values. Prefer UIify's finite typography tokens and allow text to wrap as the available width changes.

## States

Typography components have no interactive state. Links and controls retain their own semantics and focus styles.

## Verify

Check heading order, line length, wrapping, contrast for semantic tones, and readability with long text, RTL, CJK, and zoom. For `Code`, check RTL order and long paths at 320 px.

## Common mistake

Do not choose a heading tag only to get a desired font size. Preserve the document outline and choose appearance separately. Do not use a `Badge` or a mono `span` for a file path: use `Code`.

Related laws: references/laws/readability.md

## Sources

- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) (verified 2026-11-03)
- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html) (verified 2026-11-03)
