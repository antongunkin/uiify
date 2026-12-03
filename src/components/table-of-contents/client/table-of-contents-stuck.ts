import type { TableOfContentsStuckOptions } from "../types.js";

/** Reports whether a `position: sticky` root is pinned at its `top` inside its scroller. */
export function observeTableOfContentsStuck({
  root,
  scrollTarget,
  onStuckChange,
}: TableOfContentsStuckOptions): (() => void) | undefined {
  const doc = root.ownerDocument;
  const view = doc.defaultView!;
  if (!view.ResizeObserver || !view.IntersectionObserver) return undefined;
  const scroller = scrollTarget === undefined ? null : doc.getElementById(scrollTarget);
  let observer: IntersectionObserver | null = null;
  let applied: number | null = null;
  const read = () => {
    // banned-read-ok: Computed style values, read on mount and resize, after layout.
    const style = view.getComputedStyle(root);
    const top =
      style.position === "sticky" && style.top.endsWith("px") ? Number.parseFloat(style.top) : null;
    if (top === applied) return;
    applied = top;
    observer?.disconnect();
    observer = null;
    if (top === null) {
      onStuckChange(false);
      return;
    }
    // One pixel past `top`: a pinned element then stops being fully inside the root.
    observer = new view.IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry?.rootBounds) return;
        const { boundingClientRect: rect, rootBounds: bounds } = entry;
        onStuckChange(
          entry.intersectionRatio > 0 && rect.top < bounds.top && rect.bottom > bounds.top,
        );
      },
      { root: scroller, rootMargin: `${-(top + 1)}px 0px 0px 0px`, threshold: [1] },
    );
    observer.observe(root);
  };
  const resize = new view.ResizeObserver(read);
  // Observing again delivers once more, after the layout of the new viewport size.
  const restart = () => {
    resize.disconnect();
    resize.observe(root);
  };
  view.addEventListener("resize", restart);
  restart();
  return () => {
    observer?.disconnect();
    resize.disconnect();
    view.removeEventListener("resize", restart);
  };
}
