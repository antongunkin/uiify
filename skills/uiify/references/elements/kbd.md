# kbd

Binding: kbd

Show a keyboard key, combination or sequence next to the action it triggers.

## Use when

A key, combination or sequence is shown beside the action it runs: a menu item, a tooltip, a hint line, a keyboard help dialog.

## Avoid when

Not for a clickable key (`Button`), code or a command to type (native `code`), or a shortcut list without the actions it runs.

## Structure

`<Kbd>Esc</Kbd>` renders `<kbd class="uiify-kbd">Esc</kbd>`. A combination is one `KbdGroup` (outer `kbd`) around the keys, with "+" or "then" written as text between them: `<KbdGroup><Kbd label="Command">⌘</Kbd>+<Kbd>K</Kbd></KbdGroup>`. Word keys (Ctrl, Esc, Shift) need no `label`; every glyph key (⌘ ⌥ ⇧ ↑ −) gets `label` with its spoken name, which hides the glyph and adds visually hidden text. In a menu: `<DropdownMenuShortcut as="span"><KbdGroup>…</KbdGroup></DropdownMenuShortcut>`; in a `ContextMenuItem`, a `<span className="ms-auto">` around the group. Put layout margins on such a wrapper, never on `KbdGroup`. The app picks ⌘ or Ctrl (or shows both "Ctrl+K / ⌘K"); the control that runs the shortcut carries `aria-keyshortcuts` and the key handler.

## Responsive

Inline: lines wrap between keys, never inside one. One 20 px key size; resize with `className` inside large headings.

## States

None. Static server markup, no props for size, variant or platform.

## Verify

The host's accessible name starts with the action and holds the key names ("Zoom in", "Command"), not the glyph "⌘"; with `dir="rtl"` on the page, keys keep press order left to right; copying the hint keeps "+" and the keys on one line.

## Common mistake

`aria-label` or `title` on a `kbd`; a bare ⌘ without `label`; guessing the platform in shared code; `ms-auto` on `KbdGroup`; `DropdownMenuShortcut` left as its default `kbd` around a group; `user-select: none` on keys.

## Sources

- [html.spec.whatwg.org](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-kbd-element) (verified 2026-12-05)
- [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/kbd) (verified 2026-12-05)
- [www.w3.org](https://www.w3.org/TR/wai-aria-1.2/#aria-keyshortcuts) (verified 2026-12-05)
