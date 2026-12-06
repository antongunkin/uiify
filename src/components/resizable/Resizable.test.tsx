import { act, fireEvent, render } from "@testing-library/react";
import { Profiler, createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { ResizableHandle } from "./ResizableHandle.js";
import { ResizablePanel } from "./ResizablePanel.js";
import { ResizablePanelGroup } from "./ResizablePanelGroup.js";
import { stubGeometry, stubPointerCapture } from "../test-utils/resizable-geometry.js";
import type { ResizableLayout, ResizablePanelGroupProps } from "./types.js";

function Editor(props: Partial<ResizablePanelGroupProps> = {}) {
  return (
    <ResizablePanelGroup data-testid="group" {...props}>
      <ResizablePanel id="pages" defaultSize="16rem" minSize="12rem" maxSize="40%">
        Pages
      </ResizablePanel>
      <ResizableHandle aria-label="Resize pages panel" />
      <ResizablePanel id="canvas" minSize="20rem">
        Canvas
      </ResizablePanel>
      <ResizableHandle aria-label="Resize properties panel" />
      <ResizablePanel id="properties" defaultSize="18rem" minSize="14rem" maxSize="30%">
        Properties
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

Editor.displayName = "Editor";

function setup(node = <Editor />) {
  const view = render(node);
  const group = view.getByTestId("group");
  const widths = stubGeometry(group);
  // Handles activate after mount, so re-measure with the stub in place.
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
  const handles = [...group.querySelectorAll<HTMLElement>(".uiify-resizable-handle")];
  for (const handle of handles) stubPointerCapture(handle);
  return { ...view, group, widths, handles };
}

function drag(handle: HTMLElement, dx: number, steps = 4) {
  fireEvent.pointerDown(handle, { pointerId: 1, button: 0, buttons: 1, clientX: 100, clientY: 0 });
  for (let step = 1; step <= steps; step += 1) {
    fireEvent.pointerMove(handle, {
      pointerId: 1,
      buttons: 1,
      clientX: 100 + (dx * step) / steps,
      clientY: 0,
    });
  }
  fireEvent.pointerUp(handle, { pointerId: 1, buttons: 0, clientX: 100 + dx, clientY: 0 });
}

describe("server markup (A-03)", () => {
  const html = renderToStaticMarkup(<Editor />);
  it("renders carriers, fill and an inert handle", () => {
    expect(html).toContain("--uiify-resizable-base-size:16rem");
    expect(html).toContain("--uiify-resizable-min-size:12rem");
    expect(html).toContain("--uiify-resizable-max-size:40%");
    expect(html).toMatch(/id="canvas"[^>]*data-fill|data-fill[^>]*id="canvas"/);
    expect(html).not.toMatch(/id="pages"[^>]*data-fill/);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('role="separator"');
    expect(html).not.toContain("tabindex");
    expect(html).not.toContain("aria-valuenow");
    expect(html).not.toContain("data-resizing");
    expect(html).not.toContain("data-uiify");
    expect(html).not.toContain("--uiify-resizable-size:");
  });
});

describe("activation and ARIA (A-42, A-43)", () => {
  it("becomes a named separator with values after mount", () => {
    const { handles } = setup();
    const [first, second] = handles;
    expect(first?.getAttribute("role")).toBe("separator");
    expect(first?.getAttribute("tabindex")).toBe("0");
    expect(first?.hasAttribute("aria-hidden")).toBe(false);
    expect(first?.getAttribute("aria-orientation")).toBe("vertical");
    expect(first?.getAttribute("aria-controls")).toBe("pages");
    expect(first?.getAttribute("aria-label")).toBe("Resize pages panel");
    expect(second?.getAttribute("aria-controls")).toBe("properties");
    fireEvent.focus(first as HTMLElement);
    expect(first?.getAttribute("aria-valuenow")).toBe("256");
    expect(first?.getAttribute("aria-valuemin")).toBe("192");
    expect(first?.getAttribute("aria-valuemax")).toBe("392");
    expect(first?.getAttribute("aria-valuetext")).toBe("256 pixels");
  });

  it("uses the label fallback, labels override and locale formatting", () => {
    const { container } = render(
      <ResizablePanelGroup
        locale="de-DE"
        labels={{ valuePixels: "{value} Pixel", handle: "Größe ändern" }}
        data-testid="g"
      >
        <ResizablePanel id="a" defaultSize="1024px">
          A
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel id="b">B</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const group = container.querySelector<HTMLElement>("[data-testid=g]") as HTMLElement;
    stubGeometry(group, 2000);
    const handle = group.querySelector<HTMLElement>(".uiify-resizable-handle") as HTMLElement;
    fireEvent.focus(handle);
    expect(handle.getAttribute("aria-label")).toBe("Größe ändern");
    expect(handle.getAttribute("aria-valuetext")).toBe("1.024 Pixel");
  });

  it("flips aria-orientation for a vertical group and keeps data-orientation on every part (A-47)", () => {
    const { group, handles } = setup(<Editor orientation="vertical" />);
    expect(handles[0]?.getAttribute("aria-orientation")).toBe("horizontal");
    for (const part of group.querySelectorAll("[class*='uiify-resizable']")) {
      expect(part.getAttribute("data-orientation") ?? "vertical").toBe("vertical");
    }
    expect(group.getAttribute("data-orientation")).toBe("vertical");
  });
});

describe("pointer (A-14, A-49)", () => {
  it("moves the line, commits once and lists sized panels", () => {
    const onLayoutChange = vi.fn();
    const { handles, widths, group } = setup(<Editor onLayoutChange={onLayoutChange} />);
    const [first] = handles as [HTMLElement];
    expect(widths()).toEqual([256, 456, 288]);
    fireEvent.pointerDown(first, { pointerId: 1, button: 0, buttons: 1, clientX: 100 });
    expect(group.hasAttribute("data-resizing")).toBe(true);
    fireEvent.pointerMove(first, { pointerId: 1, buttons: 1, clientX: 164 });
    expect(widths()).toEqual([320, 392, 288]);
    expect(onLayoutChange).not.toHaveBeenCalled();
    fireEvent.pointerUp(first, { pointerId: 1, buttons: 0, clientX: 164 });
    expect(group.hasAttribute("data-resizing")).toBe(false);
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    expect(onLayoutChange.mock.calls[0]).toEqual([
      { pages: "20rem", properties: "18rem" },
      { reason: "pointer", event: expect.any(Event) },
    ]);
  });

  it("clamps at the neighbors' limits and does not commit an unchanged layout", () => {
    const onLayoutChange = vi.fn();
    const { handles, widths } = setup(<Editor onLayoutChange={onLayoutChange} />);
    drag(handles[0] as HTMLElement, 900);
    expect(widths()[0]).toBe(392);
    onLayoutChange.mockClear();
    drag(handles[0] as HTMLElement, 100);
    drag(handles[0] as HTMLElement, -100);
    expect(onLayoutChange).toHaveBeenCalledTimes(0 + 1);
  });

  it("ignores the right button, a second gesture and disabled handles (A-17, A-21)", () => {
    const onLayoutChange = vi.fn();
    const { handles, group } = setup(<Editor onLayoutChange={onLayoutChange} />);
    fireEvent.pointerDown(handles[0] as HTMLElement, { pointerId: 1, button: 2, buttons: 2 });
    expect(group.hasAttribute("data-resizing")).toBe(false);
    fireEvent.pointerDown(handles[0] as HTMLElement, { pointerId: 1, button: 0, buttons: 1 });
    fireEvent.pointerDown(handles[1] as HTMLElement, { pointerId: 2, button: 0, buttons: 1 });
    fireEvent.pointerMove(handles[1] as HTMLElement, { pointerId: 2, buttons: 1, clientX: 50 });
    fireEvent.pointerUp(handles[1] as HTMLElement, { pointerId: 2 });
    expect(group.hasAttribute("data-resizing")).toBe(true);
    fireEvent.pointerCancel(handles[0] as HTMLElement, { pointerId: 1 });
    expect(group.hasAttribute("data-resizing")).toBe(false);
    expect(onLayoutChange).not.toHaveBeenCalled();
  });

  it("ends on a buttonless move, on blur and commits exactly once (A-18, A-19)", () => {
    const onLayoutChange = vi.fn();
    const { handles, group } = setup(<Editor onLayoutChange={onLayoutChange} />);
    const first = handles[0] as HTMLElement;
    fireEvent.pointerDown(first, { pointerId: 1, button: 0, buttons: 1, clientX: 0 });
    fireEvent.pointerMove(first, { pointerId: 1, buttons: 1, clientX: 32 });
    fireEvent.pointerMove(first, { pointerId: 1, buttons: 0, clientX: 40 });
    fireEvent.pointerUp(first, { pointerId: 1 });
    fireEvent.pointerCancel(first, { pointerId: 1 });
    expect(group.hasAttribute("data-resizing")).toBe(false);
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(first, { pointerId: 1, button: 0, buttons: 1, clientX: 0 });
    fireEvent.pointerMove(first, { pointerId: 1, buttons: 1, clientX: 16 });
    fireEvent(window, new Event("blur"));
    expect(group.hasAttribute("data-resizing")).toBe(false);
    expect(onLayoutChange).toHaveBeenCalledTimes(2);
  });

  it("Escape during a drag restores the start sizes without a callback (A-41)", () => {
    const onLayoutChange = vi.fn();
    const { handles, widths, group } = setup(<Editor onLayoutChange={onLayoutChange} />);
    const first = handles[0] as HTMLElement;
    fireEvent.pointerDown(first, { pointerId: 1, button: 0, buttons: 1, clientX: 0 });
    fireEvent.pointerMove(first, { pointerId: 1, buttons: 1, clientX: 64 });
    expect(widths()[0]).toBe(320);
    fireEvent.keyDown(first, { key: "Escape" });
    expect(widths()[0]).toBe(256);
    expect(group.hasAttribute("data-resizing")).toBe(false);
    fireEvent.pointerUp(first, { pointerId: 1 });
    expect(onLayoutChange).not.toHaveBeenCalled();
  });

  it("cleans up when unmounted during a drag (A-26)", () => {
    const { handles, group, unmount } = setup();
    fireEvent.pointerDown(handles[0] as HTMLElement, { pointerId: 1, button: 0, buttons: 1 });
    expect(group.hasAttribute("data-resizing")).toBe(true);
    unmount();
    expect(group.hasAttribute("data-resizing")).toBe(false);
  });

  it("mirrors the pointer in RTL (A-34)", () => {
    const { handles, widths } = setup(
      <div dir="rtl">
        <Editor />
      </div>,
    );
    const first = handles[0] as HTMLElement;
    first.matches = ((selector: string) => selector === ":dir(rtl)") as never;
    drag(first, -64);
    expect(widths()[0]).toBe(320);
  });
});

describe("keyboard (A-31 … A-34, A-38, A-41)", () => {
  it("steps by 1rem, Shift by 4 and honours the limits", () => {
    const onLayoutChange = vi.fn();
    const { handles, widths } = setup(<Editor onLayoutChange={onLayoutChange} />);
    const first = handles[0] as HTMLElement;
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(widths()[0]).toBe(272);
    fireEvent.keyDown(first, { key: "ArrowLeft", shiftKey: true });
    expect(widths()[0]).toBe(208);
    fireEvent.keyDown(first, { key: "Home" });
    expect(widths()[0]).toBe(192);
    fireEvent.keyDown(first, { key: "End" });
    expect(widths()[0]).toBe(392);
    expect(onLayoutChange).toHaveBeenCalledTimes(4);
    expect(onLayoutChange.mock.calls[0]?.[1]).toMatchObject({ reason: "keyboard" });
  });

  it("skips unhandled keys without preventDefault and honours a consumer veto", () => {
    const veto = vi.fn((event: { key: string; preventDefault: () => void }) => {
      if (event.key === "ArrowRight") event.preventDefault();
    });
    const { handles, widths } = setup(
      <ResizablePanelGroup data-testid="group">
        <ResizablePanel id="a" defaultSize="20%">
          A
        </ResizablePanel>
        <ResizableHandle aria-label="x" onKeyDown={veto} />
        <ResizablePanel id="b">B</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const handle = handles[0] as HTMLElement;
    expect(fireEvent.keyDown(handle, { key: "ArrowUp" })).toBe(true);
    expect(fireEvent.keyDown(handle, { key: "Enter" })).toBe(true);
    veto.mockClear();
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(veto).toHaveBeenCalled();
    expect(widths()[0]).toBe(200);
  });

  it("moves in the arrow's direction in RTL and in a vertical group", () => {
    const rtl = setup(<Editor />);
    const first = rtl.handles[0] as HTMLElement;
    first.matches = ((selector: string) => selector === ":dir(rtl)") as never;
    fireEvent.keyDown(first, { key: "ArrowLeft" });
    expect(rtl.widths()[0]).toBe(272);
    rtl.unmount();
    const vertical = setup(<Editor orientation="vertical" />);
    const handle = vertical.handles[0] as HTMLElement;
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(vertical.widths()[0]).toBe(256);
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    expect(vertical.widths()[0]).toBe(272);
  });

  it("Escape restores the size from focus once and is not handled otherwise (A-41)", () => {
    const onLayoutChange = vi.fn();
    const { handles, widths } = setup(<Editor onLayoutChange={onLayoutChange} />);
    const first = handles[0] as HTMLElement;
    expect(fireEvent.keyDown(first, { key: "Escape" })).toBe(true);
    fireEvent.focus(first);
    fireEvent.keyDown(first, { key: "ArrowRight" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    onLayoutChange.mockClear();
    expect(fireEvent.keyDown(first, { key: "Escape" })).toBe(false);
    expect(widths()[0]).toBe(256);
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    expect(onLayoutChange.mock.calls[0]?.[1]).toMatchObject({ reason: "escape" });
    expect(fireEvent.keyDown(first, { key: "Escape" })).toBe(true);
  });

  it("a disabled handle is not focusable and ignores keys (A-38)", () => {
    const onLayoutChange = vi.fn();
    const { handles, widths } = setup(
      <ResizablePanelGroup data-testid="group" onLayoutChange={onLayoutChange}>
        <ResizablePanel id="a" defaultSize="20%">
          A
        </ResizablePanel>
        <ResizableHandle aria-label="x" disabled />
        <ResizablePanel id="b">B</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const handle = handles[0] as HTMLElement;
    expect(handle.hasAttribute("tabindex")).toBe(false);
    expect(handle.getAttribute("aria-disabled")).toBe("true");
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    drag(handle, 50);
    expect(widths()[0]).toBe(200);
    expect(onLayoutChange).not.toHaveBeenCalled();
  });
});

describe("reset (A-50, A-46)", () => {
  it("returns a panel to defaultSize and a fill panel to fill", () => {
    const onLayoutChange = vi.fn();
    const { handles, widths, group } = setup(<Editor onLayoutChange={onLayoutChange} />);
    drag(handles[0] as HTMLElement, 80);
    onLayoutChange.mockClear();
    fireEvent.doubleClick(handles[0] as HTMLElement);
    expect(widths()[0]).toBe(256);
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    expect(onLayoutChange.mock.calls[0]?.[1]).toMatchObject({ reason: "reset" });
    expect(group.querySelector("#canvas")?.hasAttribute("data-fill")).toBe(true);
    onLayoutChange.mockClear();
    fireEvent.doubleClick(handles[0] as HTMLElement);
    expect(onLayoutChange).not.toHaveBeenCalled();
  });

  it("is vetoed by a consumer preventDefault", () => {
    const { handles, widths } = setup(
      <ResizablePanelGroup data-testid="group">
        <ResizablePanel id="a" defaultSize="20%">
          A
        </ResizablePanel>
        <ResizableHandle aria-label="x" onDoubleClick={(event) => event.preventDefault()} />
        <ResizablePanel id="b">B</ResizablePanel>
      </ResizablePanelGroup>,
    );
    drag(handles[0] as HTMLElement, 100);
    fireEvent.doubleClick(handles[0] as HTMLElement);
    expect(widths()[0]).toBe(300);
  });
});

describe("controlled layout (A-53, A-54, A-55)", () => {
  function Controlled({ accept }: { accept: boolean }) {
    const [layout, setLayout] = useState<ResizableLayout>({ pages: "16rem", properties: "18rem" });
    return (
      <Editor
        layout={layout}
        onLayoutChange={(next) => {
          if (accept) setLayout(next);
        }}
      />
    );
  }

  Controlled.displayName = "Controlled";

  it("keeps an accepted change and snaps a rejected one back", () => {
    for (const [accept, expected] of [
      [true, 320],
      [false, 256],
    ] as const) {
      const { handles, widths, unmount } = setup(<Controlled accept={accept} />);
      drag(handles[0] as HTMLElement, 64);
      expect(widths()[0]).toBe(expected);
      unmount();
    }
  });

  it("clears live carriers before the app's callback runs", () => {
    let seen: string | undefined;
    const { handles, group } = setup(
      <Editor
        layout={{ pages: "16rem", properties: "18rem" }}
        onLayoutChange={() => {
          seen = group
            .querySelector<HTMLElement>("#pages")
            ?.style.getPropertyValue("--uiify-resizable-size");
        }}
      />,
    );
    drag(handles[0] as HTMLElement, 64);
    expect(seen).toBe("");
  });

  it("ignores later defaultSize and defaultLayout changes (A-54)", () => {
    const { rerender, group, widths } = setup(<Editor defaultLayout={{ pages: "20rem" }} />);
    expect(widths()[0]).toBe(320);
    rerender(<Editor defaultLayout={{ pages: "30rem" }} />);
    expect(
      group
        .querySelector<HTMLElement>("#pages")
        ?.style.getPropertyValue("--uiify-resizable-base-size"),
    ).toBe("20rem");
  });

  it("finishes cleanup when onLayoutChange throws (A-55)", () => {
    const { handles, group } = setup(
      <Editor
        onLayoutChange={() => {
          throw new Error("boom");
        }}
      />,
    );
    const first = handles[0] as HTMLElement;
    fireEvent.pointerDown(first, { pointerId: 1, button: 0, buttons: 1, clientX: 0 });
    fireEvent.pointerMove(first, { pointerId: 1, buttons: 1, clientX: 32 });
    const swallow = (event: ErrorEvent) => event.preventDefault();
    window.addEventListener("error", swallow);
    try {
      fireEvent.pointerUp(first, { pointerId: 1 });
    } catch {
      // The native listener rethrows asynchronously in some environments.
    }
    window.removeEventListener("error", swallow);
    expect(group.hasAttribute("data-resizing")).toBe(false);
  });
});

describe("consumer props (A-46)", () => {
  it("lets consumer attributes, style, className and ref win", () => {
    const groupRef = createRef<HTMLDivElement>();
    const handleRef = createRef<HTMLDivElement>();
    const { container } = render(
      <ResizablePanelGroup ref={groupRef} className="mine" style={{ color: "red" }}>
        <ResizablePanel
          id="a"
          defaultSize="20%"
          style={{ ["--uiify-resizable-base-size" as string]: "5px" }}
        >
          A
        </ResizablePanel>
        <ResizableHandle
          ref={handleRef}
          className="mine"
          aria-label="Named"
          aria-controls="custom"
          data-extra="1"
          aria-valuenow={7}
        />
        <ResizablePanel id="b">B</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const handle = container.querySelector(".uiify-resizable-handle") as HTMLElement;
    stubGeometry(container.firstElementChild as HTMLElement);
    fireEvent.focus(handle);
    expect(groupRef.current?.className).toContain("mine");
    expect(handleRef.current).toBe(handle);
    expect(handle.getAttribute("aria-controls")).toBe("custom");
    expect(handle.getAttribute("aria-valuenow")).toBe("7");
    expect(handle.getAttribute("data-extra")).toBe("1");
    expect(
      container
        .querySelector<HTMLElement>("#a")
        ?.style.getPropertyValue("--uiify-resizable-base-size"),
    ).toBe("5px");
  });
});

describe("render budget (A-56)", () => {
  it("does not re-render panel content during a drag", () => {
    let renders = 0;
    const { handles } = setup(
      <ResizablePanelGroup data-testid="group">
        <ResizablePanel id="a" defaultSize="20%">
          <Profiler id="a" onRender={() => (renders += 1)}>
            A
          </Profiler>
        </ResizablePanel>
        <ResizableHandle aria-label="x" />
        <ResizablePanel id="b">B</ResizablePanel>
      </ResizablePanelGroup>,
    );
    renders = 0;
    fireEvent.pointerDown(handles[0] as HTMLElement, {
      pointerId: 1,
      button: 0,
      buttons: 1,
      clientX: 0,
    });
    for (let x = 1; x <= 20; x += 1) {
      fireEvent.pointerMove(handles[0] as HTMLElement, {
        pointerId: 1,
        buttons: 1,
        clientX: x * 3,
      });
    }
    expect(renders).toBe(0);
    fireEvent.pointerUp(handles[0] as HTMLElement, { pointerId: 1 });
  });
});
