// Implementation informed by studying: React Aria Tree/useDragAndDrop, Ark UI TreeView, headless-tree, react-arborist, dnd-kit, MUI X Tree View (community).
// All code is independently written — see NOTICE.
import type { DropPosition, ReorderDirection, ReorderTarget, ReorderTree } from "./types.js";

/** True when `key` is `ancestor` or lies inside it. */
export function isWithin(tree: ReorderTree, key: string, ancestor: string): boolean {
  for (let current: string | null | undefined = key; typeof current === "string";) {
    if (current === ancestor) return true;
    current = tree.parentOf(current);
  }
  return false;
}

/** `keys` without the ones inside another listed key; order is kept. */
export function outermost(tree: ReorderTree, keys: readonly string[]): string[] {
  return keys.filter((key) => !keys.some((other) => other !== key && isWithin(tree, key, other)));
}

/**
 * Final target for inserting `keys` among the current children of `parentKey` at `rawIndex`
 * (a position counted before the keys are removed). `null` when the parent cannot hold children
 * or is one of the moved items or inside one.
 */
export function resolveTarget(
  tree: ReorderTree,
  keys: readonly string[],
  parentKey: string | null,
  rawIndex: number,
): ReorderTarget | null {
  const siblings = tree.childrenOf(parentKey);
  if (!siblings || (parentKey !== null && keys.some((key) => isWithin(tree, parentKey, key)))) {
    return null;
  }
  let index = rawIndex;
  for (let position = 0; position < rawIndex; position += 1) {
    if (keys.includes(siblings[position] ?? "\0")) index -= 1;
  }
  return { parentKey, index };
}

/**
 * Target of a keyboard move: one place up or down among the siblings, `indent` to the end of the
 * previous sibling's children, `outdent` right after the parent. `null` at an edge.
 */
export function keyboardTarget(
  tree: ReorderTree,
  key: string,
  direction: ReorderDirection,
): ReorderTarget | null {
  const parent = tree.parentOf(key);
  if (parent === undefined) return null;
  const siblings = tree.childrenOf(parent) ?? [];
  const at = siblings.indexOf(key);
  const keys = [key];
  if (direction === "up") return at > 0 ? resolveTarget(tree, keys, parent, at - 1) : null;
  if (direction === "down") {
    return at < siblings.length - 1 ? resolveTarget(tree, keys, parent, at + 2) : null;
  }
  if (direction === "indent") {
    const previous = siblings[at - 1];
    return previous === undefined
      ? null
      : resolveTarget(tree, keys, previous, tree.childrenOf(previous)?.length ?? 0);
  }
  if (parent === null) return null;
  const grandparent = tree.parentOf(parent);
  if (grandparent === undefined) return null;
  const parentAt = (tree.childrenOf(grandparent) ?? []).indexOf(parent);
  return resolveTarget(tree, keys, grandparent, parentAt + 1);
}

/**
 * Target of a drop relative to the item `key`: `inside` appends to its children; `before` and
 * `after` place next to it or, with `levelsUp`, next to its ancestor that many levels up.
 */
export function dropTarget(
  tree: ReorderTree,
  keys: readonly string[],
  key: string,
  position: DropPosition,
  levelsUp = 0,
): ReorderTarget | null {
  if (position === "inside") {
    return resolveTarget(tree, keys, key, tree.childrenOf(key)?.length ?? 0);
  }
  let anchor = key;
  for (let step = 0; step < levelsUp; step += 1) {
    const parent = tree.parentOf(anchor);
    if (typeof parent !== "string") break;
    anchor = parent;
  }
  const parent = tree.parentOf(anchor);
  if (parent === undefined) return null;
  const at = (tree.childrenOf(parent) ?? []).indexOf(anchor);
  return resolveTarget(tree, keys, parent, position === "before" ? at : at + 1);
}

/** True when moving `keys` to `target` would leave them exactly where they are. */
export function isNoop(tree: ReorderTree, keys: readonly string[], target: ReorderTarget): boolean {
  const siblings = tree.childrenOf(target.parentKey) ?? [];
  return keys.every((key, offset) => siblings[target.index + offset] === key);
}

/**
 * Drop position from the pointer's fraction of the item's block size: items that can take
 * children split 25 % before / 50 % inside / 25 % after, others split in halves.
 */
export function dropZone(fraction: number, nestable: boolean): DropPosition {
  if (!nestable) return fraction < 0.5 ? "before" : "after";
  return fraction < 0.25 ? "before" : fraction >= 0.75 ? "after" : "inside";
}

/** Depth from the pointer's inline offset in indent steps, clamped to `[min, max]`. */
export function dropLevel(offset: number, indent: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.floor(offset / (indent || 1))));
}
