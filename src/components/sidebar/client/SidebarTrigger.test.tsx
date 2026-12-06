import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "./index.js";
import type { SidebarTriggerProps } from "./index.js";

// jsdom has no Popover API and no matchMedia: model the sheet's open state and the 48rem query.
const open = new Set<Element>();
const nativeMatches = Element.prototype.matches;
class FakeMediaQueryList extends EventTarget {
  matches = true;
  readonly media = "(width >= 48rem)";
}
let media: FakeMediaQueryList;

function toggle(panel: Element, force?: boolean) {
  const next = force ?? !open.has(panel);
  if (next === open.has(panel)) return;
  if (next) open.add(panel);
  else open.delete(panel);
  panel.dispatchEvent(new Event("toggle"));
}

beforeEach(() => {
  open.clear();
  media = new FakeMediaQueryList();
  Object.defineProperty(window, "matchMedia", {
    value: () => media as unknown as MediaQueryList,
    configurable: true,
  });
  vi.spyOn(Element.prototype, "matches").mockImplementation(function (
    this: Element,
    selector: string,
  ) {
    return selector === ":popover-open" ? open.has(this) : nativeMatches.call(this, selector);
  });
  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      toggle(this, true);
    },
    hidePopover(this: HTMLElement) {
      toggle(this, false);
    },
    togglePopover(this: HTMLElement) {
      toggle(this);
    },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.cookie = "sidebar_state=; max-age=0; path=/";
  Reflect.deleteProperty(window, "navigation");
  Reflect.deleteProperty(window, "matchMedia");
});

function Shell(props: Partial<SidebarTriggerProps>) {
  return (
    <SidebarProvider>
      <Sidebar id="app" aria-label="Workspace">
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="#home">Home</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href="#new" target="_blank">
                New tab
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarRail target="app" data-testid="rail" />
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger target="app" {...props} />
        <input aria-label="Plain" />
        <input type="search" aria-label="Search" />
        <input type="text" aria-label="Name" />
        <input type="checkbox" aria-label="Pin" />
        <select aria-label="Theme">
          <option>Light</option>
        </select>
        <textarea aria-label="Notes" />
        <div contentEditable suppressContentEditableWarning data-testid="editor" />
        <button type="button">Outside</button>
      </SidebarInset>
    </SidebarProvider>
  );
}
Shell.displayName = "Shell";

const switchControl = () =>
  screen.getByRole("switch", { name: "Show sidebar" }) as HTMLInputElement;
