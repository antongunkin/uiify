import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./index.js";

// jsdom has no Popover API: give each panel a minimal open state that `:popover-open` reads.
const open = new Set<Element>();
const nativeMatches = Element.prototype.matches;

function emitToggle(panel: Element) {
  panel.dispatchEvent(new Event("toggle"));
}

beforeEach(() => {
  open.clear();
  vi.spyOn(Element.prototype, "matches").mockImplementation(function (
    this: Element,
    selector: string,
  ) {
    return selector === ":popover-open" ? open.has(this) : nativeMatches.call(this, selector);
  });
  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      for (const other of document.querySelectorAll("[popover]")) {
        if (other !== this && open.delete(other)) emitToggle(other);
      }
      open.add(this);
      emitToggle(this);
    },
    hidePopover(this: HTMLElement) {
      if (open.delete(this)) emitToggle(this);
    },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  Reflect.deleteProperty(window, "navigation");
});

function Menu({ openOnHover = false }: { readonly openOnHover?: boolean }) {
  return (
    <NavigationMenu aria-label="Main" openOnHover={openOnHover} data-testid="nav">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger target="a">Products</NavigationMenuTrigger>
          <NavigationMenuContent id="a">
            <NavigationMenuLink href="#one">One</NavigationMenuLink>
            <NavigationMenuLink href="#two" target="_blank">
              Two
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger target="b">Company</NavigationMenuTrigger>
          <NavigationMenuContent id="b" fullWidth backdrop>
            <NavigationMenuLink href="#three">Three</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
Menu.displayName = "Menu";

const panel = (id: string) => document.getElementById(id) as HTMLElement;
const trigger = (name: string) => screen.getByRole("button", { name });

describe("NavigationMenu client", () => {
  it("renders the same server HTML as the root entry, with no aria-expanded", () => {
    const html = renderToString(<Menu />);
    expect(html).toContain('href="#three"');
    expect(html).not.toContain("aria-expanded");
  });

  it("composes the consumer ref with its own", () => {
    const ref = createRef<HTMLElement>();
    render(<NavigationMenu aria-label="Main" ref={ref} />);
    expect(ref.current?.localName).toBe("nav");
  });

  it("syncs aria-expanded on mount, including a panel opened before hydration", () => {
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = renderToString(<Menu />);
    open.add(host.querySelector("#b")!);
    cleanup();
    render(<Menu />, { container: host, hydrate: true });
    expect(trigger("Products").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Company").getAttribute("aria-expanded")).toBe("true");
    expect(panel("b").querySelector("button")?.hasAttribute("aria-expanded")).toBe(false);
    host.remove();
  });

  it("flips aria-expanded on native toggle events", () => {
    render(<Menu />);
    act(() => panel("a").showPopover());
    expect(trigger("Products").getAttribute("aria-expanded")).toBe("true");
    act(() => panel("b").showPopover());
    expect(trigger("Products").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Company").getAttribute("aria-expanded")).toBe("true");
  });

  it("closes a panel when focus moves outside its item, not on a null relatedTarget", () => {
    render(<Menu />);
    act(() => panel("a").showPopover());
    const one = screen.getByText("One");
    fireEvent.focusOut(trigger("Products"), { relatedTarget: one });
    expect(open.has(panel("a"))).toBe(true);
    fireEvent.focusOut(one, { relatedTarget: null });
    expect(open.has(panel("a"))).toBe(true);
    fireEvent.focusOut(one, { relatedTarget: trigger("Company") });
    expect(open.has(panel("a"))).toBe(false);
  });

  it("closes on a plain link click but not on modified, prevented or new-tab clicks", () => {
    render(<Menu />);
    act(() => panel("a").showPopover());
    const one = screen.getByText("One");
    fireEvent.click(one, { metaKey: true });
    fireEvent.click(one, { button: 1 });
    fireEvent.click(screen.getByText("Two"));
    expect(open.has(panel("a"))).toBe(true);
    const veto = (event: Event) => event.preventDefault();
    one.addEventListener("click", veto, { capture: true });
    fireEvent.click(one);
    expect(open.has(panel("a"))).toBe(true);
    one.removeEventListener("click", veto, { capture: true });
    fireEvent.click(one);
    expect(open.has(panel("a"))).toBe(false);
  });

  it("closes on a link click even when a router cancels it in React onClick", () => {
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger target="r">Docs</NavigationMenuTrigger>
            <NavigationMenuContent id="r">
              <NavigationMenuLink href="/guide" onClick={(event) => event.preventDefault()}>
                Guide
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    act(() => panel("r").showPopover());
    fireEvent.click(screen.getByText("Guide"));
    expect(open.has(panel("r"))).toBe(false);
  });

  it("closes on Navigation API navigations except a replace to the current URL", () => {
    const navigation = new EventTarget();
    Object.defineProperty(window, "navigation", { configurable: true, value: navigation });
    render(<Menu />);
    const navigate = (navigationType: string, url: string) =>
      act(() => {
        navigation.dispatchEvent(
          Object.assign(new Event("navigate"), { navigationType, destination: { url } }),
        );
      });
    act(() => panel("a").showPopover());
    navigate("replace", window.location.href);
    expect(open.has(panel("a"))).toBe(true);
    navigate("push", window.location.href);
    expect(open.has(panel("a"))).toBe(false);
    act(() => panel("a").showPopover());
    navigate("replace", new URL("/other", window.location.href).href);
    expect(open.has(panel("a"))).toBe(false);
  });

  it("ignores the navigate event that follows a link opened elsewhere", () => {
    const navigation = new EventTarget();
    Object.defineProperty(window, "navigation", { configurable: true, value: navigation });
    render(<Menu />);
    act(() => panel("a").showPopover());
    // The link's default action (after dispatch) is what fires `navigate` in WebKit.
    fireEvent.click(screen.getByText("One"), { metaKey: true });
    navigation.dispatchEvent(
      Object.assign(new Event("navigate"), {
        navigationType: "push",
        destination: { url: new URL("#one", window.location.href).href },
      }),
    );
    expect(open.has(panel("a"))).toBe(true);
  });

  it("detaches its listeners on unmount", () => {
    const abort = vi.spyOn(AbortController.prototype, "abort");
    const { unmount } = render(<Menu />);
    expect(abort).not.toHaveBeenCalled();
    unmount();
    expect(abort).toHaveBeenCalledOnce();
  });
});

describe("NavigationMenu client openOnHover", () => {
  const mouse = { pointerType: "mouse" };

  it("does nothing on hover without the prop", () => {
    vi.useFakeTimers();
    render(<Menu />);
    fireEvent.pointerEnter(trigger("Products"), mouse);
    act(() => vi.advanceTimersByTime(1000));
    expect(open.size).toBe(0);
  });

  it("opens after the intent delay for a mouse and ignores touch", () => {
    vi.useFakeTimers();
    render(<Menu openOnHover />);
    fireEvent.pointerEnter(trigger("Products"), { pointerType: "touch" });
    act(() => vi.advanceTimersByTime(1000));
    expect(open.size).toBe(0);
    fireEvent.pointerEnter(trigger("Products"), mouse);
    expect(open.size).toBe(0);
    act(() => vi.advanceTimersByTime(200));
    expect(open.has(panel("a"))).toBe(true);
  });

  it("switches to a sibling trigger at once and keeps the panel open across the gap", () => {
    vi.useFakeTimers();
    render(<Menu openOnHover />);
    fireEvent.pointerEnter(trigger("Products"), mouse);
    act(() => vi.advanceTimersByTime(200));
    fireEvent.pointerLeave(trigger("Products"), { ...mouse, relatedTarget: trigger("Company") });
    expect(open.has(panel("b"))).toBe(true);
    expect(open.has(panel("a"))).toBe(false);
    fireEvent.pointerLeave(trigger("Company"), { ...mouse, relatedTarget: panel("b") });
    act(() => vi.advanceTimersByTime(1000));
    expect(open.has(panel("b"))).toBe(true);
  });

  it("closes after the grace delay over the backdrop or outside the nav", () => {
    vi.useFakeTimers();
    render(<Menu openOnHover />);
    fireEvent.pointerEnter(trigger("Company"), mouse);
    act(() => vi.advanceTimersByTime(200));
    const backdrop = panel("b").querySelector("button")!;
    fireEvent.pointerEnter(backdrop, mouse);
    act(() => vi.advanceTimersByTime(100));
    expect(open.has(panel("b"))).toBe(true);
    fireEvent.pointerLeave(backdrop, { ...mouse, relatedTarget: panel("b") });
    act(() => vi.advanceTimersByTime(1000));
    expect(open.has(panel("b"))).toBe(true);
    fireEvent.pointerEnter(backdrop, mouse);
    act(() => vi.advanceTimersByTime(400));
    expect(open.has(panel("b"))).toBe(false);
    fireEvent.pointerEnter(trigger("Products"), mouse);
    act(() => vi.advanceTimersByTime(200));
    fireEvent.pointerLeave(screen.getByTestId("nav"), { ...mouse, relatedTarget: document.body });
    act(() => vi.advanceTimersByTime(400));
    expect(open.size).toBe(0);
  });

  it("cancels the click that lands right after a hover-open", () => {
    vi.useFakeTimers();
    render(<Menu openOnHover />);
    fireEvent.pointerEnter(trigger("Products"), mouse);
    act(() => vi.advanceTimersByTime(200));
    expect(fireEvent.click(trigger("Products"))).toBe(false);
    act(() => vi.advanceTimersByTime(600));
    expect(fireEvent.click(trigger("Products"))).toBe(true);
  });
});
