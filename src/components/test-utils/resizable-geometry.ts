import { parseLength, toPx } from "../resizable/resizable-layout.js";

/**
 * jsdom has no layout. This mini flex engine derives rendered sizes from the inline carriers the
 * component writes (live size, base size, `data-fill`, min/max) so gesture tests assert real
 * outcomes: sized panels take their size, fills share the rest, the last panel fills when none does.
 */
export function stubGeometry(group: HTMLElement, groupPx = 1000, rootFontPx = 16): () => number[] {
  const panels = () =>
    [...group.children].filter((el) =>
      el.classList.contains("uiify-resizable-panel"),
    ) as HTMLElement[];
  const ctx = () => ({ rootFontPx, groupPx });
  const widths = (): number[] => {
    const list = panels();
    const hasFill = list.some((el) => el.hasAttribute("data-fill"));
    const isFill = (el: HTMLElement, index: number) =>
      el.hasAttribute("data-fill") || (!hasFill && index === list.length - 1);
    const raw = list.map((el, index) => {
      if (isFill(el, index)) return 0;
      const size =
        el.style.getPropertyValue("--uiify-resizable-size") ||
        el.style.getPropertyValue("--uiify-resizable-base-size");
      return parseLength(size) ? toPx(size, ctx()) : 0;
    });
    const sized = raw.reduce((sum, value) => sum + value, 0);
    const fills = list.filter(isFill).length;
    const share = fills ? Math.max(0, groupPx - sized) / fills : 0;
    return list.map((el, index) => {
      let value = isFill(el, index) ? share : (raw[index] ?? 0);
      const min = el.style.getPropertyValue("--uiify-resizable-min-size");
      const max = el.style.getPropertyValue("--uiify-resizable-max-size");
      if (min) value = Math.max(value, toPx(min, ctx()));
      if (max) value = Math.min(value, toPx(max, ctx()));
      return value;
    });
  };
  const horizontal = () => group.getAttribute("data-orientation") !== "vertical";
  Object.defineProperty(group, "clientWidth", { configurable: true, get: () => groupPx });
  Object.defineProperty(group, "offsetWidth", { configurable: true, get: () => groupPx });
  Object.defineProperty(group, "clientHeight", { configurable: true, get: () => groupPx });
  Object.defineProperty(group, "offsetHeight", { configurable: true, get: () => groupPx });
  // banned-read-ok: assigns a test double; nothing is measured
  group.getBoundingClientRect = () =>
    ({
      width: groupPx,
      height: groupPx,
      left: 0,
      top: 0,
      right: groupPx,
      bottom: groupPx,
      x: 0,
      y: 0,
    }) as DOMRect;
  for (const el of panels()) {
    // banned-read-ok: assigns a test double; nothing is measured
    el.getBoundingClientRect = () => {
      const index = panels().indexOf(el);
      const size = widths()[index] ?? 0;
      return {
        width: horizontal() ? size : 100,
        height: horizontal() ? 100 : size,
        left: 0,
        top: 0,
        right: size,
        bottom: size,
        x: 0,
        y: 0,
      } as DOMRect;
    };
  }
  return widths;
}

export function stubPointerCapture(element: HTMLElement): void {
  element.setPointerCapture = () => undefined;
  element.releasePointerCapture = () => undefined;
}
