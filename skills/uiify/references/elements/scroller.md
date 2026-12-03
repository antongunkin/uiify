# scroller

Binding: scroller

Scroll a row of content sideways with edge cues, bleed and optional snap, before hydration.

## Use when

A row of links, chips, columns or events is wider than its column and should scroll sideways.

## Avoid when

The items are slides (use `Carousel`) or thousands of rows (use `VirtualScroll`). Prefer wrapping when every item fits in a few lines.

## Structure

```tsx
import { Scroller, Table } from "@gunkin/uiify";
import { ScrollerClient } from "@gunkin/uiify/components/scroller/client";

<Scroller aria-labelledby="compare-title">
  <Table>{rows}</Table>
</Scroller>

<nav aria-label="Sections">
  <ScrollerClient bleed={{ end: "calc(var(--spacing) * 4)" }}>
    <a href="/hearing-aids" aria-current="page">Hearing aids</a>
  </ScrollerClient>
</nav>
```

`Scroller` is Tier 0: scrolling, shades, bleed and snap are CSS. Direct children are items; one `ul` child is one item. `aria-label`/`aria-labelledby` move to the viewport and make it a focusable `role="region"`: give a name when nothing inside is focusable (table, timeline, static chips), and none for rows of links or buttons. There is no `as`/`render`; wrap it in `nav` instead.

`ScrollerClient` adds `buttons` (named previous/next, hidden until hydration, `tabIndex={-1}`; opt in with `slotProps.previousControl.tabIndex`), keeps the `aria-current` item in view and scrolls focused items clear of the edges.

## Responsive

`bleed` is a string or `{ start, end }` of CSS lengths without `%`. Styled rows bleed one spacing step for focus rings: set `bleed="0px"` when flush with the screen edge. Use the page gutter for an edge-to-edge phone row; in a centred column, compute the outer gap with `cqi` on an `inline-size` container. `snap="proximity"` or `"mandatory"` aligns items with the column start; do not snap tables.

## States

Shades appear only on a side with more content. Engines without scroll-driven animations show none. A control at an end stays in the accessibility tree with `aria-disabled="true"`. On a non-page surface give both edge slots its background colour.

## Verify

With scripts disabled: the row scrolls, shades follow the position in LTR and RTL, a row without overflow shows none, the page never scrolls sideways, and a named row is reachable with Tab. Run axe for `scrollable-region-focusable`.

## Common mistake

An unnamed table inside the Scroller is unreachable by keyboard in Safari. `aria-label` on the page's `nav` does not name the viewport. A `%` bleed breaks snap alignment.

## Sources

- [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline) (verified 2026-12-02)
- [dequeuniversity.com](https://dequeuniversity.com/rules/axe/4.11/scrollable-region-focusable) (verified 2026-12-02)
