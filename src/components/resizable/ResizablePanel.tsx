"use client";

// Implementation informed by studying: react-resizable-panels, zag-js/Ark UI Splitter, allotment,
// Primer React PageLayout, React Aria table column resizing. All code is independently written — see NOTICE.
import { useEffect, useState, type CSSProperties, type ReactElement } from "react";
import { useEventCallback } from "@gunkin/uiify/hooks";
import { cn } from "@gunkin/uiify/core/render";
import { useResizableGroupContext } from "./resizable-context.js";
import { resolveMountSize } from "./resizable-layout.js";
import type { ResizablePanelProps } from "./types.js";

export function ResizablePanel(props: ResizablePanelProps): ReactElement {
  const { id, defaultSize, minSize, maxSize, children, style, ...consumerProps } = props;
  const context = useResizableGroupContext("Panel");
  const [mountSize] = useState(() =>
    resolveMountSize({
      id,
      layout: context.layout,
      defaultLayout: context.mountLayout,
      defaultSize,
    }),
  );
  const size =
    context.layout === undefined
      ? mountSize
      : (resolveMountSize({ id, layout: context.layout }) ?? mountSize);

  const getDefaultSize = useEventCallback(() => defaultSize);
  const { registerPanel } = context;
  useEffect(() => registerPanel({ id, getDefaultSize }), [id, registerPanel, getDefaultSize]);

  const carriers: Record<string, string> = {};
  if (size) carriers["--uiify-resizable-base-size"] = size;
  if (minSize) carriers["--uiify-resizable-min-size"] = minSize;
  if (maxSize) carriers["--uiify-resizable-max-size"] = maxSize;

  return (
    <div
      id={id}
      data-orientation={context.orientation}
      data-fill={size ? undefined : ""}
      {...consumerProps}
      className={cn("uiify-resizable-panel", consumerProps.className)}
      style={{ ...carriers, ...style } as CSSProperties}
    >
      {children}
    </div>
  );
}
ResizablePanel.displayName = "ResizablePanel";
