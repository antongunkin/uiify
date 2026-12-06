import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Tree, TreeItem, TreeItemIndicator, TreeItemLabel, TreeItemMetadata } from "./Tree.js";

const items = [
  { id: "a", textValue: "Alpha", children: [{ id: "a1", textValue: "Alpha one" }] },
  { id: "b", textValue: "Beta" },
];

describe("Tree consumer props (rule 4, acceptance 13)", () => {
  it("passes className, style, data-*, aria-* and ref to the list and rows", () => {
    const listRef = createRef<HTMLUListElement>();
    const rowRef = createRef<HTMLElement>();
    const onRowClick = vi.fn();
    render(
      <Tree
        aria-label="Files"
        className="files"
        style={{ "--uiify-tree-indent": "12px" } as CSSProperties}
        data-testid="tree"
        ref={listRef}
        items={items}
      >
        {(item) => (
          <TreeItem
            id={item.id}
            className="file"
            style={{ color: "red" }}
            data-kind="file"
            aria-label={item.id === "b" ? "Beta file" : undefined}
            ref={item.id === "b" ? rowRef : undefined}
            onClick={onRowClick}
          >
            <TreeItemIndicator className="chevron" data-testid={`indicator-${item.id}`} />
            <TreeItemLabel className="name">{item.textValue}</TreeItemLabel>
            <TreeItemMetadata className="meta">{item.id}</TreeItemMetadata>
          </TreeItem>
        )}
      </Tree>,
    );
    const tree = screen.getByTestId("tree");
    expect(tree).toBe(listRef.current);
    expect(tree.className).toBe("uiify-tree files");
    expect(tree.getAttribute("aria-label")).toBe("Files");
    expect(tree.style.getPropertyValue("--uiify-tree-indent")).toBe("12px");
    const beta = document.querySelector<HTMLElement>('[data-key="b"]')!;
    expect(beta).toBe(rowRef.current);
    expect(beta.getAttribute("aria-label")).toBe("Beta file");
    expect(beta.className).toBe("uiify-tree-item file");
    expect(beta.dataset["kind"]).toBe("file");
    // Styles merge per property: the level variable stays.
    expect(beta.style.color).toBe("red");
    expect(beta.style.getPropertyValue("--uiify-tree-level")).toBe("1");
    expect(beta.querySelector(".uiify-tree-item-label")?.className).toBe(
      "uiify-tree-item-label name",
    );
    expect(beta.querySelector(".uiify-tree-item-metadata")?.className).toBe(
      "uiify-tree-item-metadata meta",
    );
    expect(screen.getByTestId("indicator-a").className).toBe("uiify-tree-item-indicator chevron");
    fireEvent.click(beta);
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(beta.getAttribute("aria-selected")).toBe("true");
  });

  it("lets consumer ARIA and role on a row replace the defaults", () => {
    render(
      <Tree aria-label="Files" items={items} onMove={() => {}}>
        {(item) => (
          <TreeItem id={item.id} role="row" aria-describedby="custom" aria-level={9}>
            <TreeItemLabel>{item.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>,
    );
    const row = document.querySelector<HTMLElement>('[data-key="b"]')!;
    expect(row.getAttribute("role")).toBe("row");
    expect(row.getAttribute("aria-describedby")).toBe("custom");
    expect(row.getAttribute("aria-level")).toBe("9");
  });

  it("runs the consumer's handler first and lets preventDefault cancel the tree's action", () => {
    const onSelectionChange = vi.fn();
    render(
      <Tree
        aria-label="Files"
        items={items}
        onSelectionChange={onSelectionChange}
        onClick={(event) => event.preventDefault()}
      >
        {(item) => (
          <TreeItem id={item.id}>
            <TreeItemLabel>{item.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>,
    );
    fireEvent.click(document.querySelector('[data-key="b"]')!);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("puts row props on the summary or div before hydration", () => {
    const html = renderToStaticMarkup(
      <Tree aria-label="Files" className="files" items={items}>
        {(item) => (
          <TreeItem id={item.id} className="file" data-kind="file" title={item.textValue}>
            <TreeItemLabel>{item.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>,
    );
    const host = document.createElement("div");
    host.innerHTML = html;
    expect(host.querySelector("ul")?.className).toBe("uiify-tree files");
    const summary = host.querySelector('summary[data-key="a"]')!;
    expect(summary.className).toBe("uiify-tree-item file");
    expect(summary.getAttribute("title")).toBe("Alpha");
    const leaf = host.querySelector('div[data-key="b"]')!;
    expect(leaf.getAttribute("data-kind")).toBe("file");
    // The structural li carries the level only.
    expect(leaf.parentElement?.getAttribute("class")).toBeNull();
  });

  it("renders a router link through TreeItemLabel as", () => {
    function RouterLink(props: { href?: string; className?: string; children?: ReactNode }) {
      return (
        <a data-router="" {...props}>
          {props.children}
        </a>
      );
    }
    RouterLink.displayName = "RouterLink";
    render(
      <Tree aria-label="Docs" items={[{ id: "home", textValue: "Home" }]}>
        {(item) => (
          <TreeItem id={item.id} href="/">
            <TreeItemLabel as={RouterLink}>{item.textValue}</TreeItemLabel>
          </TreeItem>
        )}
      </Tree>,
    );
    const link = document.querySelector("a")!;
    expect(link.hasAttribute("data-router")).toBe(true);
    expect(link.getAttribute("href")).toBe("/");
  });
});
