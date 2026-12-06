"use client";

// Implementation informed by studying: react-resizable-panels, zag-js/Ark UI Splitter, allotment,
// Primer React PageLayout, React Aria table column resizing. All code is independently written — see NOTICE.
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { useEventCallback, useMergedRefs } from "@gunkin/uiify/hooks";
import { cn } from "@gunkin/uiify/core/render";
import { DEFAULT_RESIZABLE_LABELS } from "./resizable-labels.js";
import { ResizableGroupProvider } from "./resizable-context.js";
import type {
  ResizableGroupContextValue,
  ResizableLength,
  ResizablePanelEntry,
  ResizablePanelGroupProps,
} from "./types.js";

export function ResizablePanelGroup(props: ResizablePanelGroupProps): ReactElement {
  const {
    orientation = "horizontal",
    defaultLayout,
    layout,
    onLayoutChange,
    keyboardStep = "1rem",
    labels,
    locale = "en-US",
    ref,
    children,
    ...consumerProps
  } = props;
  const groupRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs<HTMLDivElement>(groupRef, ref);
  const [mountLayout] = useState(() => defaultLayout);
  const handles = useRef(new Set<() => void>());
  const panels = useRef(new Map<string, ResizablePanelEntry>());
  const emitLayoutChange = useEventCallback<
    Parameters<ResizableGroupContextValue["emitLayoutChange"]>,
    void
  >((next, details) => onLayoutChange?.(next, details));

  useEffect(() => {
    const element = groupRef.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const refresh of handles.current) refresh();
      });
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const mergedLabels = useMemo(() => ({ ...DEFAULT_RESIZABLE_LABELS, ...labels }), [labels]);
  const context = useMemo<ResizableGroupContextValue>(
    () => ({
      orientation,
      mountLayout,
      layout,
      labels: mergedLabels,
      locale,
      keyboardStep: keyboardStep as ResizableLength,
      groupRef,
      emitLayoutChange,
      registerHandle(refresh) {
        handles.current.add(refresh);
        return () => void handles.current.delete(refresh);
      },
      registerPanel(entry) {
        panels.current.set(entry.id, entry);
        return () => {
          if (panels.current.get(entry.id) === entry) panels.current.delete(entry.id);
        };
      },
      getPanelDefaultSize: (id) => panels.current.get(id)?.getDefaultSize(),
    }),
    [orientation, mountLayout, layout, mergedLabels, locale, keyboardStep, emitLayoutChange],
  );

  return (
    <ResizableGroupProvider value={context}>
      <div
        data-orientation={orientation}
        {...consumerProps}
        className={cn("uiify-resizable-panel-group", consumerProps.className)}
        ref={mergedRef}
      >
        {children}
      </div>
    </ResizableGroupProvider>
  );
}
ResizablePanelGroup.displayName = "ResizablePanelGroup";
