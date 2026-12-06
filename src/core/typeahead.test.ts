import { describe, expect, it } from "vitest";
import { typeaheadCharacter, typeaheadInput, typeaheadMatch } from "./typeahead.js";

const texts = ["Title", "Alpha", "Beta", "Charlie", "Delta", "Echo", "Ångström", "Ｆｕｌｌ"];

describe("typeaheadCharacter", () => {
  it("accepts printable characters and rejects named keys", () => {
    expect(typeaheadCharacter({ key: "d" })).toBe("d");
    expect(typeaheadCharacter({ key: " " })).toBe(" ");
    expect(typeaheadCharacter({ key: "PageDown" })).toBe("");
    expect(typeaheadCharacter({ key: "Enter" })).toBe("");
  });

  it("skips Ctrl and Meta chords unless AltGraph is down", () => {
    expect(typeaheadCharacter({ key: "a", ctrlKey: true })).toBe("");
    expect(typeaheadCharacter({ key: "a", metaKey: true })).toBe("");
    expect(
      typeaheadCharacter({
        key: "€",
        code: "KeyE",
        ctrlKey: true,
        altKey: true,
        getModifierState: (key) => key === "AltGraph",
      }),
    ).toBe("€");
  });

  it("accepts Alt only for composed characters", () => {
    expect(typeaheadCharacter({ key: "a", code: "KeyA", altKey: true })).toBe("");
    expect(typeaheadCharacter({ key: "A", code: "KeyA", altKey: true })).toBe("");
    expect(typeaheadCharacter({ key: "1", code: "Digit1", altKey: true })).toBe("");
    expect(typeaheadCharacter({ key: "å", code: "KeyA", altKey: true })).toBe("å");
  });
});

describe("typeaheadInput", () => {
  it("collects characters within the timeout and starts over after it", () => {
    const first = typeaheadInput(undefined, "d", 0);
    expect(first).toEqual({ text: "d", time: 0 });
    expect(typeaheadInput(first, "e", 499)).toEqual({ text: "de", time: 499 });
    expect(typeaheadInput(first, "e", 500)).toEqual({ text: "e", time: 500 });
  });

  it("lets Space continue a buffer but never start one", () => {
    expect(typeaheadInput(undefined, " ", 0)).toBeUndefined();
    expect(typeaheadInput({ text: "new", time: 0 }, " ", 100)).toEqual({ text: "new ", time: 100 });
    expect(typeaheadInput({ text: "new", time: 0 }, " ", 900)).toBeUndefined();
    expect(typeaheadInput(undefined, "", 0)).toBeUndefined();
  });
});

describe("typeaheadMatch", () => {
  it("searches after the current item and wraps", () => {
    expect(typeaheadMatch(texts, "d", 0)).toBe(4);
    expect(typeaheadMatch(texts, "a", 5)).toBe(1);
    expect(typeaheadMatch(texts, "z", 0)).toBe(-1);
    expect(typeaheadMatch([], "a", -1)).toBe(-1);
    expect(typeaheadMatch(texts, "t", -1)).toBe(0);
  });

  it("cycles through items when one letter repeats", () => {
    const list = ["Cat", "Cow", "Crab", "Dog"];
    expect(typeaheadMatch(list, "c", 0)).toBe(1);
    expect(typeaheadMatch(list, "cc", 1)).toBe(2);
    expect(typeaheadMatch(list, "ccc", 2)).toBe(0);
  });

  it("keeps the current item while a longer query still matches it", () => {
    const list = ["Cat", "Cow", "Crab"];
    expect(typeaheadMatch(list, "co", 1)).toBe(1);
    expect(typeaheadMatch(list, "cr", 1)).toBe(2);
  });

  it("normalizes with NFKC and the locale's lower case", () => {
    expect(typeaheadMatch(texts, "full", 0)).toBe(7);
    expect(typeaheadMatch(texts, "Å", 0)).toBe(6);
    expect(typeaheadMatch(["Alpha", "ırmak"], "I", -1, "tr")).toBe(1);
    expect(typeaheadMatch(["Alpha", "ırmak"], "I", -1, "en-US")).toBe(-1);
  });
});
