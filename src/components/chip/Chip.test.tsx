import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup, renderToString } from "../test-utils/ssr.js";
import { Chip, ChipRemove } from "./Chip.js";
import { ChipCheckbox } from "./ChipCheckbox.js";
import { ChipGroup } from "./ChipGroup.js";

const linkProps: Record<string, unknown>[] = [];

/** Stands in for a framework Link: records the props it receives and renders one anchor. */
function RouterLink({
  prefetch,
  scroll,
  ...props
}: ComponentPropsWithRef<"a"> & { readonly prefetch?: boolean; readonly scroll?: boolean }) {
  linkProps.push({ prefetch, scroll });
  return <a {...props}>{props.children}</a>;
}
RouterLink.displayName = "RouterLink";

function parse(html: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = html;
  return host;
}

describe("Chip", () => {
  it("is a plain span with the chip class and no size or variant attribute by default", () => {
    expect(renderToString(<Chip>OTC</Chip>)).toBe('<span class="uiify-chip">OTC</span>');
    expect(renderToString(<Chip variant="default">OTC</Chip>)).toBe(
      '<span class="uiify-chip">OTC</span>',
    );
    expect(
      renderToString(
        <Chip size="sm" variant="outline">
          OTC
        </Chip>,
      ),
    ).toBe('<span data-size="sm" data-variant="outline" class="uiify-chip">OTC</span>');
  });

  it("renders one anchor through `as` and hands the Link its own props", () => {
    linkProps.length = 0;
    const host = parse(
      renderToStaticMarkup(
        <Chip
          as={RouterLink}
          href="/topics/otc"
          scroll={false}
          prefetch={false}
          aria-current="true"
        >
          OTC
        </Chip>,
      ),
    );
    expect(host.querySelectorAll("a")).toHaveLength(1);
    const anchor = host.querySelector("a")!;
    expect(anchor.getAttribute("href")).toBe("/topics/otc");
    expect(anchor.getAttribute("aria-current")).toBe("true");
    expect(anchor.className).toBe("uiify-chip");
    expect(linkProps).toEqual([{ prefetch: false, scroll: false }]);
  });

  it("forwards its props through a render callback", () => {
    render(
      <Chip
        size="lg"
        render={(props) => (
          <a {...(props as ComponentPropsWithRef<"a">)} href="/collections">
            Go
          </a>
        )}
      />,
    );
    const link = screen.getByRole("link");
    expect(link.className).toBe("uiify-chip");
    expect(link.getAttribute("data-size")).toBe("lg");
  });
});

