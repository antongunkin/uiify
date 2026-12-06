import { describe, expect, it } from "vitest";
import { focusAfterRemoval, indexTree, rangeKeys, sameKeys, visibleRows } from "./tree-store.js";
import type { TreeNode } from "./types.js";

const node = (id: string, children?: TreeNode[]): TreeNode =>
  children ? { id, textValue: id, children } : { id, textValue: id };

const layers = [
  node("title"),
  node("A", []),
  node("B", []),
  node("C", [node("C1"), node("C2", [node("C2a")])]),
  node("D", []),
  node("E", []),
];

describe("indexTree", () => {
  it("records parent, level and tree order", () => {
    const index = indexTree(layers);
    expect(index.order).toEqual(["title", "A", "B", "C", "C1", "C2", "C2a", "D", "E"]);
    expect(index.entries.get("C2a")).toMatchObject({ parentKey: "C2", level: 3 });
    expect(index.parentOf("C1")).toBe("C");
    expect(index.parentOf("title")).toBeNull();
    expect(index.parentOf("missing")).toBeUndefined();
    expect(index.childrenOf(null)).toEqual(["title", "A", "B", "C", "D", "E"]);
    expect(index.childrenOf("A")).toEqual([]);
    expect(index.childrenOf("title")).toBeUndefined();
  });

  it("throws on duplicate ids anywhere in the tree (R10)", () => {
    expect(() => indexTree([node("a", [node("b")]), node("b")])).toThrow(/duplicate item id "b"/);
  });

  it("skips a later duplicate and its subtree outside development", () => {
    const index = indexTree([node("a"), node("b", [node("a"), node("c")]), node("a")], false);
    expect(index.order).toEqual(["a", "b", "c"]);
    expect(index.childrenOf("b")).toEqual(["c"]);
  });

  it("keeps falsy-looking keys (R9)", () => {
    const index = indexTree([node(""), node("0")]);
    expect(index.order).toEqual(["", "0"]);
    expect(index.parentOf("")).toBeNull();
  });
});

describe("visibleRows", () => {
  it("lists expanded descendants with level, position and set size (R2, R6)", () => {
    const index = indexTree(layers);
    expect(visibleRows(index, new Set()).map((row) => row.key)).toEqual([
      "title",
      "A",
      "B",
      "C",
      "D",
      "E",
    ]);
    const rows = visibleRows(index, new Set(["C", "C2"]));
    expect(rows.map((row) => [row.key, row.level, row.posInSet, row.setSize])).toEqual([
      ["title", 1, 1, 6],
      ["A", 1, 2, 6],
      ["B", 1, 3, 6],
      ["C", 1, 4, 6],
      ["C1", 2, 1, 2],
      ["C2", 2, 2, 2],
      ["C2a", 3, 1, 1],
      ["D", 1, 5, 6],
      ["E", 1, 6, 6],
    ]);
    // A collapsed parent hides an expanded child's rows.
    expect(visibleRows(index, new Set(["C2"])).some((row) => row.key === "C2a")).toBe(false);
    // A leaf in the expanded set is not "expanded".
    expect(visibleRows(index, new Set(["title"]))[0]?.expanded).toBe(false);
  });
});

describe("rangeKeys", () => {
  it("returns enabled rows between two keys in either order (S2)", () => {
    const rows = visibleRows(indexTree(layers), new Set());
    expect(rangeKeys(rows, "A", "D", new Set(["B"]))).toEqual(["A", "C", "D"]);
    expect(rangeKeys(rows, "D", "A", new Set())).toEqual(["A", "B", "C", "D"]);
    expect(rangeKeys(rows, "hidden", "C", new Set())).toEqual(["C"]);
  });
});

describe("focusAfterRemoval", () => {
  const before = indexTree(layers);
  const without = (keys: string[], list: TreeNode[] = layers): TreeNode[] =>
    list
      .filter((entry) => !keys.includes(entry.id))
      .map((entry) =>
        entry.children ? { ...entry, children: without(keys, [...entry.children]) } : entry,
      );

  it("prefers the sibling now at the position, then the previous sibling, then the parent (F1)", () => {
    expect(focusAfterRemoval(before, "C1", indexTree(without(["C1"])))).toBe("C2");
    expect(focusAfterRemoval(before, "E", indexTree(without(["E"])))).toBe("D");
    const onlyChild = indexTree(without(["C1"]));
    expect(focusAfterRemoval(onlyChild, "C2", indexTree(without(["C1", "C2"])))).toBe("C");
    expect(focusAfterRemoval(before, "C2a", indexTree(without(["C2"])))).toBeUndefined();
    expect(focusAfterRemoval(indexTree([node("x")]), "x", indexTree([]))).toBeUndefined();
    expect(focusAfterRemoval(before, "missing", before)).toBeUndefined();
  });
});

describe("sameKeys", () => {
  it("compares sets by content", () => {
    expect(sameKeys(new Set(["a", "b"]), new Set(["b", "a"]))).toBe(true);
    expect(sameKeys(new Set(["a"]), new Set(["a", "b"]))).toBe(false);
  });
});
