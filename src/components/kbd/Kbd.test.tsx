import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { DropdownMenuShortcut } from "../dropdown-menu/index.js";
import { Kbd, KbdGroup } from "./Kbd.js";

/** Parse server HTML so attribute order and the hidden style's serialization do not matter. */
function parse(html: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = html;
  return host;
}

/** The accessible name jsdom computes for the only element with this role. */
function nameOf(role: string): string {
  let name = "";
  screen.getByRole(role, {
    name: (computed) => {
      name = computed;
      return true;
    },
  });
  return name;
}

const squash = (value: string) => value.replace(/\s+/g, "");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Kbd", () => {
  it("A1 renders a word key as one bare kbd on the server", () => {
    const error = vi.spyOn(console, "error");
    expect(renderToStaticMarkup(<Kbd>Esc</Kbd>)).toBe('<kbd class="uiify-kbd">Esc</kbd>');
    expect(error).not.toHaveBeenCalled();
  });

  it("A1 renders a labelled combination with the glyph hidden and the name visually hidden", () => {
    const error = vi.spyOn(console, "error");
    const html = renderToStaticMarkup(
      <KbdGroup>
        <Kbd label="Command">⌘</Kbd>+<Kbd>K</Kbd>
      </KbdGroup>,
    );
    expect(error).not.toHaveBeenCalled();
    // The hidden span's inline style is VisuallyHidden's; everything else is exact.
    expect(html.replace(/ style="[^"]*"/, "")).toBe(
      '<kbd class="uiify-kbd-group"><kbd class="uiify-kbd">' +
        '<span aria-hidden="true" class="uiify-kbd-symbol">⌘</span>' +
        '<span class="uiify-kbd-label">Command</span></kbd>+<kbd class="uiify-kbd">K</kbd></kbd>',
    );

    const group = parse(html).firstElementChild as HTMLElement;
    const label = group.querySelector(".uiify-kbd-label") as HTMLElement;
    expect(label.style.position).toBe("absolute");
    expect(label.style.clipPath).toBe("inset(50%)");
    expect(group.querySelector(".uiify-kbd-symbol")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("writes no ARIA naming, role, title, dir or shortcut attributes", () => {
    const host = parse(
      renderToStaticMarkup(
        <KbdGroup>
          <Kbd label="Shift">⇧</Kbd>
          <Kbd>1</Kbd>
        </KbdGroup>,
      ),
    );
    for (const attribute of ["aria-label", "title", "role", "dir", "aria-keyshortcuts"]) {
      expect(host.querySelector(`[${attribute}]`), attribute).toBeNull();
    }
  });

  it("A2 composes the class and forwards style, id, data, handlers and ref", () => {
    const ref = { current: null as HTMLElement | null };
    const onClick = vi.fn();
    render(
      <Kbd
        ref={ref}
        id="save-key"
        className="extra"
        style={{ color: "red" }}
        data-x="kept"
        onClick={onClick}
      >
        S
      </Kbd>,
    );
    const key = screen.getByText("S");
    expect(key.tagName).toBe("KBD");
    expect(key.className).toBe("uiify-kbd extra");
    expect(key.id).toBe("save-key");
    expect(key.style.color).toBe("red");
    expect(key.dataset["x"]).toBe("kept");
    expect(ref.current).toBe(key);
    key.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("A2 renders another tag through as and render", () => {
    const { container } = render(
      <>
        <Kbd as="span">Esc</Kbd>
        <KbdGroup render={(props) => <span {...props} data-rendered="" />}>
          <Kbd>K</Kbd>
        </KbdGroup>
      </>,
    );
    const span = container.querySelector("span.uiify-kbd");
    expect(span?.textContent).toBe("Esc");
    const group = container.querySelector("span.uiify-kbd-group[data-rendered]");
    expect(group?.querySelector("kbd.uiify-kbd")?.textContent).toBe("K");
  });

  it("A2 forwards slot props to the generated spans; consumer values win", () => {
    const symbolRef = { current: null as HTMLSpanElement | null };
    const { container } = render(
      <Kbd
        label="Command"
        slotProps={{
          symbol: { className: "glyph", ref: symbolRef, "aria-hidden": false },
          label: { id: "command-name", className: "name", style: { color: "red" } },
        }}
      >
        ⌘
      </Kbd>,
    );
    const symbol = container.querySelector(".uiify-kbd-symbol") as HTMLElement;
    const label = container.querySelector(".uiify-kbd-label") as HTMLElement;
    expect(symbol.className).toBe("uiify-kbd-symbol glyph");
    expect(symbol.getAttribute("aria-hidden")).toBe("false");
    expect(symbolRef.current).toBe(symbol);
    expect(label.id).toBe("command-name");
    expect(label.className).toBe("uiify-kbd-label name");
    expect(label.style.color).toBe("red");
    // VisuallyHidden's own style still applies under the consumer's.
    expect(label.style.position).toBe("absolute");
  });

  it("A4 without a label (or with an empty one) renders the children as they are", () => {
    for (const element of [
      <Kbd key="none">Ctrl</Kbd>,
      <Kbd key="empty" label="">
        Ctrl
      </Kbd>,
    ]) {
      expect(renderToStaticMarkup(element)).toBe('<kbd class="uiify-kbd">Ctrl</kbd>');
    }
  });

  it("A4 names a symbol key by its label, not its glyph", () => {
    render(
      <button type="button">
        Zoom in{" "}
        <KbdGroup>
          <Kbd label="Command">⌘</Kbd>+<Kbd>=</Kbd>
        </KbdGroup>
      </button>,
    );
    const name = nameOf("button");
    // jsdom has no recipe CSS, so spaces around inline-block keys are not computed.
    expect(squash(name)).toBe(squash("Zoom in Command + ="));
    expect(name).toContain("Command");
    expect(name).not.toContain("⌘");
    expect(screen.getByText("⌘").getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("Command").closest("[aria-hidden]")).toBeNull();
    expect(document.querySelector("[aria-label], [title]")).toBeNull();
  });

  it("A5 reads a sequence with its text in order", () => {
    render(
      <button type="button">
        Go to issues{" "}
        <KbdGroup>
          <Kbd>G</Kbd> then <Kbd>I</Kbd>
        </KbdGroup>
      </button>,
    );
    expect(nameOf("button")).toBe("Go to issues G then I");
  });

  it("A6 keeps a plus key distinct from the plus separator", () => {
    render(
      <button type="button">
        <KbdGroup>
          <Kbd label="Command">⌘</Kbd>+<Kbd label="Plus">+</Kbd>
        </KbdGroup>
      </button>,
    );
    expect(squash(nameOf("button"))).toBe("Command+Plus");
  });
});

describe("KbdGroup", () => {
  it("A3 nests key kbds in one outer kbd and keeps separators as text nodes in order", () => {
    const group = parse(
      renderToStaticMarkup(
        <KbdGroup className="extra">
          <Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd> then <Kbd>K</Kbd>
        </KbdGroup>,
      ),
    ).firstElementChild as HTMLElement;
    expect(group.tagName).toBe("KBD");
    expect(group.className).toBe("uiify-kbd-group extra");
    expect([...group.children].map((key) => `${key.tagName}.${key.className}`)).toEqual([
      "KBD.uiify-kbd",
      "KBD.uiify-kbd",
      "KBD.uiify-kbd",
    ]);
    expect(
      [...group.childNodes].map((node) =>
        node.nodeType === Node.TEXT_NODE ? `text:${node.textContent}` : node.textContent,
      ),
    ).toEqual(["Ctrl", "text:+", "Shift", "text: then ", "K"]);
  });

  it("A13 composes inside DropdownMenuShortcut as a span wrapper", () => {
    const html = renderToStaticMarkup(
      <DropdownMenuShortcut as="span">
        <KbdGroup>
          <Kbd label="Command">⌘</Kbd>
          <Kbd>=</Kbd>
        </KbdGroup>
      </DropdownMenuShortcut>,
    );
    const host = parse(html);
    expect(
      host.querySelectorAll("span.uiify-menu-shortcut > kbd.uiify-kbd-group > kbd.uiify-kbd"),
    ).toHaveLength(2);
    expect(host.querySelector("kbd kbd kbd")).toBeNull();
    // The wrapper keeps the layout margin; the forced-LTR group gets none of the menu classes.
    expect(host.querySelector(".uiify-kbd-group")?.className).toBe("uiify-kbd-group");
  });
});

describe("Kbd Tier 0 contract", () => {
  const folder = import.meta.dirname;
  const sources = readdirSync(folder)
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .map((file) => [file, readFileSync(resolve(folder, file), "utf8")] as const);

  it("A12 has no client directive, React hooks or context", () => {
    expect(sources.length).toBeGreaterThan(0);
    for (const [file, source] of sources) {
      expect(source, file).not.toMatch(/["']use client["']/);
      expect(source, file).not.toMatch(/\buse(?!RenderElement\b)[A-Z]\w*\s*\(/);
      expect(source, file).not.toMatch(/createContext|useContext/);
    }
  });

  it("keeps press order in RTL with a behavior rule that yields to a consumer dir", () => {
    const behavior = readFileSync(resolve(folder, "../behavior.css"), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ");
    expect(behavior).toContain(
      ".uiify-kbd-group:not([dir]) { direction: ltr; unicode-bidi: isolate; }",
    );
  });
});
