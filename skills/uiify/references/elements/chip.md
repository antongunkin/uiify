# chip

Binding: chip

Show a compact value the user can follow, remove or toggle.

## Use when

Active filters, picked items, topic links or a short multi-select that must work before JavaScript.

## Avoid when

A static label is `Badge`, an action is `Button size="sm"`, a typed value list is `TagsInput`.

## Structure

`ChipGroup` is a named list (`aria-label`); pass chips as an array, not a Fragment. `Chip` is a `span`; `as` makes it a link or button. `ChipRemove` follows the text, with `label` equal to it; the name is "Remove {label}" (`labels={{ remove: "Remove filter {label}" }}`). Remove by link (`as="a"`, `as={Link}`), form button (`type="submit"`, `name`, `value`) or client `onClick`. As the only control in a chip it covers the whole chip, a compare tray included. `ChipCheckbox` (`id`, `label`) is a toggle chip: use it in a GET form with a submit `Button`; submitting `onChange` is an optional extra.

Focus without JavaScript: end each remove `href` or `formAction` with the `#id` of the next chip's remove control, else the previous one, else the group, which stays rendered with that `id` and `tabIndex={-1}`.

With a client router or client state, use `ChipGroupClient` from `@gunkin/uiify/components/chip/client`: after a removal it focuses the remove control at that position, else the previous one, else the group. A trailing "Clear all" child counts as an item. If you unmount the group, move focus yourself.

## Responsive

Chips wrap and long text wraps inside a chip. Truncate with your own class plus `min-inline-size: 0`.

## States

Selected comes from native state: `aria-current` (single-select link sets only), `aria-pressed` (button chip) or a checked `ChipCheckbox` (multi-select). A link chip cannot be disabled.

## Verify

Without JavaScript, remove chips and check focus, submit the form and run axe.

## Common mistake

`ChipRemove` inside a link chip, a `label` unlike the visible text, or several `aria-current` chips as a multi-select.

Related laws: references/laws/accessibility.md, references/laws/readability.md

## Sources

- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (verified 2026-12-02)
- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) (verified 2026-12-02)
- [www.w3.org](https://www.w3.org/TR/wai-aria-1.2/#aria-current) (verified 2026-12-02)
- [html.spec.whatwg.org](https://html.spec.whatwg.org/multipage/browsing-the-web.html#scroll-to-the-fragment-identifier) (verified 2026-12-02)
