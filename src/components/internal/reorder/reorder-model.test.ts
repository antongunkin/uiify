import { describe, expect, it } from "vitest";
import {
  dropLevel,
  dropTarget,
  dropZone,
  isNoop,
  isWithin,
  keyboardTarget,
  outermost,
  resolveTarget,
} from "./reorder-model.js";
import type { ReorderTree } from "./types.js";

type Spec = readonly (string | readonly [string, Spec])[];

/** Builds a ReorderTree from `["A", ["C", ["C1", "C2"]]]`; a tuple marks an item with children. */
function tree(spec: Spec): ReorderTree {
  const parents = new Map<string, string | null>();
  const children = new Map<string | null, string[]>();
  const walk = (list: Spec, parent: string | null) => {
    children.set(parent, []);
    for (const entry of list) {
      const key = typeof entry === "string" ? entry : entry[0];
      parents.set(key, parent);
      children.get(parent)?.push(key);
      if (typeof entry !== "string") walk(entry[1], key);
    }
  };
  walk(spec, null);
  return { parentOf: (key) => parents.get(key), childrenOf: (key) => children.get(key) };
}

// The layers fixture: title, A, B, C [C1, C2], D, E; every top-level section may hold children.
const layers = tree(["title", ["A", []], ["B", []], ["C", ["C1", "C2"]], ["D", []], ["E", []]]);
const list = tree(["a", "b", "c", "d"]);

describe("isWithin / outermost", () => {
  it("finds ancestors and drops descendants of listed keys", () => {
    expect(isWithin(layers, "C1", "C")).toBe(true);
    expect(isWithin(layers, "C", "C")).toBe(true);
    expect(isWithin(layers, "C", "C1")).toBe(false);
    expect(outermost(layers, ["A", "C", "C1", "D"])).toEqual(["A", "C", "D"]);
  });
});

describe("resolveTarget", () => {
  it("returns the final index after the moved keys are removed", () => {
    // A and D below E: raw insertion index 6 among the top level, both A and D precede it.
    expect(resolveTarget(layers, ["A", "D"], null, 6)).toEqual({ parentKey: null, index: 4 });
    expect(resolveTarget(layers, ["E"], null, 2)).toEqual({ parentKey: null, index: 2 });
  });

  it("refuses parents that cannot hold children and the moved subtree", () => {
    expect(resolveTarget(layers, ["E"], "C1", 0)).toBeNull();
    expect(resolveTarget(layers, ["C"], "C", 0)).toBeNull();
    expect(resolveTarget(layers, ["C"], "C1", 0)).toBeNull();
    expect(resolveTarget(list, ["a"], "b", 0)).toBeNull();
  });
});

describe("keyboardTarget", () => {
  it("moves one place among siblings and refuses at the edges", () => {
    expect(keyboardTarget(layers, "B", "down")).toEqual({ parentKey: null, index: 3 });
    expect(keyboardTarget(layers, "B", "up")).toEqual({ parentKey: null, index: 1 });
    expect(keyboardTarget(layers, "title", "up")).toBeNull();
    expect(keyboardTarget(layers, "E", "down")).toBeNull();
    expect(keyboardTarget(layers, "C2", "up")).toEqual({ parentKey: "C", index: 0 });
    expect(keyboardTarget(list, "d", "up")).toEqual({ parentKey: null, index: 2 });
  });

  it("indents under the previous sibling and outdents after the parent", () => {
    expect(keyboardTarget(layers, "D", "indent")).toEqual({ parentKey: "C", index: 2 });
    expect(keyboardTarget(layers, "C2", "outdent")).toEqual({ parentKey: null, index: 4 });
    expect(keyboardTarget(layers, "B", "outdent")).toBeNull();
    expect(keyboardTarget(layers, "title", "indent")).toBeNull();
    // The previous sibling C1 cannot hold children.
    expect(keyboardTarget(layers, "C2", "indent")).toBeNull();
    expect(keyboardTarget(list, "b", "indent")).toBeNull();
    expect(keyboardTarget(layers, "missing", "down")).toBeNull();
  });

  it("outdents D from C to right after C", () => {
    const moved = tree(["title", ["A", []], ["B", []], ["C", ["C1", "C2", "D"]], ["E", []]]);
    expect(keyboardTarget(moved, "D", "outdent")).toEqual({ parentKey: null, index: 4 });
  });
});

describe("dropTarget", () => {
  it("places before, after and inside an item", () => {
    expect(dropTarget(layers, ["E"], "B", "before")).toEqual({ parentKey: null, index: 2 });
    expect(dropTarget(layers, ["E"], "C", "inside")).toEqual({ parentKey: "C", index: 2 });
    expect(dropTarget(layers, ["A", "D"], "E", "after")).toEqual({ parentKey: null, index: 4 });
  });

  it("climbs ancestors for a shallower drop after the last child", () => {
    expect(dropTarget(layers, ["E"], "C2", "after", 1)).toEqual({ parentKey: null, index: 4 });
    expect(dropTarget(layers, ["E"], "C2", "after", 0)).toEqual({ parentKey: "C", index: 2 });
    expect(dropTarget(layers, ["E"], "C2", "after", 5)).toEqual({ parentKey: null, index: 4 });
  });

  it("refuses drops into the moved subtree", () => {
    expect(dropTarget(layers, ["C"], "C1", "before")).toBeNull();
    expect(dropTarget(layers, ["C"], "C", "inside")).toBeNull();
    expect(dropTarget(layers, ["E"], "missing", "before")).toBeNull();
  });
});

describe("dropZone / dropLevel", () => {
  it("splits nestable items in quarters and others in halves", () => {
    expect(dropZone(0.1, true)).toBe("before");
    expect(dropZone(0.5, true)).toBe("inside");
    expect(dropZone(0.8, true)).toBe("after");
    expect(dropZone(0.4, false)).toBe("before");
    expect(dropZone(0.6, false)).toBe("after");
  });

  it("clamps the depth to the allowed range", () => {
    expect(dropLevel(20, 16, 1, 2)).toBe(1);
    expect(dropLevel(40, 16, 1, 2)).toBe(2);
    expect(dropLevel(400, 16, 1, 2)).toBe(2);
    expect(dropLevel(-5, 16, 1, 2)).toBe(1);
    expect(dropLevel(10, 0, 1, 3)).toBe(3);
  });
});

describe("isNoop", () => {
  it("is true only when the keys would stay where they are", () => {
    expect(isNoop(layers, ["E"], { parentKey: null, index: 5 })).toBe(true);
    expect(isNoop(layers, ["B"], { parentKey: null, index: 2 })).toBe(true);
    expect(isNoop(layers, ["B", "C"], { parentKey: null, index: 2 })).toBe(true);
    expect(isNoop(layers, ["A", "D"], { parentKey: null, index: 1 })).toBe(false);
    expect(isNoop(layers, ["E"], { parentKey: "C", index: 2 })).toBe(false);
  });
});
