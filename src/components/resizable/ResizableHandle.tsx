"use client";

// Implementation informed by studying: react-resizable-panels, zag-js/Ark UI Splitter, allotment,
// Primer React PageLayout, React Aria table column resizing. All code is independently written — see NOTICE.
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
} from "react";
import { useEventCallback, useMergedRefs } from "@gunkin/uiify/hooks";
import { composeEventHandlers } from "@gunkin/uiify/core/compose-event-handlers";
import { cn } from "@gunkin/uiify/core/render";
import { resolveDirection } from "@gunkin/uiify/core/text-direction";
import { writeAria } from "./resizable-aria.js";
import { useResizableGroupContext } from "./resizable-context.js";
import {
  beginGesture,
  measureAria,
  neighbor,
  readLayout,
  restoreCarriers,
  sameLayout,
  snapshotCarriers,
  type CarrierSnapshot,
  type Gesture,
  type ResizablePrimary,
} from "./resizable-gesture.js";
import {
  beforeDeltaFromKey,
  beforeDeltaFromPointer,
  primaryIndex,
  toPx,
} from "./resizable-layout.js";
import type { ResizableHandleProps } from "./types.js";

/** Groups with a pointer gesture in progress: a second pointer on the same group is ignored. */
const activeGroups = new WeakSet<HTMLElement>();

interface PrimaryPanel {
  readonly primary: ResizablePrimary;
  readonly id: string;
}

