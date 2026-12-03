import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import type { ComponentPropsWithRef } from "react";
import { describe, expect, it } from "vitest";
import { renderToString } from "../test-utils/ssr.js";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./NavigationMenu.js";

function Menu() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger target="nav-products">Products</NavigationMenuTrigger>
          <NavigationMenuContent id="nav-products">
            <NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink>
            <NavigationMenuLink href="/billing">Billing</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger target="nav-company">Company</NavigationMenuTrigger>
          <NavigationMenuContent id="nav-company" fullWidth backdrop>
            <NavigationMenuLink href="/about">About</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/pricing" active>
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
Menu.displayName = "Menu";

/** Parse server HTML the way a browser does (attribute names lowercase). */
function parse(html: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = html;
  return host;
}

describe("NavigationMenu server render", () => {
  it("ships every panel link before hydration, with no menu roles and no aria-expanded", () => {
    const html = renderToString(<Menu />);
    const host = parse(html);
    for (const href of ["/analytics", "/billing", "/about", "/pricing"])
      expect(host.querySelector(`a[href="${href}"]`)).not.toBeNull();
    expect(html).not.toContain("aria-expanded");
    expect(html).not.toMatch(/role="menu|menuitem|menubar/);
    expect(host.querySelector("nav")?.getAttribute("aria-label")).toBe("Main");
    expect(host.querySelector("ul")?.hasAttribute("role")).toBe(false);
    expect(host.querySelector("ul")?.hasAttribute("aria-orientation")).toBe(false);
  });

  it("wires each trigger to its panel by id through native popover attributes", () => {
    const host = parse(renderToString(<Menu />));
    const trigger = host.querySelector(".uiify-navigation-menu-trigger");
    expect(trigger?.getAttribute("type")).toBe("button");
    expect(trigger?.getAttribute("popovertarget")).toBe("nav-products");
    expect(trigger?.getAttribute("aria-controls")).toBe("nav-products");
    const dropdown = host.querySelector("#nav-products");
    expect(dropdown?.getAttribute("popover")).toBe("auto");
    expect(dropdown?.getAttribute("data-align")).toBe("start");
    expect(dropdown?.hasAttribute("data-full-width")).toBe(false);
    expect(dropdown?.querySelector(".uiify-navigation-menu-backdrop")).toBeNull();
  });

  it("renders the backdrop as the first child of a full-width panel, hidden from AT", () => {
    const host = parse(renderToString(<Menu />));
    const panel = host.querySelector("#nav-company");
    expect(panel?.hasAttribute("data-full-width")).toBe(true);
    expect(panel?.hasAttribute("data-align")).toBe(false);
    const backdrop = panel?.firstElementChild;
    expect(backdrop?.className).toBe("uiify-navigation-menu-backdrop");
    expect(backdrop?.getAttribute("type")).toBe("button");
    expect(backdrop?.getAttribute("popovertarget")).toBe("nav-company");
    expect(backdrop?.getAttribute("popovertargetaction")).toBe("hide");
    expect(backdrop?.getAttribute("tabindex")).toBe("-1");
    expect(backdrop?.getAttribute("aria-hidden")).toBe("true");
  });

  it("renders no backdrop for a full-width panel without the prop", () => {
    const host = parse(
      renderToString(
        <NavigationMenuContent id="wide" fullWidth>
          Links
        </NavigationMenuContent>,
      ),
    );
    expect(host.querySelector(".uiify-navigation-menu-backdrop")).toBeNull();
  });

  it("marks only the active link as the current page", () => {
    const host = parse(renderToString(<Menu />));
    expect(host.querySelector('a[href="/pricing"]')?.getAttribute("aria-current")).toBe("page");
    expect(host.querySelector('a[href="/about"]')?.hasAttribute("aria-current")).toBe(false);
  });

  it("writes logical alignment for dropdown panels", () => {
    for (const align of ["start", "center", "end"] as const) {
      const host = parse(renderToString(<NavigationMenuContent id="p" align={align} />));
      expect(host.querySelector("#p")?.getAttribute("data-align")).toBe(align);
    }
  });
});

/** A framework-style link that forwards props and ref to its `a`. */
function RouterLink({ children, ...props }: ComponentPropsWithRef<"a">) {
  return (
    <a {...props} data-router="">
      {children}
    </a>
  );
}
RouterLink.displayName = "RouterLink";

describe("NavigationMenu consumer props", () => {
  it("passes href, className, aria-current and ref to an `as` link component", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <NavigationMenuLink as={RouterLink} href="/compare" className="mine" active ref={ref}>
        Compare
      </NavigationMenuLink>,
    );
    const link = screen.getByRole("link", { name: "Compare" });
    expect(link.hasAttribute("data-router")).toBe(true);
    expect(link.getAttribute("href")).toBe("/compare");
    expect(link.className).toBe("uiify-navigation-menu-link mine");
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(ref.current).toBe(link);
  });

  it("lets consumer attributes replace library defaults while classes and styles compose", () => {
    const navRef = createRef<HTMLElement>();
    const contentRef = createRef<HTMLDivElement>();
    const backdropRef = createRef<HTMLButtonElement>();
    render(
      <NavigationMenu aria-label="Site" className="nav" data-testid="nav" ref={navRef}>
        <NavigationMenuList className="list" data-kind="bar">
          <NavigationMenuItem className="item">
            <NavigationMenuTrigger
              target="panel"
              aria-controls="elsewhere"
              className="trigger"
              data-id="t"
            >
              Open
            </NavigationMenuTrigger>
            <NavigationMenuContent
              id="panel"
              fullWidth
              backdrop
              popover="manual"
              data-state="custom"
              className="panel"
              style={{ color: "red" }}
              ref={contentRef}
              slotProps={{
                backdrop: {
                  className: "dim",
                  "aria-hidden": undefined,
                  "data-x": "1",
                  ref: backdropRef,
                },
              }}
            >
              <a href="/a">A</a>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="/b" active aria-current="step">
              B
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    const nav = screen.getByTestId("nav");
    expect(nav).toBe(navRef.current);
    expect(nav.className).toBe("uiify-navigation-menu nav");
    expect(nav.getAttribute("aria-label")).toBe("Site");
    const list = nav.querySelector("ul");
    expect(list?.className).toBe("uiify-navigation-menu-list list");
    expect(list?.getAttribute("data-kind")).toBe("bar");
    expect(nav.querySelector("li")?.className).toBe("uiify-navigation-menu-item item");
    const trigger = screen.getByText("Open");
    expect(trigger.getAttribute("aria-controls")).toBe("elsewhere");
    expect(trigger.className).toBe("uiify-navigation-menu-trigger trigger");
    expect(trigger.getAttribute("data-id")).toBe("t");
    const panel = contentRef.current;
    expect(panel?.getAttribute("popover")).toBe("manual");
    expect(panel?.getAttribute("data-state")).toBe("custom");
    expect(panel?.className).toBe("uiify-navigation-menu-content panel");
    expect(panel?.style.color).toBe("red");
    const backdrop = backdropRef.current;
    expect(backdrop?.className).toBe("uiify-navigation-menu-backdrop dim");
    expect(backdrop?.hasAttribute("aria-hidden")).toBe(false);
    expect(backdrop?.getAttribute("data-x")).toBe("1");
    expect(screen.getByText("B").getAttribute("aria-current")).toBe("step");
  });

  it("removes a default when the consumer passes undefined", () => {
    render(
      <NavigationMenuTrigger target="p" aria-controls={undefined}>
        Open
      </NavigationMenuTrigger>,
    );
    expect(screen.getByRole("button").hasAttribute("aria-controls")).toBe(false);
  });
});
