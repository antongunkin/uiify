import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ScrollerClient } from "./index.js";

const rects = new Map<Element, { left: number; right: number }>();
/** A box from the map, else from a `data-rect="left right"` attribute. */
function rectOf(element: Element) {
  const [left = 0, right = 0] = (element.getAttribute("data-rect") ?? "0 0").split(" ").map(Number);
  return rects.get(element) ?? { left, right };
}
let reducedMotion = false;
let scrollBy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  rects.clear();
  reducedMotion = false;
  scrollBy = vi.fn();
  Object.assign(Element.prototype, { scrollBy });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const { left, right } = rectOf(this);
    return { left, right, width: right - left, top: 0, bottom: 0, height: 0 } as DOMRect;
  });
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: query.includes("no-preference") && !reducedMotion })),
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private readonly callback: () => void) {}
      observe() {
        this.callback();
      }
      disconnect() {}
    },
  );
  // Runs the frame at once; returning 0 leaves no pending frame behind.
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function metrics(element: HTMLElement, scrollLeft: number, scrollWidth: number, width: number) {
  Object.defineProperties(element, {
    scrollLeft: { configurable: true, value: scrollLeft },
    scrollWidth: { configurable: true, value: scrollWidth },
    clientWidth: { configurable: true, value: width },
  });
}

function Row(props: Parameters<typeof ScrollerClient>[0]) {
  return (
    <ScrollerClient buttons aria-label="Brands" data-testid="root" {...props}>
      <a href="#a">A</a>
      <a href="#b">B</a>
    </ScrollerClient>
  );
}
Row.displayName = "Row";

