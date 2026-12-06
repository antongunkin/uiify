import { act, fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ResizableHandle } from "./ResizableHandle.js";
import { ResizablePanel } from "./ResizablePanel.js";
import { ResizablePanelGroup } from "./ResizablePanelGroup.js";
import { stubGeometry, stubPointerCapture } from "../test-utils/resizable-geometry.js";
import type { ResizableLayout } from "./types.js";

function mount(node: React.ReactElement) {
  const view = render(node);
  const group = view.getByTestId("group");
  const widths = stubGeometry(group);
  act(() => undefined);
  const handles = [...group.querySelectorAll<HTMLElement>(".uiify-resizable-handle")];
  for (const handle of handles) stubPointerCapture(handle);
  return { ...view, group, widths, handles };
}

const near = (value: number | undefined, expected: number) =>
  expect(Math.abs((value ?? Infinity) - expected)).toBeLessThan(0.6);

function dragBy(handle: HTMLElement, dx: number) {
  fireEvent.pointerDown(handle, { pointerId: 1, button: 0, buttons: 1, clientX: 0 });
  fireEvent.pointerMove(handle, { pointerId: 1, buttons: 1, clientX: dx });
  fireEvent.pointerUp(handle, { pointerId: 1, clientX: dx });
}

describe("gesture writes only the two neighbors (A-61)", () => {
  it("converts the other fills and moves the line 1:1", () => {
    const onLayoutChange = vi.fn();
    const { handles, widths } = mount(
      <ResizablePanelGroup data-testid="group" onLayoutChange={onLayoutChange}>
        <ResizablePanel id="a">A</ResizablePanel>
        <ResizableHandle aria-label="a" />
        <ResizablePanel id="b">B</ResizablePanel>
        <ResizableHandle aria-label="b" />
        <ResizablePanel id="c">C</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const start = widths();
    near(start[0], 333.3);
    dragBy(handles[0] as HTMLElement, 60);
    const end = widths();
    near(end[0], (start[0] ?? 0) + 60);
    near(end[1], (start[1] ?? 0) - 60);
    near(end[2], start[2] ?? 0);
    const layout = onLayoutChange.mock.calls[0]?.[0] as ResizableLayout;
    expect(Object.keys(layout).sort()).toEqual(["a", "b"]);
  });

  it("a fill neighbor absorbs the move and is not written", () => {
    const { handles, widths, group } = mount(
      <ResizablePanelGroup data-testid="group">
        <ResizablePanel id="a">A</ResizablePanel>
        <ResizableHandle aria-label="a" />
        <ResizablePanel id="b" defaultSize="30%">
          B
        </ResizablePanel>
        <ResizableHandle aria-label="b" />
        <ResizablePanel id="c">C</ResizablePanel>
      </ResizablePanelGroup>,
    );
    dragBy(handles[1] as HTMLElement, 60);
    near(widths()[1], 360);
    expect(group.querySelector("#c")?.hasAttribute("data-fill")).toBe(true);
    expect(
      group.querySelector<HTMLElement>("#c")?.style.getPropertyValue("--uiify-resizable-size"),
    ).toBe("");
  });

  it("restores carriers when nothing changed, so no stray conversion remains", () => {
    const onLayoutChange = vi.fn();
    const { handles, group } = mount(
      <ResizablePanelGroup data-testid="group" onLayoutChange={onLayoutChange}>
        <ResizablePanel id="a">A</ResizablePanel>
        <ResizableHandle aria-label="a" />
        <ResizablePanel id="b">B</ResizablePanel>
        <ResizableHandle aria-label="b" />
        <ResizablePanel id="c">C</ResizablePanel>
      </ResizablePanelGroup>,
    );
    dragBy(handles[0] as HTMLElement, 0);
    expect(onLayoutChange).not.toHaveBeenCalled();
    expect(group.querySelectorAll("[data-fill]")).toHaveLength(3);
  });

  it("all-sized groups: the last panel absorbs (A-07)", () => {
    const { handles, widths } = mount(
      <ResizablePanelGroup data-testid="group">
        <ResizablePanel id="a" defaultSize="50%">
          A
        </ResizablePanel>
        <ResizableHandle aria-label="a" />
        <ResizablePanel id="b" defaultSize="50%">
          B
        </ResizablePanel>
      </ResizablePanelGroup>,
    );
    dragBy(handles[0] as HTMLElement, 100);
    near(widths()[0], 600);
  });
});

describe("controlled cleanup (A-53)", () => {
  it("restores both carriers of converted fills before the callback", () => {
    let fills = -1;
    const { handles, group } = mount(
      <ResizablePanelGroup
        data-testid="group"
        layout={{}}
        onLayoutChange={() => {
          fills = group.querySelectorAll("[data-fill]").length;
        }}
      >
        <ResizablePanel id="a">A</ResizablePanel>
        <ResizableHandle aria-label="a" />
        <ResizablePanel id="b">B</ResizablePanel>
        <ResizableHandle aria-label="b" />
        <ResizablePanel id="c">C</ResizablePanel>
      </ResizablePanelGroup>,
    );
    dragBy(handles[0] as HTMLElement, 40);
    expect(fills).toBe(3);
  });
});
