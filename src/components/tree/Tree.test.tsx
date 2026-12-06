import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { createRef, useRef, useState } from "react";
import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tree, TreeItem, TreeItemIndicator, TreeItemLabel, TreeItemMetadata } from "./Tree.js";
import type { TreeActions, TreeMoveTarget, TreeProps } from "./types.js";

interface Layer {
  readonly id: string;
  readonly textValue: string;
  readonly kind: string;
  readonly href?: string;
  readonly children?: readonly Layer[];
}

const section = (id: string, children: Layer[] = []): Layer => ({
  id,
  textValue: id,
  kind: "section",
  children,
});
const block = (id: string): Layer => ({ id, textValue: id, kind: "block" });
const LAYERS: readonly Layer[] = [
  { id: "title", textValue: "Title", kind: "title" },
  section("A"),
  section("B"),
  section("C", [block("C1"), block("C2")]),
  section("D"),
  section("E"),
];

/** remove(keys); insert(parentKey, index, nodes) — the contract of `onMove`. */
function applyMove(
  items: readonly Layer[],
  keys: readonly string[],
  { parentKey, index }: TreeMoveTarget,
): Layer[] {
  const taken: Layer[] = [];
  const remove = (list: readonly Layer[]): Layer[] =>
    list.flatMap((entry) => {
      if (keys.includes(entry.id)) {
        taken.push(entry);
        return [];
      }
      return [entry.children ? { ...entry, children: remove(entry.children) } : entry];
    });
  const rest = remove(items);
  const nodes = keys.map((key) => taken.find((entry) => entry.id === key)!);
  const insert = (list: readonly Layer[], parent: string | null): Layer[] => {
    const own =
      parent === parentKey ? [...list.slice(0, index), ...nodes, ...list.slice(index)] : [...list];
    return own.map((entry) =>
      entry.children ? { ...entry, children: insert(entry.children, entry.id) } : entry,
    );
  };
  return insert(rest, null);
}

const rowContent = (layer: Layer, movable = true) => (
  <TreeItem id={layer.id} href={layer.href} movable={movable}>
    <TreeItemIndicator />
    <TreeItemLabel>{layer.textValue}</TreeItemLabel>
    <TreeItemMetadata>{layer.kind}</TreeItemMetadata>
  </TreeItem>
);

type LayersProps = Partial<TreeProps<Layer>> & {
  readonly initial?: readonly Layer[];
  readonly spy?: (keys: readonly string[], target: TreeMoveTarget) => void;
  readonly reorder?: boolean;
};

/** The brief's "layers" fixture: the title stays first (pinned and refused at index 0). */
function Layers({ initial = LAYERS, spy, reorder = true, ...props }: LayersProps): ReactElement {
  const [items, setItems] = useState(initial);
  return (
    <Tree<Layer>
      aria-label="Layers"
      items={items}
      {...(reorder
        ? {
            onMove: (keys: readonly string[], target: TreeMoveTarget) => {
              spy?.(keys, target);
              setItems((previous) => applyMove(previous, keys, target));
            },
            canMove: (_keys: readonly string[], target: TreeMoveTarget) =>
              !(target.parentKey === null && target.index === 0),
          }
        : {})}
      {...props}
    >
      {(layer) => rowContent(layer, layer.id !== "title")}
    </Tree>
  );
}
Layers.displayName = "Layers";

const row = (name: string) =>
  screen.getAllByRole("treeitem").find((element) => element.dataset["key"] === name)!;
