// Implementation informed by studying: React Aria Tree/useDragAndDrop, Ark UI TreeView, headless-tree, react-arborist, dnd-kit, MUI X Tree View (community).
// All code is independently written — see NOTICE.
import type { TreeEntry, TreeIndex, TreeNode, TreeRow } from "./types.js";

/**
 * Indexes `items` by key. Keys must be unique across the whole tree: `strict` throws on a
 * duplicate (development); otherwise the later duplicate and its subtree are skipped.
 */
export function indexTree(items: readonly TreeNode[], strict = true): TreeIndex {
  const entries = new Map<string, TreeEntry>();
  const children = new Map<string | null, string[]>();
  const order: string[] = [];
  const walk = (nodes: readonly TreeNode[], parentKey: string | null, level: number) => {
    const keys: string[] = [];
    children.set(parentKey, keys);
    for (const node of nodes) {
      if (entries.has(node.id)) {
        if (strict) throw new Error(`Tree: duplicate item id "${node.id}"`);
        continue;
      }
      entries.set(node.id, { node, parentKey, level });
      keys.push(node.id);
      order.push(node.id);
      if (node.children) walk(node.children, node.id, level + 1);
    }
  };
  walk(items, null, 1);
  return {
    entries,
    order,
    parentOf: (key) => entries.get(key)?.parentKey,
    childrenOf: (key) => children.get(key),
  };
}

/** Rows in visible order: children of expanded nodes follow their parent. */
export function visibleRows(index: TreeIndex, expanded: ReadonlySet<string>): TreeRow[] {
  const rows: TreeRow[] = [];
  const walk = (parentKey: string | null) => {
    const keys = index.childrenOf(parentKey) ?? [];
    keys.forEach((key, position) => {
      const entry = index.entries.get(key);
      if (!entry) return;
      const open = expanded.has(key) && entry.node.children !== undefined;
      rows.push({
        key,
        node: entry.node,
        level: entry.level,
        posInSet: position + 1,
        setSize: keys.length,
        parentKey,
        expanded: open,
      });
      if (open) walk(key);
    });
  };
  walk(null);
  return rows;
}

/** Keys of the enabled rows from `from` to `to` (inclusive, either order). */
export function rangeKeys(
  rows: readonly TreeRow[],
  from: string,
  to: string,
  disabled: ReadonlySet<string>,
): string[] {
  const end = rows.findIndex((row) => row.key === to);
  let start = rows.findIndex((row) => row.key === from);
  if (start < 0) start = end;
  return rows
    .slice(Math.min(start, end), Math.max(start, end) + 1)
    .filter((row) => !disabled.has(row.key))
    .map((row) => row.key);
}

/**
 * Where focus goes after the row of `key` left `items`: the sibling now at its position, else the
 * previous sibling, else the parent, else nowhere (`undefined`).
 */
export function focusAfterRemoval(
  previous: TreeIndex,
  key: string,
  next: TreeIndex,
): string | undefined {
  const entry = previous.entries.get(key);
  if (!entry) return undefined;
  const { parentKey } = entry;
  if (parentKey !== null && !next.entries.has(parentKey)) return undefined;
  const siblings = next.childrenOf(parentKey) ?? [];
  const at = previous.childrenOf(parentKey)?.indexOf(key) ?? 0;
  return siblings[Math.min(at, siblings.length - 1)] ?? parentKey ?? undefined;
}

/** True when both sets hold the same keys. */
export function sameKeys(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  return a.size === b.size && [...a].every((key) => b.has(key));
}
