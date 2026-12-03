import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "../../test-utils/ssr.js";
import { Chip, ChipRemove } from "../Chip.js";
import { ChipGroup } from "../ChipGroup.js";
import { ChipGroupClient } from "./ChipGroupClient.js";

interface ListProps {
  readonly initial: readonly string[];
  readonly clearAll?: boolean;
  readonly linkLabels?: boolean;
  readonly focusableGroup?: boolean;
  /** Hands the removal to the test, to model a server round trip. */
  readonly defer?: (remove: () => void) => void;
}

function List({ initial, clearAll, linkLabels, focusableGroup = true, defer }: ListProps) {
  const [names, setNames] = useState(initial);
  const drop = (name: string) => {
    const remove = () => setNames((current) => current.filter((entry) => entry !== name));
    if (defer) defer(remove);
    else remove();
  };
  return (
    <>
      <ChipGroupClient aria-label="Chips" {...(focusableGroup ? { tabIndex: -1 } : {})}>
        {names.map((name) => (
          <Chip key={name}>
            {linkLabels ? <a href={`#${name}`}>{name}</a> : name}
            <ChipRemove label={name} onClick={() => drop(name)} />
          </Chip>
        ))}
        {clearAll ? <button type="button">Clear all</button> : null}
      </ChipGroupClient>
      <input aria-label="Elsewhere" />
      <p>Page text</p>
    </>
  );
}
List.displayName = "List";

const removeButton = (name: string) => screen.getByRole("button", { name: `Remove ${name}` });

/** Keyboard-like activation: focus the control, then click it, then let the observer run. */
async function activate(element: HTMLElement) {
  await act(async () => {
    element.focus();
    fireEvent.click(element);
  });
}

describe("ChipGroupClient", () => {
  it("renders the same markup as ChipGroup", () => {
    const children = [
      <Chip key="a">A</Chip>,
      <a key="clear" href="#x">
        Clear all
      </a>,
    ];
    expect(renderToString(<ChipGroupClient id="g">{children}</ChipGroupClient>)).toBe(
      renderToString(<ChipGroup id="g">{children}</ChipGroup>),
    );
  });

  it("focuses the remove control now at the removed index", async () => {
    render(<List initial={["A", "B", "C"]} />);
    await activate(removeButton("B"));
    expect(document.activeElement).toBe(removeButton("C"));
  });

  it("falls back to the previous item when the last chip is removed", async () => {
    render(<List initial={["A", "B", "C"]} />);
    await activate(removeButton("C"));
    expect(document.activeElement).toBe(removeButton("B"));
  });

  it("focuses a trailing Clear all child when the last chip goes", async () => {
    render(<List initial={["A", "B"]} clearAll />);
    await activate(removeButton("B"));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Clear all" }));
  });

  it("prefers the remove control over a link label in the same item", async () => {
    render(<List initial={["A", "B", "C"]} linkLabels />);
    await activate(removeButton("B"));
    expect(document.activeElement).toBe(removeButton("C"));
  });

  it("focuses the group root when no item is left", async () => {
    render(<List initial={["A"]} />);
    await activate(removeButton("A"));
    expect(document.activeElement).toBe(screen.getByRole("list", { name: "Chips" }));
  });

  it("leaves focus alone when the empty group is not focusable", async () => {
    render(<List initial={["A"]} focusableGroup={false} />);
    await activate(removeButton("A"));
    expect(document.activeElement).toBe(document.body);
  });

  it("restores focus after a deferred removal, also from the group root", async () => {
    let remove = () => {};
    render(<List initial={["A", "B"]} defer={(run) => (remove = run)} />);
    await activate(removeButton("A"));
    await act(async () => {
      screen.getByRole("list", { name: "Chips" }).focus();
      remove();
    });
    expect(document.activeElement).toBe(removeButton("B"));
  });

  it("does not move focus the user put elsewhere before the unmount", async () => {
    let remove = () => {};
    render(<List initial={["A", "B"]} defer={(run) => (remove = run)} />);
    await activate(removeButton("A"));
    const elsewhere = screen.getByRole("textbox", { name: "Elsewhere" });
    await act(async () => {
      elsewhere.focus();
      remove();
    });
    expect(document.activeElement).toBe(elsewhere);
  });

  it("forgets the removal after a pointer press outside the group", async () => {
    let remove = () => {};
    render(<List initial={["A", "B"]} defer={(run) => (remove = run)} />);
    await activate(removeButton("A"));
    await act(async () => {
      fireEvent.pointerDown(screen.getByText("Page text"));
      (document.activeElement as HTMLElement).blur();
      remove();
    });
    expect(document.activeElement).toBe(document.body);
  });

  it("records the removal although the remove link prevents the default action", async () => {
    function Routed() {
      const [names, setNames] = useState(["A", "B"]);
      return (
        <ChipGroupClient>
          {names.map((name) => (
            <Chip key={name}>
              {name}
              <ChipRemove
                as="a"
                href={`#without-${name}`}
                label={name}
                onClick={(event) => {
                  event.preventDefault();
                  setNames((current) => current.filter((entry) => entry !== name));
                }}
              />
            </Chip>
          ))}
        </ChipGroupClient>
      );
    }
    Routed.displayName = "Routed";
    render(<Routed />);
    await activate(screen.getByRole("link", { name: "Remove A" }));
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Remove B" }));
  });

  it("ignores removals that did not start at a remove control", async () => {
    function External() {
      const [names, setNames] = useState(["A", "B"]);
      return (
        <ChipGroupClient>
          {names.map((name) => (
            <Chip key={name}>
              <button type="button" onClick={() => setNames(["B"])}>
                {name}
              </button>
            </Chip>
          ))}
        </ChipGroupClient>
      );
    }
    External.displayName = "External";
    render(<External />);
    await activate(screen.getByRole("button", { name: "A" }));
    expect(document.activeElement).toBe(document.body);
  });

  it("composes the consumer ref and click handler, and cleans up on unmount", () => {
    const ref = createRef<HTMLUListElement>();
    const onClick = vi.fn();
    const remove = vi.spyOn(document, "removeEventListener");
    const view = render(
      <ChipGroupClient ref={ref} onClick={onClick} className="mine">
        <Chip>A</Chip>
      </ChipGroupClient>,
    );
    const list = screen.getByRole("list");
    expect(ref.current).toBe(list);
    expect(list.className).toBe("uiify-chip-group mine");
    fireEvent.click(list);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(() => view.unmount()).not.toThrow();
    expect(ref.current).toBeNull();
    remove.mockRestore();
  });
});
