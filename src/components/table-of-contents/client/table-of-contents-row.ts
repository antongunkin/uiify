/**
 * Keeps the current and the focused link of a horizontal row in view. Only the row is scrolled:
 * `scrollIntoView` also moves the page and cancels a smooth jump to the section.
 */
export function attachTableOfContentsRow(root: HTMLElement): () => void {
  const view = root.ownerDocument.defaultView!;
  let observer: IntersectionObserver | null = null;
  const reveal = (link: Element | null) => {
    const row = link?.closest(".uiify-table-of-contents-list");
    if (!link || !row || !view.IntersectionObserver) return;
    observer?.disconnect();
    // The first delivery carries both rectangles after layout, so nothing forces a reflow.
    observer = new view.IntersectionObserver(
      (entries) => {
        observer?.disconnect();
        const entry = entries.at(-1);
        if (!entry?.rootBounds) return;
        const start = entry.boundingClientRect.left - entry.rootBounds.left;
        const end = entry.boundingClientRect.right - entry.rootBounds.right;
        const left = start < 0 && end < 0 ? start : start > 0 && end > 0 ? Math.min(start, end) : 0;
        if (!left) return;
        const smooth = view.matchMedia?.("(prefers-reduced-motion: no-preference)").matches;
        row.scrollBy({ left, behavior: smooth ? "smooth" : "auto" });
      },
      { root: row },
    );
    observer.observe(link);
  };
  const focus = (event: Event) => {
    reveal((event.target as Element).closest(".uiify-table-of-contents-link"));
  };
  root.addEventListener("focusin", focus);
  reveal(root.querySelector(".uiify-table-of-contents-link[data-selected]"));
  return () => {
    observer?.disconnect();
    root.removeEventListener("focusin", focus);
  };
}
