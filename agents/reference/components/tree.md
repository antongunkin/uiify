<!-- Generated from the package source. Do not edit by hand. -->
# tree

- Import: `@gunkin/uiify/components/tree`
- Tier 2 (Client component — pre-hydration SSR); state source S1; native element `ul > li > details/summary (SSR) → ul[role=tree] > li[role=treeitem] (client)`
- Without JavaScript: pre-hydration-only
- Types file: `dist/components/tree.d.ts`
- Note: Before hydration nested lists with native details branches expand and links work without JavaScript; selection, arrows and reordering need hydration.

## Related knowledge

- Recipe: [tree](../../../skills/uiify/references/elements/tree.md)

## Exports

- Runtime: `Tree`, `TreeItem`, `TreeItemIndicator`, `TreeItemLabel`, `TreeItemMetadata`
- Types: `TreeActions`, `TreeItemIndicatorProps`, `TreeItemLabelOwnProps`, `TreeItemLabelProps`, `TreeItemMetadataProps`, `TreeItemOwnProps`, `TreeItemProps`, `TreeItemState`, `TreeLabels`, `TreeMoveDirection`, `TreeMoveTarget`, `TreeNode`, `TreeOwnProps`, `TreeProps`, `TreeSelectionMode`

## Values

- `TreeSelectionMode`: `"none" | "single" | "multiple"` — Same vocabulary as Table.
- `TreeMoveDirection`: `"up" | "down" | "indent" | "outdent"` — A keyboard move: Alt+↑/↓ (`up`/`down`), Alt+→/← in LTR (`indent`/`outdent`).

## Props and shapes

### TreeNode

One node of the hierarchy. `children` present (even empty) means the node can hold children; absent means a leaf. `id` is unique across the whole tree and stays the same when the node moves: selection, expansion and focus follow it.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | yes |  |
| `textValue` | `string` | yes | Plain text of the row: typeahead, drag data and announcements. |
| `children` | `readonly TreeNode[] \| undefined` | no |  |

### TreeItemState

What the render function receives for each row.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `level` | `number` | yes | 1 for top-level rows. |
| `expanded` | `boolean` | yes |  |
| `selected` | `boolean` | yes |  |
| `disabled` | `boolean` | yes |  |
| `hasChildren` | `boolean` | yes | The node has a `children` array (it can hold children). |

### TreeMoveTarget

Where moved rows land: `index` is the **final** position among the new parent's children after the moved rows are removed (`remove(keys); insert(parentKey, index, nodes)`).

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `parentKey` | `string \| null` | yes |  |
| `index` | `number` | yes |  |

### TreeActions

Imperative handle of `Tree` (`actionsRef`).

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `focus` | `(key: string) => void` | yes | Focuses the row of `key` at the next commit. The request wins over the focus rules after a move or a delete; a key that is not visible then is dropped. |
| `move` | `(key: string, direction: TreeMoveDirection) => boolean` | yes | Runs the same move as the Alt chords (checks, `onMove`, announcement, focus). |

### TreeLabels

Built-in English text; `{name}`, `{position}`, `{count}` and `{parent}` are placeholders.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `moved` | `string` | yes | Default `"{name} moved to position {position} of {count} in {parent}"`. |
| `movedToRoot` | `string` | yes | Default `"{name} moved to position {position} of {count}"` (top level). |
| `movedMany` | `string` | yes | Default `"{count} items moved to position {position} in {parent}"`. |
| `movedManyToRoot` | `string` | yes | Default `"{count} items moved to position {position}"` (top level). |
| `cannotMove` | `string` | yes | Default `"{name} can't move further"`: a refused keyboard move. |
| `notMovable` | `string` | yes | Default `"{name} can't be moved"`: a move of a `movable={false}` row. |
| `instructions` | `string` | yes | Default `"Press Alt (Option) with an arrow key to move this item."` |
| `expandLink` | `string` | yes | Default `"Show pages in {name}"`: the pre-hydration toggle beside a link branch. |

### TreeOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | yes | The hierarchy. The tree never mutates it. |
| `children` | `(item: T, state: TreeItemState) => ReactElement` | yes | Renders one row and must return a `TreeItem` with `id={item.id}`. Called for visible rows after hydration and for every node on the server. |
| `selectionMode` | `TreeSelectionMode \| undefined` | no | Default `"single"`. |
| `selectedKeys` | `Iterable<string> \| undefined` | no |  |
| `defaultSelectedKeys` | `Iterable<string> \| undefined` | no |  |
| `onSelectionChange` | `((keys: Set<string>) => void) \| undefined` | no | Once per user action, with a new `Set`. |
| `expandedKeys` | `Iterable<string> \| undefined` | no |  |
| `defaultExpandedKeys` | `Iterable<string> \| undefined` | no |  |
| `onExpandedChange` | `((keys: Set<string>) => void) \| undefined` | no |  |
| `disabledKeys` | `Iterable<string> \| undefined` | no | Not focusable by arrows or typeahead, not selectable, expandable or draggable. |
| `onAction` | `((key: string) => void) \| undefined` | no | Enter or double click on a row without `href`. |
| `onMove` | `((keys: readonly string[], target: TreeMoveTarget) => void \| false) \| undefined` | no | Turns reordering on (Alt chords, drag and drop). Keys are in tree order. Return `false` to refuse the move (nothing is announced). |
| `canMove` | `((keys: readonly string[], target: TreeMoveTarget) => boolean) \| undefined` | no | Allows a target. Default: the top level and any node with `children`. Moves into a moved row or its descendants are refused before this runs. |
| `labels` | `Partial<TreeLabels> \| undefined` | no |  |
| `locale` | `string \| undefined` | no | Formats positions in announcements. Default `"en-US"`. |
| `actionsRef` | `Ref<TreeActions> \| undefined` | no |  |
| `dir` | `Direction \| undefined` | no | Direction override for this tree; otherwise read from the DOM at event time. |

### TreeItemOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | yes | The node's `id`. |
| `href` | `string \| undefined` | no | Link row: `TreeItemLabel` renders an `a href`. |
| `movable` | `boolean \| undefined` | no | `false` pins the row: not draggable, no move instructions, keyboard moves are refused with the `notMovable` message. It stays selectable, focusable, expandable and a drop reference. |
| `children` | `ReactNode` | no |  |

### TreeItemLabelOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |

### TreeEntry

A node with its place in the hierarchy (internal).

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `node` | `TreeNode` | yes |  |
| `parentKey` | `string \| null` | yes |  |
| `level` | `number` | yes |  |

### TreeIndex

Index of `items` (internal): lookups by key, tree order and the move model's interface.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `entries` | `ReadonlyMap<string, TreeEntry>` | yes |  |
| `order` | `readonly string[]` | yes | Every key in tree (pre-)order. |
| `parentOf` | `(key: string) => string \| null \| undefined` | yes |  |
| `childrenOf` | `(key: string \| null) => readonly string[] \| undefined` | yes |  |

### TreeRow

One visible row after hydration (internal).

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `key` | `string` | yes |  |
| `node` | `TreeNode` | yes |  |
| `level` | `number` | yes |  |
| `posInSet` | `number` | yes |  |
| `setSize` | `number` | yes |  |
| `parentKey` | `string \| null` | yes |  |
| `expanded` | `boolean` | yes |  |

### TreeRowContextValue

What `Tree` hands each `TreeItem` and its parts (internal).

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `key` | `string` | yes |  |
| `node` | `TreeNode` | yes |  |
| `native` | `boolean` | yes | True for the pre-hydration (native) markup. |
| `level` | `number` | yes |  |
| `hasChildren` | `boolean` | yes |  |
| `expanded` | `boolean` | yes |  |
| `selected` | `boolean` | yes |  |
| `selectable` | `boolean` | yes | `aria-selected` is rendered. |
| `disabled` | `boolean` | yes |  |
| `posInSet` | `number` | yes |  |
| `setSize` | `number` | yes |  |
| `tabStop` | `boolean` | yes |  |
| `reorder` | `boolean` | yes | `onMove` is set. |
| `labelId` | `string` | yes |  |
| `metadataId` | `string` | yes |  |
| `instructionsId` | `string` | yes |  |
| `nested` | `ReactNode` | yes | Pre-hydration child rows (native markup only). |
| `labels` | `TreeLabels` | yes |  |
| `href` | `string \| undefined` | no | Set by `TreeItem` for its parts. |

## Other types

- `TreeProps<T>`: `TreeOwnProps<T> & Omit<ComponentPropsWithRef<"ul">, keyof TreeOwnProps<T>>` — Native `ul` props go to the list. Give the tree a name with `aria-label` or `aria-labelledby`. With `onMove`, the tree renders a hidden status region and the move instructions after the list.
- `TreeItemProps`: `TreeItemOwnProps & Omit<ComponentPropsWithRef<"li">, keyof TreeItemOwnProps | "ref"> & { readonly ref?: Ref<HTMLElement> | undefined; }` — Native props apply to the row: a `summary` or `div` before hydration, the `li[role=treeitem]` after. Style it through classes and attributes, not element selectors.
- `TreeItemIndicatorProps`: `ComponentPropsWithRef<"span">` — Chevron box: `aria-hidden`, toggles the branch on click, empty for leaves.
- `TreeItemLabelProps<TAs>`: `PolymorphicProps<TAs, TreeItemLabelOwnProps>` — The row's name: a `span`, or an `a href` on a link row; `as` takes a router `Link`.
- `TreeItemMetadataProps`: `ComponentPropsWithRef<"span">` — Secondary text: describes the row, not part of its name.
