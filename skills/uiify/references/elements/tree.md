# tree

Binding: tree

Show a hierarchy people browse, select and reorder by keyboard and drag.

## Use when

A hierarchy to browse, select or reorder: layers panel, file or page explorer, docs navigation. A sortable list is a one-level `Tree`.

## Avoid when

Static nested links (`nav` + `ul`), columns (`Table`), commands (`DropdownMenu`).

## Structure

```tsx
import { Tree, TreeItem, TreeItemIndicator, TreeItemLabel, TreeItemMetadata } from "@gunkin/uiify";

<Tree aria-label="Layers" items={layers} selectedKeys={selected} onSelectionChange={setSelected}
  onMove={(keys, { parentKey, index }) => setLayers(move(layers, keys, parentKey, index))}>
  {(layer) => (
    <TreeItem id={layer.id}>
      <TreeItemIndicator />
      <TreeItemLabel>{layer.textValue}</TreeItemLabel>
      <TreeItemMetadata>{layer.kind}</TreeItemMetadata>
    </TreeItem>
  )}
</Tree>
```

Nodes are `{ id, textValue, children? }`; `children` (even `[]`) marks a branch; `id` is unique and stable across moves. `onMove` gets keys in tree order and the final `index` in the new parent: remove the keys, then insert there. `canMove` refuses targets; `movable={false}` pins a row. Links: `TreeItem href`, router `TreeItemLabel as={Link}`. Filter `items` to filter. In RSC, render `Tree` from a `"use client"` file.

## Responsive

Each level indents one step. `dir="rtl"` mirrors indent, ←/→ and drop depth.

## States

Before hydration, `details` branches and links work without JavaScript. After: `role="tree"`, `selectionMode`, `expandedKeys`, `disabledKeys`, arrows, Home/End, `*`, typeahead. With `onMove`: Alt+↑/↓ moves, Alt+→/← indents/outdents, rows drag with a drop line, and a polite status announces each move (`labels`). Single-pointer alternative: `actionsRef.current.move(key, "up")` from a menu.

## Verify

Alt+↓ calls `onMove` with the final index, focus stays, the status updates. Drag before, inside and after a row. Scripts blocked: branches open, links work. Row name = label only; strict axe flags `label-content-name-mismatch` on metadata rows by design.

## Common mistake

Hand-rolled `role="tree"` on a static nested list; position keys (focus jumps after a move unless `onMove` calls `actionsRef.current.focus(newKey)`); naming text outside `TreeItemLabel` (the name is the label alone, so metadata and buttons never change it); row buttons as extra Tab stops (use `tabIndex={-1}` plus a `ContextMenu`).

Related laws: references/laws/accessibility.md

## Sources

- [www.w3.org](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) (verified 2026-12-05)
- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (verified 2026-12-05)
- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (verified 2026-12-05)
