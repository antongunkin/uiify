"use client";
// API research: Radix UI ScrollArea, Base UI ScrollArea, MUI Tabs (scrollable); independently authored from UIify design notes.
import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import type { MouseEvent, ReactElement } from "react";
import { cn } from "../../../core/class-names.js";
import { resolveDirection } from "../../../core/text-direction.js";
import { useMergedRefs } from "../../../hooks/use-merged-refs.js";
import { ScrollerMarkup } from "../ScrollerMarkup.js";
import type { ScrollerBox, ScrollerClientProps, ScrollerLabels } from "../types.js";
import {
  scrollerBehavior,
  scrollerCentring,
  scrollerClearance,
  scrollerClearZone,
  scrollerEdges,
  scrollerPage,
} from "./scroller-controller.js";

const defaultLabels: ScrollerLabels = { previous: "Scroll back", next: "Scroll forward" };

const noop = () => () => {};
const motion = () =>
  scrollerBehavior(matchMedia("(prefers-reduced-motion: no-preference)").matches);
// banned-read-ok: Item and overlay rects are the input; read before scrolling, never per frame.
const box = (element: Element): ScrollerBox => element.getBoundingClientRect();
const part = (root: Element, name: string) =>
  root.querySelectorAll<HTMLElement>(`:scope > .uiify-scroller-${name}`);

/**
 * The part of the viewport not covered by an active edge shade or a visible, enabled control.
 * A shade is active while there is more content on its side.
 */
function clearZone(root: Element, viewport: HTMLElement) {
  const { atStart, atEnd } = scrollerEdges(viewport);
  const obstacles: ScrollerBox[] = [];
  for (const edge of part(root, "edge"))
    if (edge.dataset["edge"] === "start" ? !atStart : !atEnd) obstacles.push(box(edge));
  for (const control of part(root, "button"))
    if (!control.hidden && control.getAttribute("aria-disabled") !== "true")
      obstacles.push(box(control));
  return scrollerClearZone(box(viewport), obstacles);
}

/**
 * Client row: the same markup plus optional previous/next buttons (unhidden after hydration),
 * `aria-disabled` controls at the ends, keyboard-focused items scrolled clear of the edges and
 * controls, and the `aria-current` item kept in view. It only ever scrolls the viewport.
 */
export function ScrollerClient({
  buttons = false,
  labels,
  icons,
  slotProps,
  ref,
  ...props
}: ScrollerClientProps): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(rootRef, ref);
  const generatedId = useId();
  // False in server HTML and during hydration, true afterwards: controls appear once they work.
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const viewportId =
    slotProps?.viewport?.id ?? (props.id === undefined ? generatedId : `${props.id}--viewport`);
  const text = { ...defaultLabels, ...labels };

  useEffect(() => {
    const root = rootRef.current;
    const viewport = root && part(root, "viewport")[0];
    if (!root || !viewport) return;
    const off = new AbortController();
    const options = { passive: true, signal: off.signal };

    let frame = 0;
    const sync = () => {
      frame = 0;
      const { atStart, atEnd } = scrollerEdges(viewport);
      for (const control of part(root, "button"))
        control.setAttribute(
          "aria-disabled",
          String(control.dataset["edge"] === "start" ? atStart : atEnd),
        );
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(sync);
    };
    viewport.addEventListener("scroll", schedule, options);
    const resize = new ResizeObserver(schedule);
    resize.observe(viewport);

    const reveal = (behavior: ScrollBehavior) => {
      const current = viewport.querySelector('[aria-current]:not([aria-current="false"])');
      const left = current ? scrollerCentring(box(current), clearZone(root, viewport)) : 0;
      if (left) viewport.scrollBy({ left, behavior });
    };
    reveal("instant");
    // Persistent layouts and scroll-spy tabs move `aria-current` without a remount.
    const mutations = new MutationObserver(() => reveal(motion()));
    mutations.observe(viewport, { subtree: true, attributeFilter: ["aria-current"] });

    viewport.addEventListener(
      "focusin",
      ({ target }) => {
        // Keyboard focus only: scrolling under a pointer between press and release loses the click.
        if (
          !(target instanceof Element) ||
          target === viewport ||
          !target.matches(":focus-visible")
        )
          return;
        const left = scrollerClearance(
          box(target),
          clearZone(root, viewport),
          resolveDirection(viewport) === "rtl",
        );
        if (left) viewport.scrollBy({ left, behavior: motion() });
      },
      options,
    );

    return () => {
      off.abort();
      resize.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const control = (forward: boolean) => {
    const slot = forward ? slotProps?.nextControl : slotProps?.previousControl;
    const press = (event: MouseEvent<HTMLButtonElement>) => {
      slot?.onClick?.(event);
      const viewport = rootRef.current && part(rootRef.current, "viewport")[0];
      if (event.defaultPrevented || !viewport) return;
      if (event.currentTarget.getAttribute("aria-disabled") === "true") return;
      // banned-read-ok: The page size is the visible width, read once per press before scrolling.
      const width = viewport.clientWidth;
      viewport.scrollBy({
        left: scrollerPage(width, forward, resolveDirection(viewport) === "rtl"),
        behavior: motion(),
      });
    };
    return (
      <button
        type="button"
        data-edge={forward ? "end" : "start"}
        data-variant="outline"
        data-size="icon-sm"
        aria-controls={viewportId}
        aria-label={forward ? text.next : text.previous}
        tabIndex={-1}
        hidden={!hydrated}
        {...slot}
        className={cn("uiify-scroller-button", "uiify-button", slot?.className)}
        onClick={press}
      >
        {forward ? icons?.next : icons?.previous}
      </button>
    );
  };

  return (
    <ScrollerMarkup
      {...props}
      ref={mergedRef}
      {...(slotProps ? { slotProps } : {})}
      viewportId={viewportId}
      after={
        buttons ? (
          <>
            {control(false)}
            {control(true)}
          </>
        ) : null
      }
    />
  );
}
ScrollerClient.displayName = "ScrollerClient";
