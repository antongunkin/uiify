# resizable

Binding: resizable

Let people resize side-by-side or stacked panels with a draggable, keyboard-operable separator while the layout renders on the server.

## Use when

People resize panels next to each other or stacked: an editor shell with pages, a canvas and properties, an IDE, a split preview.

## Avoid when

Not for a fixed two-column page (`Grid columns="sidebar"`, zero JavaScript) or phones (stack the panels or use a `Drawer`).

## Structure

`ResizablePanelGroup` holds `ResizablePanel`s with a `ResizableHandle` between each pair. Every panel has a unique `id`. Sizes are unit strings (`"16rem"`, `"40%"`, `"240px"`), never numbers. Exactly one panel has no `defaultSize`: it fills the rest. `minSize` and `maxSize` take any of the three units. Every handle gets an `aria-label` naming the panel it resizes ("Resize pages panel"). Save widths with `onLayoutChange` and restore them with `defaultLayout` (read `localStorage` before the first render, or read a cookie on the server).

## Responsive

The group scrolls when the window is narrower than the sizes and minimums; switch to a stacked layout or a `Sidebar` sheet before that. Handles have a 24 px hit area (larger on coarse pointers).

## States

`data-resizing` on the group during a pointer gesture, `data-fill` on a panel without a size, `data-disabled` on a disabled handle, `data-orientation` on every part.

## Verify

Tab reaches every handle and the arrow keys move it; each handle has a name; reloading keeps the saved widths with no layout shift; the page layout is final before the client loads.

## Common mistake

Unitless sizes (`defaultSize={50}`), unnamed handles, a collapsible `Sidebar` inside a panel (use `collapsible="none"`), re-rendering panel content from `onLayoutChange`, two panels without a size.

## Sources

- [www.w3.org](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) (verified 2026-12-05)
- [www.w3.org](https://www.w3.org/TR/wai-aria-1.2/#separator) (verified 2026-12-05)
