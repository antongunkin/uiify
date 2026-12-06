import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Combobox } from "./combobox/index.js";
import { ContextMenu } from "./context-menu/index.js";
import { DropdownMenu } from "./dropdown-menu/index.js";
import { InputOTP, InputOTPHiddenInput, InputOTPSlot } from "./input-otp/index.js";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable/index.js";
import { TagsInput } from "./tags-input/index.js";
import { Tree, TreeItem, TreeItemIndicator, TreeItemLabel } from "./tree/index.js";

describe("Tier 2 pre-hydration SSR markup", () => {
  it("links dropdown trigger and menu with native popover invokers", () => {
    const html = renderToStaticMarkup(
      <DropdownMenu.Root defaultOpen>
        <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Copy</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>,
    );
    expect(html).toContain('command="toggle-popover"');
    expect(html).toContain('popover="auto"');
    expect(html).toMatch(/commandfor="[^"]+"/);
  });

  it("renders the combobox list in SSR output when open", () => {
    const items = [
      { label: "Apple", value: "apple" },
      { label: "Banana", value: "banana" },
    ];
    const html = renderToStaticMarkup(
      <Combobox.Root defaultOpen items={items}>
        <Combobox.Input aria-label="Fruit" />
        <Combobox.Content>
          {(allItems) => allItems.map((item) => <Combobox.Item item={item} key={item.value} />)}
        </Combobox.Content>
      </Combobox.Root>,
    );
    expect(html.match(/role="option"/g)?.length).toBe(2);
  });

  it("keeps context-menu content in the SSR tree", () => {
    render(
      <ContextMenu.Root>
        <ContextMenu.Trigger>Right-click area</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item>Copy</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>,
    );
    expect(screen.getByText("Right-click area").getAttribute("oncontextmenu")).toBeNull();
    expect(screen.getByRole("menu", { hidden: true })).toBeTruthy();
  });

  it("renders static tag and OTP values", () => {
    render(
      <>
        <TagsInput.Root defaultValue={["Design", "React"]}>
          <TagsInput.List>
            <TagsInput.Input aria-label="Add tag" />
          </TagsInput.List>
        </TagsInput.Root>
        <InputOTP length={4} defaultValue="12">
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPHiddenInput />
        </InputOTP>
      </>,
    );
    expect(screen.getByText("Design")).toBeTruthy();
    // aria-label is owned (see props-ownership migration): "One-time code" always wins.
    expect((screen.getByRole("textbox", { name: "One-time code" }) as HTMLInputElement).value).toBe(
      "12",
    );
  });

  it("renders the resizable layout and an inert handle before hydration", () => {
    const html = renderToStaticMarkup(
      <ResizablePanelGroup>
        <ResizablePanel id="pages" defaultSize="16rem" minSize="12rem" maxSize="40%">
          Pages
        </ResizablePanel>
        <ResizableHandle aria-label="Resize pages panel" />
        <ResizablePanel id="canvas">Canvas</ResizablePanel>
      </ResizablePanelGroup>,
    );
    expect(html).toContain("--uiify-resizable-base-size:16rem");
    expect(html).toMatch(
      /class="uiify-resizable-handle"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="uiify-resizable-handle"/,
    );
    expect(html).not.toContain('role="separator"');
    expect(html).not.toContain("tabindex");
  });

  it("renders the tree as nested lists with native branches and a live region", () => {
    const items = [
      { id: "faq", textValue: "FAQ", href: "/faq" },
      { id: "guides", textValue: "Guides", children: [{ id: "start", textValue: "Start" }] },
    ];
    const html = renderToStaticMarkup(
      <Tree aria-label="Layers" items={items} onMove={() => {}}>
        {(item) => (
          <TreeItem id={item.id} href={"href" in item ? item.href : undefined}>
            <TreeItemIndicator />
            <TreeItemLabel>{item.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>,
    );
    expect(html).toMatch(/<details[^>]*><summary[^>]*data-key="guides"/);
    expect(html).toContain('href="/faq"');
    expect(html).not.toMatch(/role="(tree|treeitem)"|tabindex="0"|draggable/);
    expect(html).toMatch(/<span role="status" aria-live="polite" aria-atomic="true"[^>]*><\/span>/);
  });
});
