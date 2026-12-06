import { createRef } from "react";
import { expect, it } from "vitest";
import type {
  TreeActions,
  TreeItemLabelProps,
  TreeItemProps,
  TreeLabels,
  TreeMoveTarget,
  TreeNode,
  TreeProps,
} from "./types.js";

interface Layer extends TreeNode {
  readonly kind: string;
}

it("accepts the Tree type contract", () => {
  const target = { parentKey: null, index: 0 } satisfies TreeMoveTarget;
  const labels = { moved: "{name} → {position}" } satisfies Partial<TreeLabels>;
  const root = {
    items: [{ id: "a", textValue: "A", kind: "section", children: [] }],
    children: () => null as never,
    selectionMode: "multiple",
    selectedKeys: new Set(["a"]),
    defaultExpandedKeys: ["a"],
    disabledKeys: [],
    onMove: (keys: readonly string[], to: TreeMoveTarget) =>
      keys.length > 1 && to.index ? false : undefined,
    canMove: () => true,
    labels,
    locale: "ar-EG",
    actionsRef: createRef<TreeActions>(),
    dir: "rtl",
    "aria-label": "Layers",
  } satisfies TreeProps<Layer>;
  const item = { id: "a", href: "/a", movable: false, className: "row" } satisfies TreeItemProps;
  const label = { as: "a", href: "/a" } satisfies TreeItemLabelProps<"a">;

  expect({ target, root, item, label }).toBeTruthy();
});
