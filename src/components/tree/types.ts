// Implementation informed by studying: React Aria Tree/useDragAndDrop, Ark UI TreeView, headless-tree, react-arborist, dnd-kit, MUI X Tree View (community).
// All code is independently written — see NOTICE.
import type { ComponentPropsWithRef, ElementType, ReactElement, ReactNode, Ref } from "react";
import type { Direction } from "../../core/direction.js";
import type { PolymorphicProps } from "../../core/polymorphic.js";

/**
 * One node of the hierarchy. `children` present (even empty) means the node can hold children;
 * absent means a leaf. `id` is unique across the whole tree and stays the same when the node
 * moves: selection, expansion and focus follow it.
 */
export interface TreeNode {
  readonly id: string;
  /** Plain text of the row: typeahead, drag data and announcements. */
  readonly textValue: string;
  readonly children?: readonly TreeNode[] | undefined;
}

/** Same vocabulary as Table. */
export type TreeSelectionMode = "none" | "single" | "multiple";

/** What the render function receives for each row. */
export interface TreeItemState {
  /** 1 for top-level rows. */
  readonly level: number;
  readonly expanded: boolean;
  readonly selected: boolean;
  readonly disabled: boolean;
  /** The node has a `children` array (it can hold children). */
  readonly hasChildren: boolean;
}

/**
 * Where moved rows land: `index` is the **final** position among the new parent's children after
 * the moved rows are removed (`remove(keys); insert(parentKey, index, nodes)`).
 */
export interface TreeMoveTarget {
  readonly parentKey: string | null;
  readonly index: number;
}

/** A keyboard move: Alt+↑/↓ (`up`/`down`), Alt+→/← in LTR (`indent`/`outdent`). */
export type TreeMoveDirection = "up" | "down" | "indent" | "outdent";

/** Imperative handle of `Tree` (`actionsRef`). */
export interface TreeActions {
  /**
   * Focuses the row of `key` at the next commit. The request wins over the focus rules after a
   * move or a delete; a key that is not visible then is dropped.
   */
  readonly focus: (key: string) => void;
  /** Runs the same move as the Alt chords (checks, `onMove`, announcement, focus). */
  readonly move: (key: string, direction: TreeMoveDirection) => boolean;
}

/** Built-in English text; `{name}`, `{position}`, `{count}` and `{parent}` are placeholders. */
export interface TreeLabels {
  /** Default `"{name} moved to position {position} of {count} in {parent}"`. */
  readonly moved: string;
  /** Default `"{name} moved to position {position} of {count}"` (top level). */
  readonly movedToRoot: string;
  /** Default `"{count} items moved to position {position} in {parent}"`. */
  readonly movedMany: string;
  /** Default `"{count} items moved to position {position}"` (top level). */
  readonly movedManyToRoot: string;
  /** Default `"{name} can't move further"`: a refused keyboard move. */
  readonly cannotMove: string;
  /** Default `"{name} can't be moved"`: a move of a `movable={false}` row. */
  readonly notMovable: string;
  /** Default `"Press Alt (Option) with an arrow key to move this item."` */
  readonly instructions: string;
  /** Default `"Show pages in {name}"`: the pre-hydration toggle beside a link branch. */
  readonly expandLink: string;
}

export interface TreeOwnProps<T extends TreeNode> {
  /** The hierarchy. The tree never mutates it. */
  readonly items: readonly T[];
  /**
   * Renders one row and must return a `TreeItem` with `id={item.id}`. Called for visible rows
   * after hydration and for every node on the server.
   */
  readonly children: (item: T, state: TreeItemState) => ReactElement;
  /** Default `"single"`. */
  readonly selectionMode?: TreeSelectionMode | undefined;
  readonly selectedKeys?: Iterable<string> | undefined;
  readonly defaultSelectedKeys?: Iterable<string> | undefined;
  /** Once per user action, with a new `Set`. */
  readonly onSelectionChange?: ((keys: Set<string>) => void) | undefined;
  readonly expandedKeys?: Iterable<string> | undefined;
  readonly defaultExpandedKeys?: Iterable<string> | undefined;
  readonly onExpandedChange?: ((keys: Set<string>) => void) | undefined;
  /** Not focusable by arrows or typeahead, not selectable, expandable or draggable. */
  readonly disabledKeys?: Iterable<string> | undefined;
  /** Enter or double click on a row without `href`. */
  readonly onAction?: ((key: string) => void) | undefined;
  /**
   * Turns reordering on (Alt chords, drag and drop). Keys are in tree order. Return `false` to
   * refuse the move (nothing is announced).
   */
  readonly onMove?: ((keys: readonly string[], target: TreeMoveTarget) => void | false) | undefined;
  /**
   * Allows a target. Default: the top level and any node with `children`. Moves into a moved row
   * or its descendants are refused before this runs.
   */
  readonly canMove?: ((keys: readonly string[], target: TreeMoveTarget) => boolean) | undefined;
  readonly labels?: Partial<TreeLabels> | undefined;
  /** Formats positions in announcements. Default `"en-US"`. */
  readonly locale?: string | undefined;
  readonly actionsRef?: Ref<TreeActions> | undefined;
  /** Direction override for this tree; otherwise read from the DOM at event time. */
  readonly dir?: Direction | undefined;
}

