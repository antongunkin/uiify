// Implementation informed by studying: React Aria Tree/useDragAndDrop, Ark UI TreeView, headless-tree, react-arborist, dnd-kit, MUI X Tree View (community).
// All code is independently written — see NOTICE.
import type { DragEvent } from "react";

/**
 * The hierarchy a move runs over. A one-level list is a tree whose items all have the parent
 * `null` and whose `childrenOf(key)` is `undefined`.
 */
export interface ReorderTree {
  /** Parent key, `null` at the top level, `undefined` for an unknown key. */
  readonly parentOf: (key: string) => string | null | undefined;
  /** Child keys in order; `undefined` when the item cannot hold children. */
  readonly childrenOf: (key: string | null) => readonly string[] | undefined;
}

/** Where moved items land: `index` is their final position after they are removed. */
export interface ReorderTarget {
  readonly parentKey: string | null;
  readonly index: number;
}

/** A keyboard move of one item. */
export type ReorderDirection = "up" | "down" | "indent" | "outdent";

/** Drop position relative to the item under the pointer. */
export type DropPosition = "before" | "after" | "inside";

/** What a container hands to `useHtmlDrag`; every callback receives the item element. */
export interface HtmlDragOptions {
  /** The draggable item that contains `target`, or `null`. */
  readonly itemOf: (target: EventTarget | null) => HTMLElement | null;
  /** Starts a drag on `item`: returns `false` to ignore it (the browser default stays). */
  readonly start: (item: HTMLElement, event: DragEvent<HTMLElement>) => boolean;
  /** Pointer over `item` while dragging: returns whether a drop there is allowed. */
  readonly over: (item: HTMLElement, event: DragEvent<HTMLElement>) => boolean;
  /** Pointer left the container: clear the drop indicator. */
  readonly leave: () => void;
  /** Dropped on an allowed target. */
  readonly drop: () => void;
  /** The drag ended (drop, cancel, unmount): clear every drag mark. */
  readonly end: () => void;
}

/** Container handlers returned by `useHtmlDrag`. */
export interface HtmlDragHandlers {
  readonly onDragStart: (event: DragEvent<HTMLElement>) => void;
  readonly onDragOver: (event: DragEvent<HTMLElement>) => void;
  readonly onDragLeave: (event: DragEvent<HTMLElement>) => void;
  readonly onDrop: (event: DragEvent<HTMLElement>) => void;
  readonly onDragEnd: (event: DragEvent<HTMLElement>) => void;
}