describe("ChipRemove", () => {
  it("is a type=button named by the visible label, with a hidden glyph", () => {
    expect(renderToString(<ChipRemove label="OTC" />)).toBe(
      '<button type="button" aria-label="Remove OTC" class="uiify-chip-remove"><span aria-hidden="true">✕</span></button>',
    );
  });

  it("takes the name from the labels template and a consumer aria-label replaces it", () => {
    render(
      <>
        <ChipRemove label="OTC" labels={{ remove: "Remove filter {label}" }} />
        <ChipRemove label="Rx" aria-label="Drop prescription" />
      </>,
    );
    expect(screen.getByRole("button", { name: "Remove filter OTC" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Drop prescription" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Remove Rx" })).toBeNull();
  });

  it("stays reachable: never hidden from assistive technology or removed from Tab order", () => {
    render(<ChipRemove label="OTC" />);
    const control = screen.getByRole("button", { name: "Remove OTC" });
    expect(control.hasAttribute("aria-hidden")).toBe(false);
    expect(control.hasAttribute("tabindex")).toBe(false);
  });

  it("lets consumer children replace the glyph", () => {
    render(
      <ChipRemove label="OTC">
        <svg data-testid="icon" aria-hidden="true" />
      </ChipRemove>,
    );
    const control = screen.getByRole("button", { name: "Remove OTC" });
    expect(control.querySelectorAll("*")).toHaveLength(1);
    expect(screen.getByTestId("icon")).toBeTruthy();
  });

  it("writes type only on the default element", () => {
    linkProps.length = 0;
    const host = parse(
      renderToStaticMarkup(
        <>
          <ChipRemove as="a" href="?#active" label="A" />
          <ChipRemove as={RouterLink} href="?#active" scroll={false} label="B" />
          <ChipRemove
            label="C"
            render={({ children, ...props }) => (
              <a {...(props as ComponentPropsWithRef<"a">)} href="?#active">
                {children as ReactNode}
              </a>
            )}
          />
          <ChipRemove as="button" label="D" />
        </>,
      ),
    );
    const [plain, framework, custom, button] = [...host.children];
    for (const link of [plain!, framework!, custom!]) {
      expect(link.localName).toBe("a");
      expect(link.hasAttribute("type")).toBe(false);
      expect(link.getAttribute("href")).toBe("?#active");
      expect(link.className).toBe("uiify-chip-remove");
      expect(link.hasAttribute("label")).toBe(false);
    }
    expect(custom!.getAttribute("aria-label")).toBe("Remove C");
    expect(button!.getAttribute("type")).toBe("button");
    expect(linkProps).toEqual([{ prefetch: undefined, scroll: false }]);
  });

  it("submits a GET form with its name and value when given type=submit", () => {
    const { container } = render(
      <form>
        <ChipRemove
          type="submit"
          name="remove"
          value="otc"
          label="OTC"
          id="remove-otc"
          formAction="/catalog#remove-rx"
        />
      </form>,
    );
    const control = screen.getByRole("button", { name: "Remove OTC" }) as HTMLButtonElement;
    expect(control.type).toBe("submit");
    expect(control.getAttribute("formaction")).toBe("/catalog#remove-rx");
    const data = new FormData(container.querySelector("form")!, control);
    expect(data.getAll("remove")).toEqual(["otc"]);
  });
});