const opener = () => screen.getByRole("button", { name: "Open sidebar" });
const panel = () => document.getElementById("app")!;
const ctrlB = (target: Element = document.body, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(target, { key: "b", ctrlKey: true, ...init });

describe("SidebarTrigger (client) shortcut", () => {
  it("toggles the switch with Ctrl+B and Cmd+B on wide screens", () => {
    const onOpenChange = vi.fn();
    render(<Shell onOpenChange={onOpenChange} />);
    expect(switchControl().checked).toBe(true);
    ctrlB();
    expect(switchControl().checked).toBe(false);
    fireEvent.keyDown(document.body, { key: "B", metaKey: true });
    expect(switchControl().checked).toBe(true);
    expect(onOpenChange.mock.calls).toEqual([[false], [true]]);
  });

  it("toggles the sheet on narrow screens and leaves the switch alone", () => {
    media.matches = false;
    render(<Shell />);
    ctrlB();
    expect(open.has(panel())).toBe(true);
    expect(switchControl().checked).toBe(true);
    ctrlB();
    expect(open.has(panel())).toBe(false);
  });

  it("ignores Shift, Alt, a plain key, editable targets and IME composition", () => {
    const onOpenChange = vi.fn();
    render(<Shell onOpenChange={onOpenChange} />);
    ctrlB(document.body, { shiftKey: true });
    ctrlB(document.body, { altKey: true });
    fireEvent.keyDown(document.body, { key: "b" });
    ctrlB(screen.getByRole("textbox", { name: "Plain" }));
    ctrlB(screen.getByRole("searchbox", { name: "Search" }));
    ctrlB(screen.getByRole("textbox", { name: "Name" }));
    ctrlB(screen.getByRole("textbox", { name: "Notes" }));
    ctrlB(screen.getByRole("combobox", { name: "Theme" }));
    ctrlB(screen.getByTestId("editor"));
    ctrlB(document.body, { isComposing: true });
    ctrlB(document.body, { keyCode: 229 });
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(switchControl().checked).toBe(true);
  });

  it("toggles while the switch or another non-text control has focus", () => {
    const onOpenChange = vi.fn();
    render(<Shell onOpenChange={onOpenChange} />);
    ctrlB(switchControl());
    ctrlB(screen.getByRole("checkbox", { name: "Pin" }));
    ctrlB(screen.getByRole("button", { name: "Outside" }));
    expect(onOpenChange.mock.calls).toEqual([[false], [true], [false]]);
  });

  it("is disabled with shortcut={false} and takes another key", () => {
    const { unmount } = render(<Shell shortcut={false} />);
    ctrlB();
    expect(switchControl().checked).toBe(true);
    unmount();
    render(<Shell shortcut="k" />);
    ctrlB();
    expect(switchControl().checked).toBe(true);
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
    expect(switchControl().checked).toBe(false);
  });
});

describe("SidebarTrigger (client) state", () => {
  it("reports clicks, Space-driven changes and rail presses through onOpenChange", () => {
    const onOpenChange = vi.fn();
    render(<Shell onOpenChange={onOpenChange} />);
    fireEvent.click(switchControl());
    fireEvent.click(screen.getByTestId("rail"));
    expect(onOpenChange.mock.calls).toEqual([[false], [true]]);
  });

  it("follows a controlled open and ignores clicks until the parent updates", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Shell open={false} onOpenChange={onOpenChange} />);
    expect(switchControl().checked).toBe(false);
    expect(switchControl().hasAttribute("checked")).toBe(false);
    fireEvent.click(switchControl());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(switchControl().checked).toBe(false);
    rerender(<Shell open onOpenChange={onOpenChange} />);
    expect(switchControl().checked).toBe(true);
  });

  it("writes the cookie on every toggle", () => {
    render(<Shell cookie="sidebar_state" />);
    const cookie = vi.spyOn(document, "cookie", "set");
    fireEvent.click(switchControl());
    expect(cookie).toHaveBeenLastCalledWith(
      "sidebar_state=false; path=/; max-age=31536000; samesite=lax",
    );
    fireEvent.click(switchControl());
    expect(cookie).toHaveBeenLastCalledWith(
      "sidebar_state=true; path=/; max-age=31536000; samesite=lax",
    );
  });

  it("lets a consumer onChange veto the reporting", () => {
    const onOpenChange = vi.fn();
    render(
      <Shell
        onOpenChange={onOpenChange}
        slotProps={{ input: { onChange: (event) => event.preventDefault() } }}
      />,
    );
    fireEvent.click(switchControl());
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("renders the server's defaultOpen on the server with no aria-expanded", () => {
    const html = renderToString(<Shell defaultOpen={false} />);
    expect(html).not.toContain("aria-expanded");
    expect(html).not.toMatch(/<input[^>]*checked/);
    expect(html).toContain('role="switch"');
  });
});

describe("SidebarTrigger (client) sheet close rules", () => {
  beforeEach(() => {
    media.matches = false;
  });

  it("keeps the opener's aria-expanded in sync from mount", () => {
    render(<Shell />);
    expect(opener().getAttribute("aria-expanded")).toBe("false");
    act(() => panel().showPopover());
    expect(opener().getAttribute("aria-expanded")).toBe("true");
    act(() => panel().hidePopover());
    expect(opener().getAttribute("aria-expanded")).toBe("false");
  });

  it("closes when focus leaves the open sheet, not when it moves inside", () => {
    render(<Shell />);
    act(() => panel().showPopover());
    const home = screen.getByText("Home");
    fireEvent.focusOut(home, { relatedTarget: screen.getByText("New tab") });
    expect(open.has(panel())).toBe(true);
    fireEvent.focusOut(home, { relatedTarget: null });
    expect(open.has(panel())).toBe(true);
    fireEvent.focusOut(home, { relatedTarget: screen.getByRole("button", { name: "Outside" }) });
    expect(open.has(panel())).toBe(false);
  });

  it("closes on a plain link click, also when a router prevents the default later", () => {
    render(<Shell />);
    act(() => panel().showPopover());
    fireEvent.click(screen.getByText("New tab"));
    fireEvent.click(screen.getByText("Home"), { ctrlKey: true });
    expect(open.has(panel())).toBe(true);
    const home = screen.getByText("Home");
    // A router cancels the click in a listener that runs after the panel's (React's root one).
    document.addEventListener("click", (event) => event.preventDefault(), { once: true });
    fireEvent.click(home);
    expect(open.has(panel())).toBe(false);
  });

  it("closes on a navigation but not on a same-URL replace, and when the screen widens", () => {
    const navigation = new EventTarget();
    Object.defineProperty(window, "navigation", { value: navigation, configurable: true });
    render(<Shell />);
    act(() => panel().showPopover());
    const navigate = (navigationType: string, url: string) =>
      act(() => {
        navigation.dispatchEvent(
          Object.assign(new Event("navigate"), { navigationType, destination: { url } }),
        );
      });
    navigate("replace", location.href);
    expect(open.has(panel())).toBe(true);
    navigate("push", `${location.origin}/next`);
    expect(open.has(panel())).toBe(false);
    act(() => panel().showPopover());
    act(() => {
      media.dispatchEvent(Object.assign(new Event("change"), { matches: false }));
    });
    expect(open.has(panel())).toBe(true);
    act(() => {
      media.dispatchEvent(Object.assign(new Event("change"), { matches: true }));
    });
    expect(open.has(panel())).toBe(false);
  });

  it("removes every listener on unmount", () => {
    const signals: AbortSignal[] = [];
    const record = (options?: boolean | AddEventListenerOptions) => {
      if (typeof options === "object" && options.signal) signals.push(options.signal);
    };
    const add = EventTarget.prototype.addEventListener;
    vi.spyOn(EventTarget.prototype, "addEventListener").mockImplementation(function (
      this: EventTarget,
      type,
      listener,
      options,
    ) {
      record(options);
      add.call(this, type, listener, options);
    });
    const onOpenChange = vi.fn();
    const { unmount } = render(<Shell onOpenChange={onOpenChange} />);
    expect(signals.length).toBeGreaterThanOrEqual(5);
    unmount();
    expect(signals.every((signal) => signal.aborted)).toBe(true);
    ctrlB();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
