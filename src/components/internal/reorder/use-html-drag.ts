"use client";
// Implementation informed by studying: React Aria Tree/useDragAndDrop, Ark UI TreeView, headless-tree, react-arborist, dnd-kit, MUI X Tree View (community).
// All code is independently written — see NOTICE.
import { useEffect, useLayoutEffect, useRef } from "react";
import type { HtmlDragHandlers, HtmlDragOptions } from "./types.js";

/** Distance from the scroller's block edges, in px, where dragging scrolls it. */
const EDGE = 24;

interface DragSession {
  readonly container: HTMLElement;
  readonly scroller: HTMLElement | null;
  speed: number;
  frame: number;
}

/** The nearest ancestor (or the element itself) that scrolls in the block direction. */
function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    // banned-read-ok: read once per drag start to find the panel to auto-scroll.
    const scrollable = /auto|scroll/.test(getComputedStyle(node).overflowY);
    // banned-read-ok: same one-time lookup; only a panel with overflow can scroll.
    if (scrollable && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

/**
 * HTML drag and drop for a container of reorderable items (a tree or a one-level list). The
 * container spreads the returned handlers; the callbacks decide what moves and where. Adds
 * `data-dragging` to the container during a drag and scrolls the nearest scrolling ancestor while
 * the pointer is within 24 px of its block edges.
 */
export function useHtmlDrag(options: HtmlDragOptions): HtmlDragHandlers {
  const latest = useRef(options);
  const session = useRef<DragSession | null>(null);
  useLayoutEffect(() => {
    latest.current = options;
  });

  const stop = () => {
    const current = session.current;
    if (!current) return;
    session.current = null;
    current.speed = 0;
    cancelAnimationFrame(current.frame);
    current.container.removeAttribute("data-dragging");
    latest.current.end();
  };
  // The dragged item may unmount without `dragend` (Firefox); unmounting ends the drag too.
  useEffect(() => stop, []);

  return {
    onDragStart(event) {
      const item = latest.current.itemOf(event.target);
      if (!item || !latest.current.start(item, event)) return;
      event.dataTransfer.effectAllowed = "move";
      const container = event.currentTarget;
      container.setAttribute("data-dragging", "");
      session.current = { container, scroller: scrollParent(container), speed: 0, frame: 0 };
    },
    onDragOver(event) {
      const current = session.current;
      if (!current) return;
      const { scroller } = current;
      if (scroller) {
        // banned-read-ok: the panel's edges are the auto-scroll input of this dragover event.
        const { top, bottom } = scroller.getBoundingClientRect();
        const y = event.clientY;
        const speed =
          y < top + EDGE
            ? -(EDGE - Math.max(y - top, 0))
            : y > bottom - EDGE
              ? EDGE - Math.max(bottom - y, 0)
              : 0;
        current.speed = speed / 2;
        if (current.speed && !current.frame) {
          const step = () => {
            current.frame = current.speed ? requestAnimationFrame(step) : 0;
            if (current.speed) scroller.scrollBy?.(0, current.speed);
          };
          current.frame = requestAnimationFrame(step);
        }
      }
      const item = latest.current.itemOf(event.target);
      const allowed = item ? latest.current.over(item, event) : false;
      if (!item) latest.current.leave();
      if (allowed) event.preventDefault();
      event.dataTransfer.dropEffect = allowed ? "move" : "none";
    },
    onDragLeave(event) {
      const current = session.current;
      if (!current || current.container.contains(event.relatedTarget as Node | null)) return;
      current.speed = 0;
      latest.current.leave();
    },
    onDrop(event) {
      if (!session.current) return;
      event.preventDefault();
      latest.current.drop();
      stop();
    },
    onDragEnd: stop,
  };
}