export function ResizableHandle(props: ResizableHandleProps): ReactElement {
  const {
    withHandle,
    disabled = false,
    children,
    ref,
    onPointerDown,
    onKeyDown,
    onFocus,
    onDoubleClick,
    ...consumerProps
  } = props;
  const context = useResizableGroupContext("Handle");
  const handleRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs<HTMLDivElement>(handleRef, ref);
  const [panel, setPanel] = useState<PrimaryPanel | null>(null);
  const drag = useRef<{ cancel: () => void } | null>(null);
  const focusSnapshot = useRef<CarrierSnapshot | null>(null);
  const keyChanged = useRef(false);
  const horizontal = context.orientation === "horizontal";

  // Activation: the handle becomes a separator only once the client knows its neighbors.
  useEffect(() => {
    const element = handleRef.current;
    const before = element ? neighbor(element, false) : null;
    const after = element ? neighbor(element, true) : null;
    if (!before || !after) return;
    const primary = primaryIndex(before.hasAttribute("data-fill"), after.hasAttribute("data-fill"));
    setPanel({ primary, id: (primary === "before" ? before : after).id });
  }, []);

  const refresh = useEventCallback(() => {
    const element = handleRef.current;
    if (!element || !panel) return;
    const snapshot = measureAria(element, context.orientation, panel.primary);
    if (snapshot) writeAria(element, snapshot, context.labels, context.locale, consumerProps);
  });

  const { registerHandle } = context;
  useEffect(() => (panel ? registerHandle(refresh) : undefined), [panel, registerHandle, refresh]);
  // After every render (a controlled layout may have changed the sizes) and after activation.
  useEffect(() => {
    refresh();
  });
  useEffect(
    () => () => {
      drag.current?.cancel();
    },
    [],
  );

  const takeSnapshot = () => {
    const group = handleRef.current?.parentElement;
    focusSnapshot.current = group ? snapshotCarriers(group) : null;
    keyChanged.current = false;
  };

  const begin = (): Gesture | null => {
    const element = handleRef.current;
    if (!element || !panel) return null;
    return beginGesture(
      element,
      context.orientation,
      panel.primary,
      context.layout !== undefined,
      context.emitLayoutChange,
      context.getPanelDefaultSize,
    );
  };

  const showAria = (gesture: Gesture) => {
    const element = handleRef.current;
    if (element) writeAria(element, gesture.aria(), context.labels, context.locale, consumerProps);
  };

  const handlePointerDown = useEventCallback((event: PointerEvent<HTMLDivElement>) => {
    const element = event.currentTarget;
    const group = element.parentElement;
    if (disabled || !panel || !group || event.button !== 0 || activeGroups.has(group)) return;
    event.preventDefault(); // WebKit would start a text selection
    element.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    const gesture = begin();
    if (!gesture) return;
    const { pointerId, clientX, clientY } = event;
    const rtl = resolveDirection(element) === "rtl";
    let done = false;

    const end = (commit: boolean, source: Event | null) => {
      if (done) return;
      done = true;
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("lostpointercapture", up);
      window.removeEventListener("blur", up);
      try {
        element.releasePointerCapture(pointerId);
      } catch {
        // The capture is already gone.
      }
      group.removeAttribute("data-resizing");
      activeGroups.delete(group);
      drag.current = null;
      try {
        if (commit) gesture.commit("pointer", source);
        else gesture.cancel();
      } finally {
        takeSnapshot();
        refresh();
      }
    };
    const up = (source: Event) => end(true, source);
    const move = (source: globalThis.PointerEvent) => {
      if (source.pointerId !== pointerId) return;
      if (source.buttons === 0) return end(true, source);
      const physical = horizontal ? source.clientX - clientX : source.clientY - clientY;
      gesture.apply(
        beforeDeltaFromPointer(physical / gesture.scale, {
          orientation: context.orientation,
          rtl,
        }),
      );
      showAria(gesture);
    };

    activeGroups.add(group);
    drag.current = { cancel: () => end(false, null) };
    group.setAttribute("data-resizing", "");
    try {
      element.setPointerCapture(pointerId);
    } catch {
      // Synthetic or already-ended pointers cannot be captured; the gesture still works.
    }
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("lostpointercapture", up);
    window.addEventListener("blur", up);
  });

  const handleKeyDown = useEventCallback((event: KeyboardEvent<HTMLDivElement>) => {
    const element = event.currentTarget;
    if (disabled || !panel) return;
    if (drag.current) {
      if (event.key === "Escape") {
        event.preventDefault();
        drag.current.cancel();
      }
      return;
    }
    if (event.key === "Escape") {
      const snapshot = focusSnapshot.current;
      const group = element.parentElement;
      if (!keyChanged.current || !snapshot || !group) return;
      if (sameLayout(snapshot.layout, readLayout(group))) return;
      event.preventDefault();
      if (context.layout === undefined) restoreCarriers(snapshot);
      keyChanged.current = false;
      context.emitLayoutChange(snapshot.layout, { reason: "escape", event: event.nativeEvent });
      return;
    }
    const direction = {
      orientation: context.orientation,
      rtl: resolveDirection(element) === "rtl",
    };
    const isArrow =
      beforeDeltaFromKey(event.key, { ...direction, stepPx: 1, shift: false }) !== null;
    const isEdge = event.key === "Home" || event.key === "End";
    if (!isArrow && !isEdge) return;
    event.preventDefault();
    const gesture = begin();
    if (!gesture) return;
    if (isEdge) {
      const smallest = event.key === "Home";
      const toBefore = panel.primary === "before" ? smallest : !smallest;
      gesture.apply(toBefore ? gesture.range.min : gesture.range.max);
    } else {
      const step = toPx(context.keyboardStep, gesture.lengths);
      gesture.apply(
        beforeDeltaFromKey(event.key, { ...direction, stepPx: step, shift: event.shiftKey }) ?? 0,
      );
    }
    showAria(gesture);
    keyChanged.current = true;
    gesture.commit("keyboard", event.nativeEvent);
  });

  const handleDoubleClick = useEventCallback((event: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const gesture = begin();
    if (!gesture) return;
    gesture.reset(event.nativeEvent);
    takeSnapshot();
    refresh();
  });

  const handleFocus = useEventCallback(() => {
    if (!drag.current) takeSnapshot();
    refresh();
  });

  const active = panel !== null;
  const named =
    consumerProps["aria-label"] === undefined && consumerProps["aria-labelledby"] === undefined;
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the role is added after hydration; before it the handle is inert and aria-hidden.
    <div
      aria-hidden={active ? undefined : "true"}
      role={active ? "separator" : undefined}
      tabIndex={active && !disabled ? 0 : undefined}
      aria-orientation={active ? (horizontal ? "vertical" : "horizontal") : undefined}
      aria-controls={panel?.id}
      aria-disabled={active && disabled ? "true" : undefined}
      aria-label={active && named ? context.labels.handle : undefined}
      data-orientation={context.orientation}
      data-disabled={disabled ? "" : undefined}
      {...consumerProps}
      onPointerDown={composeEventHandlers(onPointerDown, handlePointerDown)}
      onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
      onDoubleClick={composeEventHandlers(onDoubleClick, handleDoubleClick)}
      onFocus={composeEventHandlers(
        onFocus as ((event: FocusEvent<HTMLDivElement>) => void) | undefined,
        handleFocus,
      )}
      className={cn("uiify-resizable-handle", consumerProps.className)}
      ref={mergedRef}
    >
      {withHandle ? <div className="uiify-resizable-handle-grip" aria-hidden="true" /> : null}
      {children}
    </div>
  );
}
ResizableHandle.displayName = "ResizableHandle";
