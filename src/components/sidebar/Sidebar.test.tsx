import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import type { ComponentPropsWithRef } from "react";
import { describe, expect, it } from "vitest";
import { renderToString } from "../test-utils/ssr.js";
import {
  Sidebar,
  SidebarClose,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarGroupTrigger,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarMenuTrigger,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "./index.js";

/** Parse server HTML the way a browser does (attribute names lowercase). */
function parse(html: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = html;
  return host;
}

const serverHost = (node: Parameters<typeof renderToString>[0]) => parse(renderToString(node));

function RouterLink({
  children,
  to,
  ...props
}: ComponentPropsWithRef<"a"> & { readonly to: string }) {
  return (
    <a {...props} href={to}>
      {children}
    </a>
  );
}
RouterLink.displayName = "RouterLink";

function Shell() {
  return (
    <SidebarProvider>
      <Sidebar id="app" collapsible="icon" aria-label="Workspace">
        <SidebarHeader>
          <span>Acme</span>
          <SidebarClose target="app">x</SidebarClose>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel as="h2" id="nav-platform">
              Platform
            </SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add project">+</SidebarGroupAction>
            <SidebarMenu aria-labelledby="nav-platform">
              <SidebarMenuItem>
                <SidebarMenuButton href="/" active>
                  Home
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton active>
                  Plan
                  <SidebarMenuBadge>Not saved</SidebarMenuBadge>
                </SidebarMenuButton>
                <SidebarMenuAction showOnHover aria-label="Plan options">
                  …
                </SidebarMenuAction>
              </SidebarMenuItem>
              <SidebarMenuItem collapsible defaultOpen>
                <SidebarMenuTrigger>Projects</SidebarMenuTrigger>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton href="/projects/atlas">Atlas</SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarSeparator />
          <SidebarGroup collapsible>
            <SidebarGroupTrigger>
              Blocks <SidebarMenuBadge>2</SidebarMenuBadge>
            </SidebarGroupTrigger>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>Card</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Account</SidebarFooter>
        <SidebarRail target="app" />
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger target="app">
          <svg />
        </SidebarTrigger>
      </SidebarInset>
    </SidebarProvider>
  );
}
Shell.displayName = "Shell";

describe("Sidebar server render", () => {
  it("renders native landmarks, lists and rows with their identity classes", () => {
    const host = serverHost(<Shell />);
    const expected: Record<string, string> = {
      "uiify-sidebar-provider": "DIV",
      "uiify-sidebar": "NAV",
      "uiify-sidebar-header": "DIV",
      "uiify-sidebar-close": "BUTTON",
      "uiify-sidebar-content": "DIV",
      "uiify-sidebar-group-label": "H2",
      "uiify-sidebar-group-action": "BUTTON",
      "uiify-sidebar-menu": "UL",
      "uiify-sidebar-menu-item": "LI",
      "uiify-sidebar-menu-button": "A",
      "uiify-sidebar-menu-badge": "SPAN",
      "uiify-sidebar-menu-action": "BUTTON",
      "uiify-sidebar-menu-collapsible": "DETAILS",
      "uiify-sidebar-menu-trigger": "SUMMARY",
      "uiify-sidebar-menu-sub": "UL",
      "uiify-sidebar-menu-sub-item": "LI",
      "uiify-sidebar-menu-sub-button": "A",
      "uiify-sidebar-separator": "HR",
      "uiify-sidebar-group-trigger": "SUMMARY",
      "uiify-sidebar-group-content": "DIV",
      "uiify-sidebar-footer": "DIV",
      "uiify-sidebar-rail": "LABEL",
      "uiify-sidebar-inset": "MAIN",
      "uiify-sidebar-trigger": "SPAN",
      "uiify-sidebar-trigger-input": "INPUT",
      "uiify-sidebar-trigger-icon": "SPAN",
      "uiify-sidebar-trigger-sheet": "BUTTON",
      "uiify-sidebar-backdrop": "BUTTON",
    };
    for (const [className, tag] of Object.entries(expected))
      expect(host.querySelector(`.${className}`)?.tagName, className).toBe(tag);
    expect(host.querySelector("nav")?.getAttribute("aria-label")).toBe("Workspace");
    expect(host.querySelector("[data-uiify-sidebar], [data-part]")).toBeNull();
    expect(host.innerHTML).not.toContain("aria-expanded");
    expect(host.innerHTML).not.toContain("data-active");
  });

  it("writes panel attributes, a popover and the backdrop as the last child", () => {
    const panel = serverHost(<Shell />).querySelector("nav")!;
    expect(panel.getAttribute("data-side")).toBe("start");
    expect(panel.getAttribute("data-collapsible")).toBe("icon");
    expect(panel.hasAttribute("data-variant")).toBe(false);
    expect(panel.getAttribute("popover")).toBe("auto");
    expect(panel.hasAttribute("aria-label")).toBe(true);
    const backdrop = panel.lastElementChild!;
    expect(backdrop.className).toBe("uiify-sidebar-backdrop");
    expect(backdrop.getAttribute("type")).toBe("button");
    expect(backdrop.getAttribute("popovertarget")).toBe("app");
    expect(backdrop.getAttribute("popovertargetaction")).toBe("hide");
    expect(backdrop.getAttribute("tabindex")).toBe("-1");
    expect(backdrop.getAttribute("aria-hidden")).toBe("true");
  });

  it("defaults to an offcanvas start panel with no built-in name", () => {
    const panel = serverHost(<Sidebar id="s" />).querySelector("nav")!;
    expect(panel.getAttribute("data-side")).toBe("start");
    expect(panel.getAttribute("data-collapsible")).toBe("offcanvas");
    expect(panel.hasAttribute("aria-label")).toBe(false);
  });

  it("renders a fixed panel without popover or backdrop", () => {
    const host = serverHost(
      <Sidebar as="aside" side="end" collapsible="none" variant="inset" aria-label="Properties" />,
    );
    const panel = host.querySelector("aside")!;
    expect(panel.hasAttribute("popover")).toBe(false);
    expect(panel.getAttribute("data-collapsible")).toBe("none");
    expect(panel.getAttribute("data-side")).toBe("end");
    expect(panel.getAttribute("data-variant")).toBe("inset");
    expect(host.querySelector(".uiify-sidebar-backdrop")).toBeNull();
  });

  it("renders the trigger's native switch, icon and narrow opener", () => {
    const trigger = serverHost(<Shell />).querySelector(".uiify-sidebar-trigger")!;
    expect(trigger.getAttribute("data-side")).toBe("start");
    const [input, icon, opener] = [...trigger.children];
    expect(input?.outerHTML).toMatch(/^<input/);
    expect(input?.getAttribute("type")).toBe("checkbox");
    expect(input?.getAttribute("role")).toBe("switch");
    expect(input?.id).toBe("app-open");
    expect(input?.getAttribute("data-side")).toBe("start");
    expect(input?.hasAttribute("autocomplete")).toBe(false);
    expect(input?.getAttribute("aria-label")).toBe("Show sidebar");
    expect(input?.hasAttribute("checked")).toBe(true);
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(icon?.querySelector("svg")).not.toBeNull();
    expect(opener?.getAttribute("type")).toBe("button");
    expect(opener?.getAttribute("popovertarget")).toBe("app");
    expect(opener?.hasAttribute("popovertargetaction")).toBe(false);
    expect(opener?.getAttribute("aria-label")).toBe("Open sidebar");
  });

  it("renders the switch unchecked from defaultOpen and takes labels", () => {
    const trigger = serverHost(
      <SidebarTrigger
        target="props"
        side="end"
        defaultOpen={false}
        labels={{ toggle: "Show properties", open: "Open properties" }}
      />,
    );
    const input = trigger.querySelector("input")!;
    expect(input.hasAttribute("checked")).toBe(false);
    expect(input.getAttribute("aria-label")).toBe("Show properties");
    expect(input.getAttribute("data-side")).toBe("end");
    expect(trigger.querySelector("button")?.getAttribute("aria-label")).toBe("Open properties");
    expect(
      serverHost(<SidebarClose target="props" labels={{ close: "Close properties" }} />)
        .querySelector("button")
        ?.getAttribute("aria-label"),
    ).toBe("Close properties");
  });

  it("links the rail and close to the panel by id", () => {
    const host = serverHost(<Shell />);
    const rail = host.querySelector(".uiify-sidebar-rail")!;
    expect(rail.getAttribute("for")).toBe("app-open");
    expect(rail.getAttribute("aria-hidden")).toBe("true");
    expect(rail.hasAttribute("tabindex")).toBe(false);
    const close = host.querySelector(".uiify-sidebar-close")!;
    expect(close.getAttribute("type")).toBe("button");
    expect(close.getAttribute("popovertarget")).toBe("app");
    expect(close.getAttribute("popovertargetaction")).toBe("hide");
    expect(close.getAttribute("aria-label")).toBe("Close sidebar");
  });

  it("marks the current row: page on links, true on buttons, data-selected on both", () => {
    const host = serverHost(<Shell />);
    const home = host.querySelector('a[href="/"]')!;
    expect(home.getAttribute("aria-current")).toBe("page");
    expect(home.hasAttribute("data-selected")).toBe(true);
    expect(home.hasAttribute("type")).toBe(false);
    const plan = [...host.querySelectorAll("button.uiify-sidebar-menu-button")].find((row) =>
      row.textContent?.startsWith("Plan"),
    )!;
    expect(plan.getAttribute("aria-current")).toBe("true");
    expect(plan.hasAttribute("data-selected")).toBe(true);
    expect(plan.getAttribute("type")).toBe("button");
    expect(plan.querySelector(".uiify-sidebar-menu-badge")?.textContent).toBe("Not saved");
    const card = [...host.querySelectorAll("button.uiify-sidebar-menu-button")].find(
      (row) => row.textContent === "Card",
    )!;
    expect(card.hasAttribute("aria-current")).toBe(false);
    expect(card.hasAttribute("data-selected")).toBe(false);
  });

  it("gives router links page when they take href and true otherwise", () => {
    const host = serverHost(
      <>
        <SidebarMenuButton as="a" href="/a" active>
          A
        </SidebarMenuButton>
        <SidebarMenuButton as={RouterLink} to="/b" active>
          B
        </SidebarMenuButton>
        <SidebarMenuSubButton href="/c" active>
          C
        </SidebarMenuSubButton>
      </>,
    );
    const [a, b, c] = [...host.querySelectorAll("a")];
    expect(a?.getAttribute("aria-current")).toBe("page");
    expect(b?.getAttribute("href")).toBe("/b");
    expect(b?.getAttribute("aria-current")).toBe("true");
    expect(c?.getAttribute("aria-current")).toBe("page");
  });

  it("disables a button natively and a link by dropping its href", () => {
    const host = serverHost(
      <>
        <SidebarMenuButton disabled>Off</SidebarMenuButton>
        <SidebarMenuButton href="/gone" disabled>
          Gone
        </SidebarMenuButton>
        <SidebarMenuSubButton href="/sub" disabled>
          Sub
        </SidebarMenuSubButton>
      </>,
    );
    const button = host.querySelector("button")!;
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(button.hasAttribute("data-disabled")).toBe(true);
    expect(button.hasAttribute("aria-disabled")).toBe(false);
    const [link, sub] = [...host.querySelectorAll("a")];
    for (const anchor of [link, sub]) {
      expect(anchor?.hasAttribute("href")).toBe(false);
      expect(anchor?.getAttribute("aria-disabled")).toBe("true");
      expect(anchor?.hasAttribute("data-disabled")).toBe(true);
    }
  });

  it("writes data-size and data-variant only for non-default values", () => {
    const host = serverHost(
      <>
        <SidebarMenuButton>Plain</SidebarMenuButton>
        <SidebarMenuButton size="default" variant="default">
          Defaults
        </SidebarMenuButton>
        <SidebarMenuButton size="lg" variant="outline">
          Large
        </SidebarMenuButton>
        <SidebarMenuSubButton>Md</SidebarMenuSubButton>
        <SidebarMenuSubButton size="sm">Sm</SidebarMenuSubButton>
        <details>
          <SidebarMenuTrigger size="sm" variant="outline">
            T
          </SidebarMenuTrigger>
        </details>
      </>,
    );
    const [plain, defaults, large, md, sm] = [...host.querySelectorAll("button")];
    for (const row of [plain, defaults, md]) {
      expect(row?.hasAttribute("data-size")).toBe(false);
      expect(row?.hasAttribute("data-variant")).toBe(false);
    }
    expect(large?.getAttribute("data-size")).toBe("lg");
    expect(large?.getAttribute("data-variant")).toBe("outline");
    expect(sm?.getAttribute("data-size")).toBe("sm");
    const summary = host.querySelector("summary")!;
    expect(summary.getAttribute("data-size")).toBe("sm");
    expect(summary.getAttribute("data-variant")).toBe("outline");
  });

  it("renders collapsible groups and items through native details", () => {
    const host = serverHost(<Shell />);
    const group = host.querySelector("details.uiify-sidebar-group")!;
    expect(group.classList.contains("uiify-native-details")).toBe(true);
    expect(group.hasAttribute("open")).toBe(false);
    expect(group.firstElementChild?.tagName).toBe("SUMMARY");
    const item = host.querySelector("li.uiify-sidebar-menu-item > details")!;
    expect(item.className).toContain("uiify-sidebar-menu-collapsible");
    expect(item.hasAttribute("open")).toBe(true);
    expect(item.firstElementChild?.className).toBe("uiify-sidebar-menu-trigger");
    expect(item.querySelector(".uiify-sidebar-menu-trigger")?.hasAttribute("aria-current")).toBe(
      false,
    );
    const open = serverHost(
      <SidebarGroup collapsible defaultOpen>
        <SidebarGroupTrigger>G</SidebarGroupTrigger>
      </SidebarGroup>,
    );
    expect(open.querySelector("details")?.hasAttribute("open")).toBe(true);
    expect(serverHost(<SidebarGroup />).firstElementChild?.tagName).toBe("DIV");
  });

  it("renders static parts as their native elements with button types and markers", () => {
    const host = serverHost(
      <>
        <SidebarGroupAction>a</SidebarGroupAction>
        <SidebarMenuAction>b</SidebarMenuAction>
        <SidebarMenuAction showOnHover>c</SidebarMenuAction>
        <SidebarMenuAction as="a" href="#x">
          d
        </SidebarMenuAction>
        <SidebarSeparator />
      </>,
    );
    const [groupAction, action, hoverAction] = [...host.querySelectorAll("button")];
    expect(groupAction?.getAttribute("type")).toBe("button");
    expect(action?.getAttribute("type")).toBe("button");
    expect(action?.hasAttribute("data-show-on-hover")).toBe(false);
    expect(hoverAction?.hasAttribute("data-show-on-hover")).toBe(true);
    expect(host.querySelector("a")?.hasAttribute("type")).toBe(false);
    expect(host.querySelector("hr")?.getAttribute("role")).toBe("none");
  });
});

describe("Sidebar consumer props win", () => {
  it("replaces library defaults and composes classes, styles and refs", () => {
    const panelRef = createRef<HTMLElement>();
    const rowRef = createRef<HTMLButtonElement>();
    render(
      <SidebarProvider>
        <Sidebar
          ref={panelRef}
          id="custom"
          popover="manual"
          data-side="custom-side"
          data-testid="panel"
          className="mine"
          style={{ color: "red" }}
          aria-label="Panel"
          slotProps={{ backdrop: { className: "dim", "data-x": "1", "aria-hidden": false } }}
        >
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                ref={rowRef}
                active
                aria-current="location"
                type="submit"
                data-size="xl"
                className="row"
              >
                Row
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarSeparator role={undefined} />
        </Sidebar>
        <SidebarTrigger
          target="custom"
          id="wrapper"
          slotProps={{
            input: { id: "own", name: "panel", "aria-label": "Panel", className: "sw" },
            sheetButton: { "aria-label": "Menu" },
            icon: { "aria-hidden": false },
          }}
        />
        <SidebarRail target="custom" htmlFor="own" aria-hidden={false} />
        <SidebarClose target="custom" aria-label="Done" type="submit" />
      </SidebarProvider>,
    );
    const panel = screen.getByTestId("panel");
    expect(panelRef.current).toBe(panel);
    expect(panel.id).toBe("custom");
    expect(panel.getAttribute("popover")).toBe("manual");
    expect(panel.getAttribute("data-side")).toBe("custom-side");
    expect(panel.className).toBe("uiify-sidebar mine");
    expect(panel.style.color).toBe("red");
    const backdrop = panel.querySelector(".uiify-sidebar-backdrop")!;
    expect(backdrop.className).toBe("uiify-sidebar-backdrop dim");
    expect(backdrop.getAttribute("data-x")).toBe("1");
    expect(backdrop.getAttribute("aria-hidden")).toBe("false");
    const row = screen.getByText("Row");
    expect(rowRef.current).toBe(row);
    expect(row.getAttribute("aria-current")).toBe("location");
    expect(row.getAttribute("type")).toBe("submit");
    expect(row.getAttribute("data-size")).toBe("xl");
    expect(row.className).toBe("uiify-sidebar-menu-button row");
    expect(panel.querySelector("hr")?.hasAttribute("role")).toBe(false);
    const input = document.getElementById("own")!;
    expect(input.getAttribute("name")).toBe("panel");
    expect(input.className).toBe("uiify-sidebar-trigger-input sw");
    expect(document.getElementById("wrapper")?.className).toBe("uiify-sidebar-trigger");
    expect(screen.getByRole("button", { name: "Menu" })).toBeTruthy();
    expect(document.querySelector(".uiify-sidebar-rail")?.getAttribute("for")).toBe("own");
    expect(screen.getByRole("button", { name: "Done" }).getAttribute("type")).toBe("submit");
  });

  it("passes slotProps to a collapsible item's details", () => {
    const detailsRef = createRef<HTMLDetailsElement>();
    render(
      <SidebarMenu>
        <SidebarMenuItem
          collapsible
          defaultOpen
          slotProps={{
            details: {
              ref: detailsRef,
              open: false,
              name: "branches",
              className: "own",
              "data-x": "1",
            },
          }}
        >
          <SidebarMenuTrigger>Projects</SidebarMenuTrigger>
        </SidebarMenuItem>
      </SidebarMenu>,
    );
    const details = detailsRef.current!;
    expect(details.tagName).toBe("DETAILS");
    expect(details.open).toBe(false);
    expect(details.getAttribute("name")).toBe("branches");
    expect(details.getAttribute("data-x")).toBe("1");
    expect(details.className).toBe("uiify-native-details uiify-sidebar-menu-collapsible own");
  });

  it("passes props and state to a render callback", () => {
    render(
      <SidebarMenuButton
        active
        disabled
        render={(props, state) => (
          <section {...props} data-state-active={String(state.active)} data-testid="r" />
        )}
      >
        R
      </SidebarMenuButton>,
    );
    const row = screen.getByTestId("r");
    expect(row.getAttribute("data-state-active")).toBe("true");
    expect(row.getAttribute("aria-current")).toBe("true");
    expect(row.className).toBe("uiify-sidebar-menu-button");
  });

  it("renders as/render on the single-element parts", () => {
    const host = serverHost(
      <>
        <SidebarInset as="div">i</SidebarInset>
        <SidebarHeader as="header">h</SidebarHeader>
        <SidebarFooter as="footer">f</SidebarFooter>
        <SidebarContent as="section">c</SidebarContent>
        <SidebarGroup as="section">g</SidebarGroup>
        <SidebarGroupContent render={(props) => <section {...props} />}>gc</SidebarGroupContent>
      </>,
    );
    expect(host.querySelector("div.uiify-sidebar-inset")).not.toBeNull();
    expect(host.querySelector("header.uiify-sidebar-header")).not.toBeNull();
    expect(host.querySelector("footer.uiify-sidebar-footer")).not.toBeNull();
    expect(host.querySelector("section.uiify-sidebar-content")).not.toBeNull();
    expect(host.querySelector("section.uiify-sidebar-group")).not.toBeNull();
    expect(host.querySelector("section.uiify-sidebar-group-content")).not.toBeNull();
  });
});
