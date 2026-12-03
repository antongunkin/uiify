"use client";
// Focus restoration after a chip removal; see ../Chip.tsx for the research attribution.
import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { useMergedRefs } from "../../../hooks/use-merged-refs.js";
import { ChipGroup } from "../ChipGroup.js";
import type { ChipGroupClientProps } from "../types.js";

const TABBABLE =
  "a[href], area[href], button, input, select, textarea, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable='false']), [tabindex]";

/** Ask the browser: it refuses disabled, hidden and non-focusable elements itself. */
function takeFocus(element: HTMLElement): boolean {
  element.focus();
  return element.ownerDocument.activeElement === element;
}

function focusInItem(item: Element | undefined): boolean {
  if (item === undefined) return false;
  const remove = item.querySelector<HTMLElement>(".uiify-chip-remove");
  if (remove !== null && takeFocus(remove)) return true;
  // Not a visibility check: a styled toggle chip's checkbox is transparent but focusable.
  return [...item.querySelectorAll<HTMLElement>(TABBABLE)].some(
    (element) => element.tabIndex >= 0 && takeFocus(element),
  );
}

/**
 * `ChipGroup` markup with one addition: when a chip activated through its `.uiify-chip-remove`
 * leaves the list and nothing else took focus, focus moves to the remove control now at that
 * place, else to the previous item, else to a focusable group.
 */
export function ChipGroupClient({ ref, ...props }: ChipGroupClientProps): ReactElement {
  const rootRef = useRef<HTMLUListElement>(null);
  const mergedRef = useMergedRefs(rootRef, ref);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const document = root.ownerDocument;
    const off = new AbortController();
    const capture = { capture: true, signal: off.signal };
    let pending: { readonly item: Element; readonly index: number } | undefined;

    // Capture: record the place before any handler removes the chip. A client router calls
    // `preventDefault()` on its links, so that flag says nothing about the removal.
    root.addEventListener(
      "click",
      (event) => {
        const remove = (event.target as Element).closest(".uiify-chip-remove");
        if (remove === null) return;
        const index = [...root.children].findIndex((item) => item.contains(remove));
        const item = root.children[index];
        if (item !== undefined) pending = { item, index };
      },
      capture,
    );
    const forget = (event: Event) => {
      if (!event.composedPath().includes(root)) pending = undefined;
    };
    document.addEventListener("focusin", forget, capture);
    document.addEventListener("pointerdown", forget, capture);

    // `focusout` is not fired on removal by WebKit and Firefox, so watch the list itself.
    const observer = new MutationObserver(() => {
      if (pending === undefined || pending.item.parentNode === root) return;
      const { index } = pending;
      pending = undefined;
      const active = document.activeElement;
      if (active !== null && active !== document.body && active !== root) return;
      if (focusInItem(root.children[index]) || focusInItem(root.children[index - 1])) return;
      root.focus();
    });
    observer.observe(root, { childList: true });

    return () => {
      off.abort();
      observer.disconnect();
    };
  }, []);

  return <ChipGroup {...props} ref={mergedRef} />;
}
ChipGroupClient.displayName = "ChipGroupClient";