describe("ScrollerClient", () => {
  it("ships named, hidden, out-of-tab-order controls in server HTML", () => {
    const host = document.createElement("div");
    host.innerHTML = renderToString(<Row id="brands" />);
    const viewport = host.querySelector(".uiify-scroller-viewport")!;
    const controls = [...host.querySelectorAll("button")];
    expect(controls.map((control) => control.getAttribute("aria-label"))).toEqual([
      "Scroll back",
      "Scroll forward",
    ]);
    for (const control of controls) {
      expect(control.hidden).toBe(true);
      expect(control.type).toBe("button");
      expect(control.tabIndex).toBe(-1);
      expect(control.getAttribute("aria-controls")).toBe(viewport.id);
      expect(control.className).toBe("uiify-scroller-button uiify-button");
      expect(control.textContent).toBe("");
    }
    expect(viewport.id).toBe("brands--viewport");
  });

  it("unhides the controls after hydration without a mismatch", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(<Row />);
    document.body.append(container);
    const controls = [...container.querySelectorAll("button")];
    expect(controls.every((control) => control.hidden)).toBe(true);
    const viewportId = container.querySelector(".uiify-scroller-viewport")!.id;
    expect(viewportId).not.toBe("");
    const root = await act(async () => hydrateRoot(container, <Row />));
    expect(controls.every((control) => !control.hidden)).toBe(true);
    expect(controls[0]!.getAttribute("aria-controls")).toBe(viewportId);
    expect(error).not.toHaveBeenCalled();
    act(() => root.unmount());
    container.remove();
  });

  it("renders no controls without `buttons` and still routes the name", () => {
    render(
      <ScrollerClient aria-label="Sections">
        <a href="#a">A</a>
      </ScrollerClient>,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("region", { name: "Sections" }).tabIndex).toBe(0);
  });

  it("marks the control at each end aria-disabled and ignores a disabled press", () => {
    render(<Row />);
    const viewport = screen.getByRole("region", { name: "Brands" });
    const previous = screen.getByRole("button", { name: "Scroll back" });
    const next = screen.getByRole("button", { name: "Scroll forward" });

    metrics(viewport, 0, 1000, 400);
    fireEvent.scroll(viewport);
    expect(previous.getAttribute("aria-disabled")).toBe("true");
    expect(next.getAttribute("aria-disabled")).toBe("false");
    fireEvent.click(previous);
    expect(scrollBy).not.toHaveBeenCalled();

    metrics(viewport, 600, 1000, 400);
    fireEvent.scroll(viewport);
    expect(previous.getAttribute("aria-disabled")).toBe("false");
    expect(next.getAttribute("aria-disabled")).toBe("true");

    metrics(viewport, 0, 400, 400);
    fireEvent.scroll(viewport);
    expect(previous.getAttribute("aria-disabled")).toBe("true");
    expect(next.getAttribute("aria-disabled")).toBe("true");
  });

  it("pages toward the inline end, mirrored in RTL, smooth only without reduced motion", () => {
    const { container } = render(
      <div>
        <Row />
      </div>,
    );
    const viewport = screen.getByRole("region", { name: "Brands" });
    metrics(viewport, 0, 1000, 500);
    fireEvent.scroll(viewport);
    fireEvent.click(screen.getByRole("button", { name: "Scroll forward" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 400, behavior: "smooth" });

    (container.firstElementChild as HTMLElement).dir = "rtl";
    reducedMotion = true;
    fireEvent.click(screen.getByRole("button", { name: "Scroll forward" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -400, behavior: "instant" });
  });

  it("lets a consumer handler cancel the scroll and slot props override the defaults", () => {
    const onClick = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
    const ref = createRef<HTMLDivElement>();
    render(
      <Row
        ref={ref}
        labels={{ next: "More brands" }}
        icons={{ next: "→" }}
        slotProps={{ nextControl: { onClick, tabIndex: 0, className: "end" } }}
      />,
    );
    expect(ref.current).toBe(screen.getByTestId("root"));
    const next = screen.getByRole("button", { name: "More brands" });
    expect(next.tabIndex).toBe(0);
    expect(next.textContent).toBe("→");
    expect(next.className).toBe("uiify-scroller-button uiify-button end");
    metrics(screen.getByRole("region"), 0, 1000, 500);
    fireEvent.scroll(screen.getByRole("region"));
    fireEvent.click(next);
    expect(onClick).toHaveBeenCalledOnce();
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("centres the aria-current item on mount and when aria-current moves", async () => {
    const { container } = render(
      <ScrollerClient slotProps={{ viewport: { "data-rect": "0 400" } }}>
        <a href="#a" data-rect="0 80">
          A
        </a>
        <a href="#b" data-rect="380 460" aria-current="page">
          B
        </a>
      </ScrollerClient>,
    );
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 220, behavior: "instant" });

    const viewport = container.querySelector<HTMLElement>(".uiify-scroller-viewport")!;
    const [first, second] = [...viewport.querySelectorAll("a")];
    metrics(viewport, 300, 1000, 400);
    rects.set(first!, { left: -300, right: -220 });
    await act(async () => {
      second!.removeAttribute("aria-current");
      first!.setAttribute("aria-current", "page");
    });
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -460, behavior: "smooth" });
    expect(scrollBy).toHaveBeenCalledTimes(2);
  });

  it("scrolls a keyboard-focused item clear of the end shade and control", () => {
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (
      this: Element,
      selector: string,
    ) {
      return selector === ":focus-visible" ? true : matches.call(this, selector);
    });
    render(<Row />);
    const viewport = screen.getByRole("region", { name: "Brands" });
    metrics(viewport, 0, 1000, 400);
    fireEvent.scroll(viewport);
    const root = screen.getByTestId("root");
    const [, endEdge] = [...root.querySelectorAll(".uiify-scroller-edge")];
    const next = screen.getByRole("button", { name: "Scroll forward" });
    rects.set(viewport, { left: 0, right: 400 });
    rects.set(endEdge!, { left: 376, right: 400 });
    rects.set(next, { left: 364, right: 396 });
    const link = screen.getByRole("link", { name: "B" });
    rects.set(link, { left: 330, right: 390 });
    fireEvent.focusIn(link);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 26, behavior: "smooth" });
  });
});
