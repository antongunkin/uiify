import { expect, it } from "vitest";
import { ResizableHandle } from "./ResizableHandle.js";
import { ResizablePanel } from "./ResizablePanel.js";
import { ResizablePanelGroup } from "./ResizablePanelGroup.js";
import type {
  ResizableHandleProps,
  ResizableLayout,
  ResizablePanelGroupProps,
  ResizablePanelProps,
} from "./types.js";

it("accepts the Resizable type contract", () => {
  const layout = { pages: "16rem", canvas: "50%", dock: "120px" } satisfies ResizableLayout;
  const group = {
    orientation: "vertical",
    defaultLayout: layout,
    keyboardStep: "2rem",
    labels: { handle: "Resize" },
    locale: "de-DE",
    className: "extra",
    onLayoutChange: (next, details) => void [next, details.reason, details.event],
  } satisfies ResizablePanelGroupProps;
  const panel = {
    id: "pages",
    defaultSize: "16rem",
    minSize: "12rem",
    maxSize: "40%",
    style: { color: "red" },
  } satisfies ResizablePanelProps;
  const handle = {
    withHandle: true,
    disabled: true,
    "aria-label": "Resize",
  } satisfies ResizableHandleProps;

  // @ts-expect-error a unitless number is not a length
  const numeric = { id: "a", defaultSize: 50 } satisfies ResizablePanelProps;
  // @ts-expect-error a bare numeric string has no unit
  const unitless = { id: "a", defaultSize: "50" } satisfies ResizablePanelProps;
  // @ts-expect-error em is not a supported unit
  const em = { id: "a", defaultSize: "2em" } satisfies ResizablePanelProps;
  // @ts-expect-error the panel id is required
  const noId = { defaultSize: "50%" } satisfies ResizablePanelProps;
  // @ts-expect-error the orientation is horizontal or vertical
  const row = { orientation: "row" } satisfies ResizablePanelGroupProps;

  expect({ group, panel, handle, numeric, unitless, em, noId, row }).toBeTruthy();
  expect([ResizablePanelGroup, ResizablePanel, ResizableHandle]).toHaveLength(3);
});