/**
 * Native `ul` props go to the list. Give the tree a name with `aria-label` or `aria-labelledby`.
 * With `onMove`, the tree renders a hidden status region and the move instructions after the list.
 */
export type TreeProps<T extends TreeNode = TreeNode> = TreeOwnProps<T> &
  Omit<ComponentPropsWithRef<"ul">, keyof TreeOwnProps<T>>;

export interface TreeItemOwnProps {
  /** The node's `id`. */
  readonly id: string;
  /** Link row: `TreeItemLabel` renders an `a href`. */
  readonly href?: string | undefined;
  /**
   * `false` pins the row: not draggable, no move instructions, keyboard moves are refused with
   * the `notMovable` message. It stays selectable, focusable, expandable and a drop reference.
   */
  readonly movable?: boolean | undefined;
  readonly children?: ReactNode;
}

/**
 * Native props apply to the row: a `summary` or `div` before hydration, the `li[role=treeitem]`
 * after. Style it through classes and attributes, not element selectors.
 */
export type TreeItemProps = TreeItemOwnProps &
  Omit<ComponentPropsWithRef<"li">, keyof TreeItemOwnProps | "ref"> & {
    readonly ref?: Ref<HTMLElement> | undefined;
  };

/** Chevron box: `aria-hidden`, toggles the branch on click, empty for leaves. */
export type TreeItemIndicatorProps = ComponentPropsWithRef<"span">;

export interface TreeItemLabelOwnProps {
  readonly children?: ReactNode;
}

/** The row's name: a `span`, or an `a href` on a link row; `as` takes a router `Link`. */
export type TreeItemLabelProps<TAs extends ElementType = "span"> = PolymorphicProps<
  TAs,
  TreeItemLabelOwnProps
>;

/** Secondary text: describes the row, not part of its name. */
export type TreeItemMetadataProps = ComponentPropsWithRef<"span">;

/** A node with its place in the hierarchy (internal). */
export interface TreeEntry {
  readonly node: TreeNode;
  readonly parentKey: string | null;
  readonly level: number;
}

/** Index of `items` (internal): lookups by key, tree order and the move model's interface. */
export interface TreeIndex {
  readonly entries: ReadonlyMap<string, TreeEntry>;
  /** Every key in tree (pre-)order. */
  readonly order: readonly string[];
  readonly parentOf: (key: string) => string | null | undefined;
  readonly childrenOf: (key: string | null) => readonly string[] | undefined;
}

/** One visible row after hydration (internal). */
export interface TreeRow {
  readonly key: string;
  readonly node: TreeNode;
  readonly level: number;
  readonly posInSet: number;
  readonly setSize: number;
  readonly parentKey: string | null;
  readonly expanded: boolean;
}

/** What `Tree` hands each `TreeItem` and its parts (internal). */
export interface TreeRowContextValue {
  readonly key: string;
  readonly node: TreeNode;
  /** True for the pre-hydration (native) markup. */
  readonly native: boolean;
  readonly level: number;
  readonly hasChildren: boolean;
  readonly expanded: boolean;
  readonly selected: boolean;
  /** `aria-selected` is rendered. */
  readonly selectable: boolean;
  readonly disabled: boolean;
  readonly posInSet: number;
  readonly setSize: number;
  readonly tabStop: boolean;
  /** `onMove` is set. */
  readonly reorder: boolean;
  readonly labelId: string;
  readonly metadataId: string;
  readonly instructionsId: string;
  /** Pre-hydration child rows (native markup only). */
  readonly nested: ReactNode;
  readonly labels: TreeLabels;
  /** Set by `TreeItem` for its parts. */
  readonly href?: string | undefined;
}