describe("ChipCheckbox", () => {
  it("is a labelled native checkbox with the chip identity and no checkbox identity", () => {
    const host = parse(
      renderToStaticMarkup(
        <ChipCheckbox id="type-otc" name="type" value="otc" label="OTC" defaultChecked />,
      ),
    );
    const label = host.firstElementChild!;
    const input = label.querySelector("input")!;
    expect(label.localName).toBe("label");
    expect(label.id).toBe("type-otc-label");
    expect(label.className).toBe("uiify-chip");
    expect(label.textContent).toBe("OTC");
    expect(label.firstElementChild).toBe(input);
    expect(input.className).toBe("uiify-chip-control");
    expect(input.type).toBe("checkbox");
    expect(input.getAttribute("aria-labelledby")).toBe("type-otc-label");
    expect(input.hasAttribute("checked")).toBe(true);
    expect(host.innerHTML).not.toContain("uiify-checkbox");
    expect(host.innerHTML).not.toMatch(/data-state|data-checked|data-size|data-variant/);
  });

  it("puts size, variant and className on the label and native props on the input", () => {
    render(
      <ChipCheckbox
        id="type-rx"
        label="Prescription"
        size="sm"
        variant="outline"
        className="mine"
        data-testid="control"
        slotProps={{ input: { className: "native" } }}
      />,
    );
    const input = screen.getByTestId("control");
    const label = input.parentElement!;
    expect(label.className).toBe("uiify-chip mine");
    expect(label.getAttribute("data-size")).toBe("sm");
    expect(label.getAttribute("data-variant")).toBe("outline");
    expect(input.className).toBe("uiify-chip-control native");
    expect(input.hasAttribute("data-size")).toBe(false);
    expect(input.hasAttribute("data-variant")).toBe(false);
    expect(input.hasAttribute("size")).toBe(false);
  });

  it("omits data-variant for the default look", () => {
    const host = parse(renderToStaticMarkup(<ChipCheckbox id="a" label="A" variant="default" />));
    expect(host.firstElementChild!.hasAttribute("data-variant")).toBe(false);
  });

  it("writes data-state only when controlled and reports changes", () => {
    const onCheckedChange = vi.fn();
    render(
      <ChipCheckbox id="c" label="Controlled" checked={false} onCheckedChange={onCheckedChange} />,
    );
    const input = screen.getByRole("checkbox", { name: "Controlled" });
    expect(input.getAttribute("data-state")).toBe("unchecked");
    expect(input.hasAttribute("data-checked")).toBe(false);
    fireEvent.click(input);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("disables the native checkbox", () => {
    render(<ChipCheckbox id="d" label="Disabled" disabled />);
    const input = screen.getByRole("checkbox", { name: "Disabled" }) as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.getAttribute("data-disabled")).toBe("");
  });

  it("submits its checked values in a native form", () => {
    const { container } = render(
      <form>
        <ChipCheckbox id="otc" name="type" value="otc" label="OTC" defaultChecked />
        <ChipCheckbox id="rx" name="type" value="rx" label="Prescription" />
      </form>,
    );
    const form = container.querySelector("form")!;
    expect(new FormData(form).getAll("type")).toEqual(["otc"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Prescription" }));
    expect(new FormData(form).getAll("type")).toEqual(["otc", "rx"]);
  });
});

describe("ChipGroup", () => {
  it("is a list with an explicit role and one item per chip", () => {
    expect(
      renderToString(
        <ChipGroup aria-label="Active filters">
          {["OTC", "Rx"].map((name) => (
            <Chip key={name}>{name}</Chip>
          ))}
          <a href="?#active">Clear all</a>
        </ChipGroup>,
      ),
    ).toBe(
      '<ul role="list" aria-label="Active filters" class="uiify-chip-group"><li class="uiify-chip-group-item"><span class="uiify-chip">OTC</span></li><li class="uiify-chip-group-item"><span class="uiify-chip">Rx</span></li><li class="uiify-chip-group-item"><a href="?#active">Clear all</a></li></ul>',
    );
  });

  it("renders no item for null, undefined or boolean children", () => {
    const off = false as boolean;
    const html = renderToStaticMarkup(
      <ChipGroup>
        <Chip>A</Chip>
        {off && <Chip>never</Chip>}
        {null}
        {undefined}
        {true}
        <Chip>B</Chip>
      </ChipGroup>,
    );
    const items = parse(html).querySelectorAll("li");
    expect([...items].map((item) => item.textContent)).toEqual(["A", "B"]);
  });

  it("passes li elements through and treats a Fragment as one child", () => {
    const host = parse(
      renderToStaticMarkup(
        <ChipGroup>
          <li data-testid="own">own</li>
          <>
            <Chip>A</Chip>
            <Chip>B</Chip>
          </>
        </ChipGroup>,
      ),
    );
    const list = host.firstElementChild!;
    expect([...list.children].map((item) => item.outerHTML)).toEqual([
      '<li data-testid="own">own</li>',
      '<li class="uiify-chip-group-item"><span class="uiify-chip">A</span><span class="uiify-chip">B</span></li>',
    ]);
  });

  it("renders an empty focusable list when there is nothing to show", () => {
    expect(
      renderToString(
        <ChipGroup id="active" tabIndex={-1}>
          {[]}
        </ChipGroup>,
      ),
    ).toBe('<ul role="list" id="active" tabindex="-1" class="uiify-chip-group"></ul>');
  });
});

describe("server render", () => {
  it("ships plain markup: no script, handler or inline style", () => {
    const html = renderToString(
      <form>
        <ChipGroup>
          <Chip>
            OTC
            <ChipRemove label="OTC" />
          </Chip>
          <Chip as="a" href="/topics/otc">
            Topic
          </Chip>
        </ChipGroup>
        <ChipGroup>
          <ChipCheckbox id="x" label="X" />
        </ChipGroup>
      </form>,
    );
    expect(html).not.toMatch(/<script|\son[a-z]+=|style=/);
  });
});
