# navigation-menu

Binding: navigation-menu

Group a site's top-level destinations under header buttons that open panels of links.

## Use when

A wide-screen site header groups destinations under a few buttons, each opening a panel of ordinary links: a dropdown under its trigger, or a full-width panel under the header with an optional dimmed backdrop.

## Avoid when

Do not use it for actions or commands (use `DropdownMenu`), for a single short list of links that fits in the header, or as the only navigation on narrow screens.

## Structure

Inside `Header`, compose `NavigationMenu` (`nav`, give it `aria-label`) > `NavigationMenuList` > `NavigationMenuItem`. An item holds either a `NavigationMenuLink`, or a `NavigationMenuTrigger` with `target` followed by its `NavigationMenuContent` with the matching `id`. Content is `align="start|center|end"` (dropdown, default `start`) or `fullWidth` with optional `backdrop`. Panels contain links, never `role="menu"`. `NavigationMenuLink` takes `active` for `aria-current="page"` and `as` for a framework `Link`. Apps with a client router import the same names from `@gunkin/uiify/components/navigation-menu/client`.

## Responsive

NavigationMenu is the wide-screen pattern; it has no mobile mode. On narrow screens hide it and compose a `Drawer` (or full-size `Dialog`) opened by a named menu button, with the same links in sections.

## States

Open state is the native popover: click/tap toggles, Escape and outside press close, one panel is open at a time, Tab goes from the trigger into its panel. These work without JavaScript. The client entry also closes a panel when focus leaves its item or a navigation happens (router links, `pushState`), keeps `aria-expanded` in sync, and with `openOnHover` opens on mouse hover.

## Verify

With scripting disabled, open, Escape, outside press and Tab order must work. With the client entry, a router link click closes the panel. Check that a full-width panel starts at the header bottom, that a backdrop press activates nothing beneath, and run axe open and closed.

## Common mistake

Using the root entry with a client router: the panel stays open after an in-panel link click because the page never unloads. Use the client entry.

Related laws: references/laws/accessibility.md, references/laws/readability.md

## Sources

- [www.w3.org](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) (verified 2026-12-02)
- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) (verified 2026-12-02)
- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) (verified 2026-12-02)
- [html.spec.whatwg.org](https://html.spec.whatwg.org/multipage/popover.html) (verified 2026-12-02)