const keys = () => screen.getAllByRole("treeitem").map((element) => element.dataset["key"]);
const press = (key: string, init: Record<string, unknown> = {}) => {
  const target = document.activeElement as HTMLElement;
  const event = createEvent.keyDown(target, { key, ...init });
  act(() => {
    fireEvent(target, event);
  });
  return event;
};
const focus = (name: string) => act(() => row(name).focus());
const status = () => document.querySelector<HTMLElement>('[role="status"]')!;
const announced = (text: string) => waitFor(() => expect(status().textContent).toBe(text));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("server markup (R7, A1, acceptance 1)", () => {
  it("renders nested lists with native branches and no tree semantics", () => {
    const html = renderToStaticMarkup(<Layers defaultSelectedKeys={["B"]} />);
    const host = document.createElement("div");
    host.innerHTML = html;
    const list = host.querySelector("ul")!;
    expect(list.className).toBe("uiify-tree");
    expect(list.getAttribute("aria-label")).toBe("Layers");
    expect(html).not.toMatch(/role="(tree|treeitem|group)"/);
    expect(html).not.toContain('tabindex="0"');
    expect(html).not.toContain("draggable");
    expect(html).not.toContain("aria-selected");
    expect(html).not.toContain("aria-expanded");
    const branch = host.querySelector('summary[data-key="C"]')!.closest("details")!;
    expect(branch.hasAttribute("open")).toBe(false);
    expect(branch.parentElement?.localName).toBe("li");
    // A section with an empty children array is a branch too; the title is a leaf.
    expect(host.querySelector('[data-key="A"]')?.localName).toBe("summary");
    expect(host.querySelector('[data-key="title"]')?.localName).toBe("div");
    // Collapsed children are present.
    expect(branch.querySelectorAll(":scope > ul > li").length).toBe(2);
    expect(host.querySelector('[data-key="B"]')?.hasAttribute("data-selected")).toBe(true);
    expect(host.querySelector('[data-key="C1"]')?.closest("li")?.dataset["level"]).toBe("2");
    const region = host.querySelector('[role="status"]')!;
    expect(region.textContent).toBe("");
    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(host.querySelector("span[hidden]")?.textContent).toBe(
      "Press Alt (Option) with an arrow key to move this item.",
    );
  });

  it("keeps link hrefs and gives a link branch a separate named summary", () => {
    const pages: Layer[] = [
      { id: "faq", textValue: "FAQ", kind: "page", href: "/faq" },
      {
        id: "guides",
        textValue: "Guides",
        kind: "page",
        href: "/guides",
        children: [{ id: "start", textValue: "Start", kind: "page", href: "/start" }],
      },
    ];
    const html = renderToStaticMarkup(
      <Tree aria-label="Docs" items={pages} selectionMode="none" defaultExpandedKeys={["guides"]}>
        {(page) => (
          <TreeItem id={page.id} href={page.href}>
            <TreeItemIndicator />
            <TreeItemLabel>{page.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>,
    );
    const host = document.createElement("div");
    host.innerHTML = html;
    expect([...host.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
      "/faq",
      "/guides",
      "/start",
    ]);
    expect(host.querySelector("a")?.hasAttribute("tabindex")).toBe(false);
    const guides = host.querySelector<HTMLElement>('[data-key="guides"]')!;
    expect(guides.localName).toBe("div");
    // An empty indicator box keeps the label where it sits after hydration.
    const box = guides.querySelector(".uiify-tree-item-indicator")!;
    expect(box.getAttribute("aria-hidden")).toBe("true");
    expect(box.childNodes.length).toBe(0);
    const toggle = guides.nextElementSibling?.querySelector("summary");
    expect(toggle?.getAttribute("aria-label")).toBe("Show pages in Guides");
    expect(toggle?.closest("details")?.hasAttribute("open")).toBe(true);
    // No reordering: no live region, no instructions.
    expect(host.querySelector('[role="status"]')).toBeNull();
    expect(host.querySelector("span[hidden]")).toBeNull();
  });

  it("marks a disabled branch summary unfocusable", () => {
    const html = renderToStaticMarkup(<Layers disabledKeys={["C"]} />);
    expect(html).toMatch(/<summary aria-disabled="true" tabindex="-1"[^>]*data-key="C"/);
    expect(html).toMatch(/data-key="C"[^>]*data-disabled=""/);
  });
});

describe("hydration (R8, E4, F2, acceptance 3)", () => {
  async function hydrate(element: ReactElement, prepare: (host: HTMLElement) => void) {
    const host = document.createElement("div");
    host.innerHTML = renderToString(element);
    document.body.append(host);
    prepare(host);
    const consoleError = vi.spyOn(console, "error");
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(host, element);
    });
    return {
      host,
      consoleError,
      unmount: async () => {
        await act(async () => root?.unmount());
        host.remove();
      },
    };
  }

  it("keeps a branch opened before hydration open and focuses its row", async () => {
    const onExpandedChange = vi.fn();
    const { host, consoleError, unmount } = await hydrate(
      <Layers expandedKeys={[]} onExpandedChange={onExpandedChange} />,
      (dom) => {
        const summary = dom.querySelector<HTMLElement>('summary[data-key="C"]')!;
        summary.closest("details")!.open = true;
        summary.focus();
      },
    );
    expect(consoleError).not.toHaveBeenCalled();
    expect(onExpandedChange).toHaveBeenCalledTimes(1);
    expect([...onExpandedChange.mock.calls[0]![0]]).toEqual(["C"]);
    const focused = document.activeElement as HTMLElement;
    expect(focused.getAttribute("role")).toBe("treeitem");
    expect(focused.dataset["key"]).toBe("C");
    expect(host.querySelector('[role="tree"]')).not.toBeNull();
    await unmount();
  });

  it("uncontrolled: opens the branch after hydration", async () => {
    const { consoleError, unmount } = await hydrate(<Layers />, (dom) => {
      dom.querySelector('summary[data-key="C"]')!.closest("details")!.open = true;
    });
    expect(consoleError).not.toHaveBeenCalled();
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    expect(keys()).toContain("C1");
    await unmount();
  });

  it("keeps a branch closed before hydration closed (controlled and uncontrolled)", async () => {
    const onExpandedChange = vi.fn();
    const controlled = await hydrate(
      <Layers expandedKeys={["C"]} onExpandedChange={onExpandedChange} />,
      (dom) => {
        dom.querySelector('summary[data-key="C"]')!.closest("details")!.open = false;
      },
    );
    expect(controlled.consoleError).not.toHaveBeenCalled();
    expect([...onExpandedChange.mock.calls[0]![0]]).toEqual([]);
    await controlled.unmount();

    const uncontrolled = await hydrate(<Layers defaultExpandedKeys={["C"]} />, (dom) => {
      dom.querySelector('summary[data-key="C"]')!.closest("details")!.open = false;
    });
    expect(uncontrolled.consoleError).not.toHaveBeenCalled();
    expect(row("C").getAttribute("aria-expanded")).toBe("false");
    expect(keys()).not.toContain("C1");
    await uncontrolled.unmount();
  });

  it("moves focus from a link to the row of the same key", async () => {
    const pages: Layer[] = [
      { id: "home", textValue: "Home", kind: "page", href: "/" },
      { id: "faq", textValue: "FAQ", kind: "page", href: "/faq" },
    ];
    const element = (
      <Tree aria-label="Docs" items={pages}>
        {(page) => (
          <TreeItem id={page.id} href={page.href}>
            <TreeItemLabel>{page.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>
    );
    const { consoleError, unmount } = await hydrate(element, (dom) => {
      dom.querySelectorAll("a")[1]!.focus();
    });
    expect(consoleError).not.toHaveBeenCalled();
    expect((document.activeElement as HTMLElement).dataset["key"]).toBe("faq");
    expect(row("faq").tabIndex).toBe(0);
    await unmount();
  });

  it("reports nothing when the user toggled nothing, even with leaf or unknown expanded keys", async () => {
    const onExpandedChange = vi.fn();
    const { consoleError, unmount } = await hydrate(
      <Layers expandedKeys={["C", "title", "missing"]} onExpandedChange={onExpandedChange} />,
      () => {},
    );
    expect(consoleError).not.toHaveBeenCalled();
    expect(onExpandedChange).not.toHaveBeenCalled();
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    await unmount();
  });
});

describe("rendering after hydration (R1–R6, R9, R11)", () => {
  it("renders a flat tree with levels, sets and state attributes", () => {
    render(<Layers defaultExpandedKeys={["C"]} defaultSelectedKeys={["B"]} disabledKeys={["D"]} />);
    const tree = screen.getByRole("tree", { name: "Layers" });
    expect(tree.hasAttribute("aria-multiselectable")).toBe(false);
    expect(keys()).toEqual(["title", "A", "B", "C", "C1", "C2", "D", "E"]);
    const c1 = row("C1");
    expect([
      c1.getAttribute("aria-level"),
      c1.getAttribute("aria-posinset"),
      c1.getAttribute("aria-setsize"),
    ]).toEqual(["2", "1", "2"]);
    expect(row("E").getAttribute("aria-posinset")).toBe("6");
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    expect(row("C").dataset["state"]).toBe("open");
    expect(row("A").getAttribute("aria-expanded")).toBe("false");
    expect(row("title").hasAttribute("aria-expanded")).toBe(false);
    expect(row("title").hasAttribute("data-state")).toBe(false);
    expect(row("B").getAttribute("aria-selected")).toBe("true");
    expect(row("B").hasAttribute("data-selected")).toBe(true);
    expect(row("A").getAttribute("aria-selected")).toBe("false");
    expect(row("D").hasAttribute("aria-selected")).toBe(false);
    expect(row("D").getAttribute("aria-disabled")).toBe("true");
    expect(row("D").hasAttribute("data-disabled")).toBe(true);
    expect(row("A").hasAttribute("aria-disabled")).toBe(false);
    expect(row("C1").style.getPropertyValue("--uiify-tree-level")).toBe("2");
    expect(row("C1").className).toBe("uiify-tree-item");
  });

  it("sets aria-multiselectable only in multiple mode and no aria-selected in none mode", () => {
    const { unmount } = render(<Layers selectionMode="multiple" />);
    expect(screen.getByRole("tree").getAttribute("aria-multiselectable")).toBe("true");
    unmount();
    render(<Layers selectionMode="none" />);
    expect(
      screen.getAllByRole("treeitem").some((element) => element.hasAttribute("aria-selected")),
    ).toBe(false);
  });

  it("renders collapsed children only after expanding (R6)", () => {
    render(<Layers />);
    expect(keys()).not.toContain("C1");
    fireEvent.click(row("C").querySelector(".uiify-tree-item-indicator")!);
    expect(keys()).toEqual(["title", "A", "B", "C", "C1", "C2", "D", "E"]);
  });

  it("names a row by its label and describes it with metadata and instructions (R11, A7)", () => {
    render(<Layers />);
    const b = row("B");
    const label = b.querySelector(".uiify-tree-item-label")!;
    expect(b.getAttribute("aria-labelledby")).toBe(label.id);
    const [instructions, metadata] = b.getAttribute("aria-describedby")!.split(" ");
    expect(document.getElementById(instructions!)?.textContent).toMatch(/^Press Alt/);
    expect(document.getElementById(metadata!)?.textContent).toBe("section");
    expect(b.getAttribute("draggable")).toBe("true");
    // The pinned title: not draggable, no instructions.
    expect(row("title").hasAttribute("draggable")).toBe(false);
    expect(row("title").getAttribute("aria-describedby")).toBe(
      row("title").querySelector(".uiify-tree-item-metadata")!.id,
    );
  });

  it("omits drag and instructions without onMove", () => {
    render(<Layers reorder={false} />);
    expect(row("B").hasAttribute("draggable")).toBe(false);
    expect(row("B").getAttribute("aria-describedby")).not.toMatch(/instructions/);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("navigates rows keyed by empty and zero strings (R9)", () => {
    const items = [
      { id: "", textValue: "Empty" },
      { id: "0", textValue: "Zero" },
    ];
    render(
      <Tree aria-label="Falsy" items={items}>
        {(item) => (
          <TreeItem id={item.id}>
            <TreeItemLabel>{item.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>,
    );
    act(() => screen.getAllByRole("treeitem")[0]!.focus());
    press("ArrowDown");
    expect((document.activeElement as HTMLElement).dataset["key"]).toBe("0");
    press(" ");
    expect(screen.getAllByRole("treeitem")[1]!.getAttribute("aria-selected")).toBe("true");
  });

  it("throws on duplicate ids (R10)", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <Tree
          aria-label="Dup"
          items={[
            { id: "a", textValue: "a" },
            { id: "a", textValue: "b" },
          ]}
        >
          {(item) => <TreeItem id={item.id} />}
        </Tree>,
      ),
    ).toThrow(/duplicate/);
  });
});

describe("keyboard (K1–K11, acceptance 4)", () => {
  it("puts the Tab stop on the last focused, else the first selected, else the first enabled row (K1)", () => {
    const { unmount } = render(<Layers disabledKeys={["title"]} />);
    expect(row("A").tabIndex).toBe(0);
    expect(row("title").tabIndex).toBe(-1);
    unmount();
    render(<Layers defaultSelectedKeys={["D"]} />);
    expect(row("D").tabIndex).toBe(0);
    focus("B");
    expect(row("B").tabIndex).toBe(0);
    expect(row("D").tabIndex).toBe(-1);
  });

  it("walks rows, expands, collapses and jumps (K2–K6)", () => {
    render(<Layers disabledKeys={["A"]} />);
    focus("B");
    press("ArrowDown");
    expect(document.activeElement).toBe(row("C"));
    press("ArrowRight");
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(row("C"));
    press("ArrowRight");
    expect(document.activeElement).toBe(row("C1"));
    press("ArrowRight");
    expect(document.activeElement).toBe(row("C1"));
    press("ArrowLeft");
    expect(document.activeElement).toBe(row("C"));
    press("ArrowLeft");
    expect(row("C").getAttribute("aria-expanded")).toBe("false");
    press("ArrowLeft");
    expect(document.activeElement).toBe(row("C"));
    press("Home");
    expect(document.activeElement).toBe(row("title"));
    // Disabled A is skipped; no wrap at the ends.
    press("ArrowDown");
    expect(document.activeElement).toBe(row("B"));
    press("ArrowUp");
    press("ArrowUp");
    expect(document.activeElement).toBe(row("title"));
    press("End");
    expect(document.activeElement).toBe(row("E"));
    press("ArrowDown");
    expect(document.activeElement).toBe(row("E"));
  });

  it("expands every sibling branch with * and never collapses (K6)", () => {
    render(
      <Layers initial={[...LAYERS, section("F", [block("F1")])]} defaultExpandedKeys={["F"]} />,
    );
    focus("B");
    press("*");
    expect(keys()).toEqual(["title", "A", "B", "C", "C1", "C2", "D", "E", "F", "F1"]);
    expect(document.activeElement).toBe(row("B"));
  });

  it("mirrors expand and collapse in RTL (K10)", () => {
    render(
      <div dir="rtl">
        <Layers />
      </div>,
    );
    focus("C");
    press("ArrowLeft");
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    press("ArrowRight");
    expect(row("C").getAttribute("aria-expanded")).toBe("false");
  });

  it("follows the dir prop over the DOM", () => {
    render(<Layers dir="rtl" />);
    expect(screen.getByRole("tree").getAttribute("dir")).toBe("rtl");
    focus("C");
    press("ArrowLeft");
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
  });

  it("matches typed text over visible enabled rows (K7)", () => {
    vi.useFakeTimers();
    render(
      <Layers initial={[...LAYERS, section("Dune"), section("Delta")]} disabledKeys={["Dune"]} />,
    );
    focus("B");
    press("d");
    expect(document.activeElement).toBe(row("D"));
    vi.advanceTimersByTime(600);
    // The same letter again cycles, skipping the disabled "Dune".
    press("d");
    expect(document.activeElement).toBe(row("Delta"));
    vi.advanceTimersByTime(600);
    press("c", { ctrlKey: true });
    expect(document.activeElement).toBe(row("Delta"));
    press("c", { altKey: true, code: "KeyC" });
    expect(document.activeElement).toBe(row("Delta"));
    press("PageDown");
    press("t");
    vi.advanceTimersByTime(600);
    expect(document.activeElement).toBe(row("title"));
    // C1 is collapsed, so it is not a candidate.
    press("c");
    expect(document.activeElement).toBe(row("C"));
  });

  it("continues a typed buffer with Space instead of selecting", () => {
    const onSelectionChange = vi.fn();
    render(
      <Layers
        initial={[section("New york"), section("New delhi")]}
        onSelectionChange={onSelectionChange}
      />,
    );
    focus("New york");
    press("n");
    press("e");
    press("w");
    press(" ");
    press("d");
    expect(document.activeElement).toBe(row("New delhi"));
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("ignores IME composition", () => {
    render(<Layers />);
    focus("B");
    press("ArrowDown", { isComposing: true });
    expect(document.activeElement).toBe(row("B"));
  });

  it("Enter follows a link, runs onAction, toggles a branch or selects (K8)", () => {
    const onAction = vi.fn();
    const onSelectionChange = vi.fn();
    const items: Layer[] = [
      { id: "link", textValue: "Link", kind: "page", href: "#here" },
      ...LAYERS,
    ];
    const { unmount } = render(<Layers initial={items} onSelectionChange={onSelectionChange} />);
    const link = row("link").querySelector("a")!;
    expect(link.getAttribute("tabindex")).toBe("-1");
    expect(link.getAttribute("draggable")).toBe("false");
    const clicked = vi.fn((event: Event) => event.preventDefault());
    link.addEventListener("click", clicked);
    focus("link");
    press("Enter");
    expect(clicked).toHaveBeenCalledTimes(1);
    focus("C");
    press("Enter");
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    focus("title");
    press("Enter");
    expect([...onSelectionChange.mock.lastCall![0]]).toEqual(["title"]);
    unmount();
    render(<Layers onAction={onAction} />);
    focus("C");
    press("Enter");
    expect(onAction).toHaveBeenCalledWith("C");
    expect(row("C").getAttribute("aria-expanded")).toBe("false");
  });

  it("Space selects in single mode, toggles in multiple, toggles branches in none (K9)", () => {
    const { unmount } = render(<Layers />);
    focus("B");
    press(" ");
    expect(row("B").getAttribute("aria-selected")).toBe("true");
    press(" ");
    expect(row("B").getAttribute("aria-selected")).toBe("true");
    unmount();
    const multiple = render(<Layers selectionMode="multiple" />);
    focus("B");
    press(" ");
    press(" ");
    expect(row("B").getAttribute("aria-selected")).toBe("false");
    multiple.unmount();
    render(<Layers selectionMode="none" />);
    focus("C");
    press(" ");
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
  });

  it("does not handle keys typed into a control inside a row (K11)", () => {
    render(
      <Tree aria-label="Inputs" items={LAYERS} onMove={() => {}}>
        {(layer) => (
          <TreeItem id={layer.id}>
            <TreeItemLabel>{layer.textValue}</TreeItemLabel>
            <input aria-label={`Rename ${layer.id}`} />
          </TreeItem>
        )}
      </Tree>,
    );
    const input = screen.getByLabelText("Rename B");
    act(() => input.focus());
    const typed = press("d");
    const arrow = press("ArrowDown", { altKey: true });
    expect(document.activeElement).toBe(input);
    expect(typed.defaultPrevented).toBe(false);
    expect(arrow.defaultPrevented).toBe(false);
  });

  it("lets a consumer onKeyDown cancel the tree's handling", () => {
    render(<Layers onKeyDown={(event) => event.preventDefault()} />);
    focus("B");
    press("ArrowDown");
    expect(document.activeElement).toBe(row("B"));
  });
});

describe("selection (S1–S8, acceptance 10)", () => {
  it("click selects; clicking the selected row keeps it (S1)", () => {
    const onSelectionChange = vi.fn();
    render(<Layers onSelectionChange={onSelectionChange} />);
    fireEvent.click(row("B"));
    expect(row("B").getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(row("B"));
    fireEvent.click(row("B"));
    expect(row("B").getAttribute("aria-selected")).toBe("true");
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    fireEvent.click(row("D"));
    expect(row("B").getAttribute("aria-selected")).toBe("false");
  });

  it("multiple: replace, toggle, ranges over enabled rows, keyboard ranges and select all", () => {
    const onSelectionChange = vi.fn();
    render(
      <Layers
        selectionMode="multiple"
        disabledKeys={["B"]}
        onSelectionChange={onSelectionChange}
      />,
    );
    const selected = () =>
      screen
        .getAllByRole("treeitem")
        .filter((element) => element.getAttribute("aria-selected") === "true")
        .map((element) => element.dataset["key"]);
    fireEvent.click(row("A"));
    fireEvent.click(row("D"), { shiftKey: true });
    expect(selected()).toEqual(["A", "C", "D"]);
    fireEvent.click(row("C"), { ctrlKey: true });
    expect(selected()).toEqual(["A", "D"]);
    fireEvent.click(row("C"), { metaKey: true });
    expect(selected()).toEqual(["A", "C", "D"]);
    // Anchor is C now; Shift+↓ from C extends, Shift+↑ shrinks back.
    focus("C");
    press("ArrowDown", { shiftKey: true });
    expect(selected()).toEqual(["C", "D"]);
    press("ArrowDown", { shiftKey: true });
    expect(selected()).toEqual(["C", "D", "E"]);
    press("ArrowUp", { shiftKey: true });
    expect(selected()).toEqual(["C", "D"]);
    press("Home", { shiftKey: true });
    expect(selected()).toEqual(["title", "A", "C"]);
    press("a", { ctrlKey: true });
    expect(selected()).toEqual(["title", "A", "C", "D", "E"]);
    fireEvent.click(row("E"));
    press("a", { metaKey: true });
    expect(selected()).toEqual(["title", "A", "C", "D", "E"]);
    // A new Set per action (S5).
    const sets = onSelectionChange.mock.calls.map(([value]) => value);
    expect(new Set(sets).size).toBe(sets.length);
  });

  it("never selects disabled rows (S8)", () => {
    const onSelectionChange = vi.fn();
    render(<Layers disabledKeys={["B"]} onSelectionChange={onSelectionChange} />);
    fireEvent.click(row("B"));
    act(() => row("B").focus());
    press(" ");
    press("Enter");
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("controlled selection waits for the parent (S6)", () => {
    const onSelectionChange = vi.fn();
    render(<Layers selectedKeys={["A"]} onSelectionChange={onSelectionChange} />);
    fireEvent.click(row("B"));
    expect([...onSelectionChange.mock.calls[0]![0]]).toEqual(["B"]);
    expect(row("A").getAttribute("aria-selected")).toBe("true");
    expect(row("B").getAttribute("aria-selected")).toBe("false");
  });

  it("keeps selection through collapse and expand (S7)", () => {
    render(<Layers defaultExpandedKeys={["C"]} />);
    fireEvent.click(row("C1"));
    const indicator = () => row("C").querySelector(".uiify-tree-item-indicator")!;
    fireEvent.click(indicator());
    fireEvent.click(indicator());
    expect(row("C1").getAttribute("aria-selected")).toBe("true");
  });

  it("selection none: a click toggles a branch", () => {
    render(<Layers selectionMode="none" />);
    fireEvent.click(row("C"));
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
  });
});

describe("expansion (E1–E3)", () => {
  it("indicator click toggles without selecting; row click selects without toggling (E1)", () => {
    render(<Layers />);
    fireEvent.click(row("C").querySelector(".uiify-tree-item-indicator")!);
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    expect(row("C").getAttribute("aria-selected")).toBe("false");
    fireEvent.click(row("C"));
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    expect(row("C").getAttribute("aria-selected")).toBe("true");
  });

  it("double click runs onAction or toggles a branch", () => {
    const onAction = vi.fn();
    const { unmount } = render(<Layers />);
    fireEvent.doubleClick(row("C"));
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    unmount();
    render(<Layers onAction={onAction} />);
    fireEvent.doubleClick(row("C"));
    expect(onAction).toHaveBeenCalledWith("C");
  });

  it("controlled expansion reports a new Set and waits for the parent (E2)", () => {
    const onExpandedChange = vi.fn();
    render(<Layers expandedKeys={[]} onExpandedChange={onExpandedChange} />);
    fireEvent.click(row("C").querySelector(".uiify-tree-item-indicator")!);
    expect([...onExpandedChange.mock.calls[0]![0]]).toEqual(["C"]);
    expect(row("C").getAttribute("aria-expanded")).toBe("false");
  });

  it("disabled branches do not expand (E3)", () => {
    const onExpandedChange = vi.fn();
    render(<Layers disabledKeys={["C"]} onExpandedChange={onExpandedChange} />);
    fireEvent.click(row("C").querySelector(".uiify-tree-item-indicator")!);
    act(() => row("C").focus());
    press("ArrowRight");
    press("Enter");
    expect(onExpandedChange).not.toHaveBeenCalled();
  });
});

describe("keyboard moves (M1–M8, A2–A6, acceptance 5)", () => {
  it("Alt+↓ moves B down with the final index and keeps focus (M1, M5)", async () => {
    const spy = vi.fn();
    render(<Layers spy={spy} />);
    focus("B");
    const event = press("ArrowDown", { altKey: true });
    expect(event.defaultPrevented).toBe(true);
    expect(spy).toHaveBeenCalledWith(["B"], { parentKey: null, index: 3 });
    expect(keys()).toEqual(["title", "A", "C", "B", "D", "E"]);
    expect(document.activeElement).toBe(row("B"));
    await announced("B moved to position 4 of 6");
  });

  it("refuses edges and canMove with an announcement and prevents the default (M2, M6, A4)", async () => {
    const spy = vi.fn();
    render(<Layers spy={spy} />);
    focus("A");
    expect(press("ArrowUp", { altKey: true }).defaultPrevented).toBe(true);
    await announced("A can't move further");
    focus("B");
    expect(press("ArrowLeft", { altKey: true }).defaultPrevented).toBe(true);
    await announced("B can't move further");
    focus("E");
    press("ArrowDown", { altKey: true });
    await announced("E can't move further");
    expect(spy).not.toHaveBeenCalled();
  });

  it("refuses the pinned title with notMovable (acceptance 5)", async () => {
    const spy = vi.fn();
    render(<Layers spy={spy} />);
    focus("title");
    expect(press("ArrowDown", { altKey: true }).defaultPrevented).toBe(true);
    await announced("Title can't be moved");
    expect(spy).not.toHaveBeenCalled();
  });

  it("indents into the previous sibling and outdents after the parent (M3)", async () => {
    const spy = vi.fn();
    render(<Layers spy={spy} />);
    focus("D");
    press("ArrowRight", { altKey: true });
    expect(spy).toHaveBeenLastCalledWith(["D"], { parentKey: "C", index: 2 });
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    expect(keys()).toEqual(["title", "A", "B", "C", "C1", "C2", "D", "E"]);
    expect(document.activeElement).toBe(row("D"));
    await announced("D moved to position 3 of 3 in C");
    press("ArrowLeft", { altKey: true });
    expect(spy).toHaveBeenLastCalledWith(["D"], { parentKey: null, index: 4 });
    expect(document.activeElement).toBe(row("D"));
    await announced("D moved to position 5 of 6");
  });

  it("mirrors Alt+←/→ in RTL (M4)", () => {
    const spy = vi.fn();
    render(<Layers spy={spy} dir="rtl" />);
    focus("D");
    press("ArrowLeft", { altKey: true });
    expect(spy).toHaveBeenLastCalledWith(["D"], { parentKey: "C", index: 2 });
  });

  it("refuses moves into a parent that cannot hold children and never moves disabled rows (M7, M8)", async () => {
    const spy = vi.fn();
    render(<Layers spy={spy} defaultExpandedKeys={["C"]} disabledKeys={["A"]} />);
    focus("C2");
    press("ArrowRight", { altKey: true });
    await announced("C2 can't move further");
    const actions = createRef<TreeActions>();
    cleanup();
    render(<Layers spy={spy} actionsRef={actions} disabledKeys={["A"]} />);
    expect(actions.current?.move("A", "down")).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it("onMove returning false announces nothing", async () => {
    render(
      <Tree aria-label="Refuse" items={LAYERS} onMove={() => false}>
        {(layer) => rowContent(layer)}
      </Tree>,
    );
    focus("B");
    press("ArrowDown", { altKey: true });
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(status().textContent).toBe("");
  });

  it("announces identical text again by clearing the region first (A5)", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const flush = () => act(() => frames.splice(0).forEach((callback) => callback(0)));
    render(<Layers />);
    focus("E");
    press("ArrowDown", { altKey: true });
    flush();
    expect(status().textContent).toBe("E can't move further");
    press("ArrowDown", { altKey: true });
    expect(status().textContent).toBe("");
    flush();
    expect(status().textContent).toBe("E can't move further");
  });

  it("clears the announcement after 7 seconds", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame"] });
    render(<Layers />);
    focus("B");
    press("ArrowDown", { altKey: true });
    act(() => vi.advanceTimersByTime(20));
    expect(status().textContent).toBe("B moved to position 4 of 6");
    act(() => vi.advanceTimersByTime(7000));
    expect(status().textContent).toBe("");
  });

  it("formats labels and digits with labels and locale (A6)", async () => {
    render(
      <Layers
        locale="ar-EG"
        labels={{ movedToRoot: "{name} → {position}/{count}", cannotMove: "لا يمكن نقل {name}" }}
      />,
    );
    focus("B");
    press("ArrowDown", { altKey: true });
    await announced("B → ٤/٦");
    focus("E");
    press("ArrowDown", { altKey: true });
    await announced("لا يمكن نقل E");
  });

  it("actionsRef.move runs the same path as the chords", async () => {
    const spy = vi.fn();
    const actions = createRef<TreeActions>();
    render(<Layers spy={spy} actionsRef={actions} />);
    let moved: boolean | undefined;
    act(() => {
      moved = actions.current?.move("B", "down");
    });
    expect(moved).toBe(true);
    expect(spy).toHaveBeenCalledWith(["B"], { parentKey: null, index: 3 });
    await announced("B moved to position 4 of 6");
    act(() => {
      moved = actions.current?.move("title", "down");
    });
    expect(moved).toBe(false);
    await announced("Title can't be moved");
  });
});

describe("focus (F1, F3, acceptance 9 and 15)", () => {
  function Deletable(): ReactElement {
    const [items, setItems] = useState<readonly Layer[]>(LAYERS);
    const remove = (key: string) => {
      const prune = (list: readonly Layer[]): Layer[] =>
        list
          .filter((entry) => entry.id !== key)
          .map((entry) => (entry.children ? { ...entry, children: prune(entry.children) } : entry));
      setItems(prune);
    };
    return (
      <>
        <Tree aria-label="Layers" items={items} defaultExpandedKeys={["C"]}>
          {(layer) => rowContent(layer)}
        </Tree>
        {["C1", "C2", "E"].map((key) => (
          <button key={key} type="button" onClick={() => remove(key)}>
            {`delete ${key}`}
          </button>
        ))}
      </>
    );
  }
  Deletable.displayName = "Deletable";

  it("moves focus to the sibling at the position, the parent, or the previous sibling", () => {
    render(<Deletable />);
    const remove = (key: string) =>
      act(() => (screen.getByText(`delete ${key}`) as HTMLButtonElement).click());
    focus("C1");
    remove("C1");
    expect(document.activeElement).toBe(row("C2"));
    remove("C2");
    expect(document.activeElement).toBe(row("C"));
    focus("E");
    remove("E");
    expect(document.activeElement).toBe(row("D"));
  });

  it("does not steal focus from outside the tree", () => {
    render(<Deletable />);
    focus("C1");
    const button = screen.getByText("delete C1") as HTMLButtonElement;
    act(() => button.focus());
    act(() => button.click());
    expect(document.activeElement).toBe(button);
  });

  it("actionsRef.focus focuses visible rows only (F3)", () => {
    const actions = createRef<TreeActions>();
    render(<Layers actionsRef={actions} />);
    act(() => actions.current?.focus("D"));
    expect(document.activeElement).toBe(row("D"));
    act(() => actions.current?.focus("C1"));
    expect(document.activeElement).toBe(row("D"));
  });

  /** The brief's "layers-line-keys" fixture: keys follow the position, re-keyed on every move. */
  function LineKeys(): ReactElement {
    const [names, setNames] = useState(["Title", "A", "B", "C", "D", "E"]);
    const actions = useRef<TreeActions>(null);
    const items = names.map((name, line) => ({ id: `line-${line}`, textValue: name }));
    return (
      <Tree
        aria-label="Layers"
        items={items}
        actionsRef={actions}
        onMove={(moved, { index }) => {
          const name = items.find((item) => item.id === moved[0])!.textValue;
          const next = names.filter((entry) => entry !== name);
          next.splice(index, 0, name);
          setNames(next);
          actions.current?.focus(`line-${index}`);
        }}
      >
        {(item) => (
          <TreeItem id={item.id}>
            <TreeItemLabel>{item.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>
    );
  }
  LineKeys.displayName = "LineKeys";

  it("a focus request made in onMove wins over the move and delete rules (acceptance 15)", async () => {
    render(<LineKeys />);
    focus("line-2");
    press("ArrowDown", { altKey: true });
    const focused = document.activeElement as HTMLElement;
    expect(focused.dataset["key"]).toBe("line-3");
    expect(focused.textContent).toBe("B");
    await announced("B moved to position 4 of 6");
  });
});

describe("drag and drop (D1–D10, acceptance 6)", () => {
  const ROW = 32;
  const INDENT = 16;
  const dataTransfer = () => ({
    setData: vi.fn(),
    effectAllowed: "",
    dropEffect: "",
  });
  /** Lays rows out 32 px tall in visible order; the list is 256 px wide. */
  const layout = () => {
    screen.getAllByRole("treeitem").forEach((element, position) => {
      element.getBoundingClientRect = () =>
        ({
          top: position * ROW,
          bottom: (position + 1) * ROW,
          height: ROW,
          left: 0,
          right: 256,
          width: 256,
        }) as DOMRect;
    });
  };
  const drag = (
    type: "dragStart" | "dragOver" | "drop" | "dragEnd" | "dragLeave",
    target: Element,
    init: { x?: number; y?: number; transfer?: object; related?: Element | null } = {},
  ) => {
    const event = createEvent[type](target, { dataTransfer: init.transfer ?? dataTransfer() });
    Object.defineProperties(event, {
      clientX: { value: init.x ?? 100 },
      clientY: { value: init.y ?? 0 },
      relatedTarget: { value: init.related ?? null },
    });
    act(() => {
      fireEvent(target, event);
    });
    return event;
  };
  /** Pointer at a fraction of the row's height. */
  const over = (name: string, fraction: number, x = 100) => {
    layout();
    const position = screen.getAllByRole("treeitem").indexOf(row(name));
    return drag("dragOver", row(name), { x, y: position * ROW + fraction * ROW });
  };
  const start = (name: string) => {
    const transfer = dataTransfer();
    drag("dragStart", row(name), { transfer });
    return transfer;
  };
  const renderLayers = (props: LayersProps = {}) => {
    const result = render(<Layers {...props} />);
    screen.getByRole("tree").style.setProperty("--uiify-tree-indent", `${INDENT}px`);
    return result;
  };

  it("drags the row before B from its top quarter (D2, D8)", async () => {
    const spy = vi.fn();
    renderLayers({ spy });
    const transfer = start("E");
    expect(transfer.effectAllowed).toBe("move");
    expect(transfer.setData).toHaveBeenCalledWith("text/plain", "E");
    expect(screen.getByRole("tree").hasAttribute("data-dragging")).toBe(true);
    expect(row("E").hasAttribute("data-dragging")).toBe(true);
    const event = over("B", 0.1);
    expect(event.defaultPrevented).toBe(true);
    expect(row("B").dataset["dropPosition"]).toBe("before");
    drag("drop", row("B"));
    expect(spy).toHaveBeenCalledWith(["E"], { parentKey: null, index: 2 });
    expect(keys()).toEqual(["title", "A", "E", "B", "C", "D"]);
    expect(document.querySelector("[data-drop-position], [data-dragging]")).toBeNull();
    await announced("E moved to position 3 of 6");
  });

  it("drops inside a collapsed branch at its end and halves leaves (D2)", () => {
    const spy = vi.fn();
    renderLayers({ spy });
    start("E");
    over("C", 0.5);
    expect(row("C").dataset["dropPosition"]).toBe("inside");
    over("title", 0.4);
    // Before the title is refused by canMove: nothing shown.
    expect(row("title").hasAttribute("data-drop-position")).toBe(false);
    over("title", 0.6);
    expect(row("title").dataset["dropPosition"]).toBe("after");
    expect(document.querySelectorAll("[data-drop-position]")).toHaveLength(1);
    over("C", 0.5);
    drag("drop", row("C"));
    expect(spy).toHaveBeenCalledWith(["E"], { parentKey: "C", index: 2 });
  });

  it("expands a collapsed branch after hovering inside for 800 ms (D6)", () => {
    vi.useFakeTimers();
    renderLayers();
    start("E");
    over("C", 0.5);
    act(() => vi.advanceTimersByTime(700));
    over("B", 0.5);
    over("C", 0.5);
    act(() => vi.advanceTimersByTime(700));
    expect(row("C").getAttribute("aria-expanded")).toBe("false");
    act(() => vi.advanceTimersByTime(100));
    expect(row("C").getAttribute("aria-expanded")).toBe("true");
    drag("dragEnd", row("E"));
  });

  it("treats after an expanded branch as before its first child (D3)", () => {
    const spy = vi.fn();
    renderLayers({ spy, defaultExpandedKeys: ["C"] });
    start("E");
    over("C", 0.9);
    expect(row("C").hasAttribute("data-drop-position")).toBe(false);
    expect(row("C1").dataset["dropPosition"]).toBe("before");
    drag("drop", row("C"));
    expect(spy).toHaveBeenCalledWith(["E"], { parentKey: "C", index: 0 });
  });

  it("picks the depth below the last child from the inline offset (D4)", () => {
    const spy = vi.fn();
    renderLayers({ spy, defaultExpandedKeys: ["C"] });
    start("E");
    // C2's content starts at 2 × 16 px; one indent to the left (16–31 px) is level 1.
    over("C2", 0.9, 20);
    expect(row("C2").dataset["dropPosition"]).toBe("after");
    expect(row("C2").style.getPropertyValue("--uiify-tree-drop-level")).toBe("1");
    over("C2", 0.9, 200);
    expect(row("C2").style.getPropertyValue("--uiify-tree-drop-level")).toBe("");
    over("C2", 0.9, 20);
    drag("drop", row("C2"));
    expect(spy).toHaveBeenCalledWith(["E"], { parentKey: null, index: 4 });
  });

  it("measures the depth from the right in RTL (D4)", () => {
    const spy = vi.fn();
    renderLayers({ spy, defaultExpandedKeys: ["C"], dir: "rtl" });
    start("E");
    over("C2", 0.9, 256 - 20);
    expect(row("C2").style.getPropertyValue("--uiify-tree-drop-level")).toBe("1");
    drag("drop", row("C2"));
    expect(spy).toHaveBeenCalledWith(["E"], { parentKey: null, index: 4 });
  });

  it("shows nothing over the dragged subtree and refuses the drop (D5)", () => {
    const spy = vi.fn();
    const canMove = vi.fn(() => true);
    renderLayers({ spy, defaultExpandedKeys: ["C"], canMove });
    start("C");
    expect(row("C1").hasAttribute("data-dragging")).toBe(true);
    const event = over("C1", 0.5);
    expect(event.defaultPrevented).toBe(false);
    expect(
      (event as unknown as { dataTransfer: { dropEffect: string } }).dataTransfer.dropEffect,
    ).toBe("none");
    expect(document.querySelector("[data-drop-position]")).toBeNull();
    // canMove runs once per new target.
    over("B", 0.1);
    over("B", 0.15);
    expect(canMove).toHaveBeenCalledTimes(1);
    drag("dragEnd", row("C"));
    expect(spy).not.toHaveBeenCalled();
    expect(document.querySelector("[data-dragging]")).toBeNull();
  });

  it("drags every selected row in tree order, minus descendants (D1)", () => {
    const spy = vi.fn();
    renderLayers({ spy, selectionMode: "multiple", defaultExpandedKeys: ["C"] });
    fireEvent.click(row("D"));
    fireEvent.click(row("A"), { metaKey: true });
    fireEvent.click(row("C"), { ctrlKey: true });
    fireEvent.click(row("C1"), { ctrlKey: true });
    const transfer = start("D");
    expect(transfer.setData).toHaveBeenCalledWith("text/plain", "A\nC\nD");
    over("E", 0.9);
    drag("drop", row("E"));
    expect(spy).toHaveBeenCalledWith(["A", "C", "D"], { parentKey: null, index: 3 });
  });

  it("drags A and D below E (acceptance 6, layers-multiple)", async () => {
    const spy = vi.fn();
    renderLayers({ spy, selectionMode: "multiple" });
    fireEvent.click(row("A"));
    fireEvent.click(row("D"), { ctrlKey: true });
    start("D");
    over("E", 0.9);
    drag("drop", row("E"));
    expect(spy).toHaveBeenCalledWith(["A", "D"], { parentKey: null, index: 4 });
    await announced("2 items moved to position 5");
  });

  it("drags an unselected row alone and keeps the selection (D1)", () => {
    const spy = vi.fn();
    renderLayers({ spy, selectionMode: "multiple" });
    fireEvent.click(row("A"));
    start("D");
    over("E", 0.9);
    drag("drop", row("E"));
    expect(spy).toHaveBeenCalledWith(["D"], { parentKey: null, index: 5 });
    expect(row("A").getAttribute("aria-selected")).toBe("true");
  });

  it("does not start a drag from the pinned or a disabled row", () => {
    renderLayers({ disabledKeys: ["B"] });
    const pinned = drag("dragStart", row("title"));
    expect(screen.getByRole("tree").hasAttribute("data-dragging")).toBe(false);
    expect(pinned.defaultPrevented).toBe(false);
    drag("dragStart", row("B"));
    expect(screen.getByRole("tree").hasAttribute("data-dragging")).toBe(false);
  });

  it("clears the indicator when the pointer leaves and calls nothing on cancel (D8, D9)", () => {
    const spy = vi.fn();
    renderLayers({ spy });
    start("E");
    over("B", 0.1);
    drag("dragLeave", row("B"), { related: row("C") });
    expect(row("B").dataset["dropPosition"]).toBe("before");
    drag("dragLeave", screen.getByRole("tree"), { related: document.body });
    expect(document.querySelector("[data-drop-position]")).toBeNull();
    drag("dragEnd", row("E"));
    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByRole("tree").hasAttribute("data-dragging")).toBe(false);
  });

  it("drags a link row as a row (its anchor does not drag)", () => {
    const spy = vi.fn();
    renderLayers({
      spy,
      initial: [...LAYERS, { id: "faq", textValue: "FAQ", kind: "page", href: "/faq" }],
    });
    expect(row("faq").querySelector("a")?.getAttribute("draggable")).toBe("false");
    start("faq");
    over("A", 0.1);
    drag("drop", row("A"));
    expect(spy).toHaveBeenCalledWith(["faq"], { parentKey: null, index: 1 });
  });

  it("auto-scrolls the nearest scrolling panel near its edges (D7)", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    render(
      <div data-testid="panel" style={{ overflowY: "auto" }}>
        <Layers />
      </div>,
    );
    const panel = screen.getByTestId("panel");
    Object.defineProperties(panel, { scrollHeight: { value: 400 }, clientHeight: { value: 160 } });
    panel.getBoundingClientRect = () => ({ top: 0, bottom: 160 }) as DOMRect;
    const scrollBy = vi.fn();
    panel.scrollBy = scrollBy as unknown as typeof panel.scrollBy;
    start("B");
    over("E", 0.95);
    expect(frames).toHaveLength(1);
    act(() => frames.shift()!(0));
    expect(scrollBy).toHaveBeenCalledWith(0, expect.any(Number));
    expect(scrollBy.mock.calls[0]![1]).toBeGreaterThan(0);
    drag("dragEnd", row("B"));
    act(() => frames.shift()?.(0));
    expect(scrollBy).toHaveBeenCalledTimes(1);
  });

  it("shows no mark for a drop that changes nothing or lands on a moved row", () => {
    const spy = vi.fn();
    renderLayers({ spy, selectionMode: "multiple", defaultExpandedKeys: ["C"] });
    start("E");
    // Before E itself, and before D's next sibling (E): both leave E where it is.
    expect(over("E", 0.1).defaultPrevented).toBe(false);
    expect(over("E", 0.9).defaultPrevented).toBe(false);
    drag("dragEnd", row("E"));
    start("B");
    // Before C is B's own place.
    expect(over("C", 0.1).defaultPrevented).toBe(false);
    expect(document.querySelector("[data-drop-position]")).toBeNull();
    drag("dragEnd", row("B"));
    // Dragging C2 over itself, even one level up, is refused.
    start("C2");
    over("C2", 0.9, 20);
    expect(document.querySelector("[data-drop-position]")).toBeNull();
    drag("drop", row("C2"));
    expect(spy).not.toHaveBeenCalled();
    expect(status().textContent).toBe("");
  });

  it("does not carry a pinned row hidden in a collapsed branch in a multi-drag", () => {
    const spy = vi.fn();
    render(
      <Tree
        aria-label="Pinned"
        items={LAYERS}
        selectionMode="multiple"
        defaultSelectedKeys={["A", "C1", "D"]}
        onMove={(moved, target) => spy(moved, target)}
      >
        {(layer) => rowContent(layer, layer.id !== "C1")}
      </Tree>,
    );
    screen.getByRole("tree").style.setProperty("--uiify-tree-indent", `${INDENT}px`);
    const transfer = start("D");
    expect(transfer.setData).toHaveBeenCalledWith("text/plain", "A\nD");
    over("E", 0.9);
    drag("drop", row("E"));
    expect(spy).toHaveBeenCalledWith(["A", "D"], { parentKey: null, index: 4 });
  });
});

describe("movable, Tab stop and development checks", () => {
  it("refuses actionsRef.move on a pinned row inside a collapsed branch", async () => {
    const spy = vi.fn();
    const actions = createRef<TreeActions>();
    render(
      <Tree aria-label="Pinned" items={LAYERS} actionsRef={actions} onMove={spy}>
        {(layer) => rowContent(layer, layer.id !== "C1")}
      </Tree>,
    );
    let moved: boolean | undefined;
    act(() => {
      moved = actions.current?.move("C1", "down");
    });
    expect(moved).toBe(false);
    expect(spy).not.toHaveBeenCalled();
    await announced("C1 can't be moved");
  });

  it("keeps keyboard moves when a consumer turns native dragging off", () => {
    const spy = vi.fn();
    render(
      <Tree aria-label="No drag" items={LAYERS} onMove={spy}>
        {(layer) => (
          <TreeItem id={layer.id} draggable={false}>
            <TreeItemLabel>{layer.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>,
    );
    expect(row("B").getAttribute("draggable")).toBe("false");
    focus("B");
    press("ArrowDown", { altKey: true });
    expect(spy).toHaveBeenCalledWith(["B"], { parentKey: null, index: 3 });
  });

  it("never makes a disabled row the Tab stop and keeps exactly one stop", () => {
    const tabStops = () =>
      screen
        .getAllByRole("treeitem")
        .filter((element) => element.tabIndex === 0)
        .map((element) => element.dataset["key"]);
    const { rerender } = render(<Layers disabledKeys={["D"]} />);
    focus("B");
    expect(tabStops()).toEqual(["B"]);
    // A pointer can still focus a disabled row; it does not take the Tab stop.
    focus("D");
    expect(tabStops()).toEqual(["B"]);
    focus("C");
    expect(tabStops()).toEqual(["C"]);
    // Disabling the stop row moves the stop to the first enabled row, nowhere else.
    rerender(<Layers disabledKeys={["C"]} />);
    expect(tabStops()).toEqual(["title"]);
  });

  it("keeps a disabled link row from navigating", () => {
    const items: Layer[] = [{ id: "link", textValue: "Link", kind: "page", href: "#away" }];
    render(<Layers initial={items} disabledKeys={["link"]} />);
    const link = row("link").querySelector("a")!;
    const event = createEvent.click(link);
    act(() => {
      fireEvent(link, event);
    });
    expect(event.defaultPrevented).toBe(true);
  });

  it("warns in development when the tree has no name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { unmount } = render(<Tree items={LAYERS}>{(layer) => rowContent(layer)}</Tree>);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/aria-label or aria-labelledby/));
    unmount();
    warn.mockClear();
    render(<Layers />);
    expect(warn).not.toHaveBeenCalled();
  });
});
