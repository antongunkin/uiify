# skip-link

Binding: skip-link

Let keyboard users jump past repeated page chrome to the main content, search or navigation.

## Use when

The page starts with a header, navigation or other blocks a keyboard user would Tab through on every page.

## Avoid when

Do not point a link at a target that may be missing, and do not add skip links to a page with no repeated blocks.

## Structure

Render the links first in `<body>`, before the `Header`. `<SkipLink />` renders `<a href="#main-content">` with the default label "Skip to content"; change it with `labels={{ content: "…" }}`. Several links go in one `SkipLinkGroup`; every link with a non-default `href` needs its own text as children. Wrap the destination region in `SkipLinkTarget` (`as="main"`, `as="nav"`, `as="section"`): it renders `id="main-content"` (change with `id`) and `tabIndex={-1}`, so following the link moves focus there without JavaScript. A target that is already focusable, such as a search `Input`, needs no `SkipLinkTarget`.

## Responsive

The revealed link is a fixed overlay at the inline-start top corner, above a sticky header (z-index 50). Keep it out of transformed or filtered ancestors, which capture `position: fixed`.

## States

Hidden until it gets keyboard focus; the group reveals all its links when any one has focus. No JavaScript, no open state. With a sticky header, give the page one offset owner: `scroll-pt-*` on `<html>` equal to the header height, or `scroll-mt-*` on the `SkipLinkTarget` when the site already offsets its anchors that way. Never both: they add up.

## Verify

Press Tab on a fresh page load: the first link appears above the header. Press Enter: focus is on the target, its top sits just below the sticky header, and the next Tab reaches the first control inside it. In Safari, links are reached by Tab only with "Press Tab to highlight each item" on (or Option+Tab).

## Common mistake

A target without `tabindex="-1"` (focus stays on `body`), a `nav` landmark around the links, a skip link wrapped in a router `Link`, or a library-level and a page-level scroll offset at the same time.

## Sources

- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html) (verified 2026-12-02)
- [webaim.org](https://webaim.org/techniques/skipnav/) (verified 2026-12-02)
- [design-system.service.gov.uk](https://design-system.service.gov.uk/components/skip-link/) (verified 2026-12-02)
- [html.spec.whatwg.org](https://html.spec.whatwg.org/multipage/browsing-the-web.html#scroll-to-the-fragment-identifier) (verified 2026-12-02)
