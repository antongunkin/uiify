"use client";
// Implementation informed by studying: Radix UI NavigationMenu, Base UI NavigationMenu, Zag.js navigation-menu, W3C APG Disclosure Navigation
// All code is independently written — see NOTICE for license details.
import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { useMergedRefs } from "../../../hooks/use-merged-refs.js";
import { NavigationMenu } from "../NavigationMenu.js";
import type { NavigationMenuClientProps } from "../types.js";

/** Hover intent before a panel opens, grace before it closes, and the click shield after it. */
const OPEN_DELAY = 150;
const CLOSE_DELAY = 300;
const CLICK_SHIELD = 500;

/** The part of the Navigation API this island reads (not in TypeScript's DOM lib yet). */
interface NavigateEventLike extends Event {
  readonly destination: { readonly url: string };
  readonly navigationType: string;
}

/**
 * Client root: the same `nav`, with native listeners on it (no React state or context). It
 * closes panels when focus leaves their item or a navigation happens, syncs `aria-expanded` for
 * engines that do not map the popover state, and adds opt-in mouse hover intent.
 */
export function NavigationMenuClient({
  openOnHover = false,
  ref,
  ...props
}: NavigationMenuClientProps): ReactElement {
  const rootRef = useRef<HTMLElement>(null);
  const mergedRef = useMergedRefs(rootRef, ref);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const off = new AbortController();
    const on = (
      target: EventTarget | undefined,
      type: string,
      listener: (event: never) => void,
      capture = false,
    ) => target?.addEventListener(type, listener as EventListener, { capture, signal: off.signal });
    const isOpen = (panel: Element) => panel.matches(":popover-open");
    const panelOf = (trigger: Element | null | undefined) =>
      trigger && document.getElementById(trigger.getAttribute("popovertarget") ?? "");
    const panels = () => [...root.querySelectorAll<HTMLElement>("[popover]")];
    const hideAll = () => {
      for (const panel of panels()) if (isOpen(panel)) panel.hidePopover();
    };
    // A trigger invokes a panel from outside it; the backdrop invokes its own panel from inside.
    const syncExpanded = (panel: Element) => {
      for (const trigger of root.querySelectorAll("[popovertarget]"))
        if (panelOf(trigger) === panel && !panel.contains(trigger))
          trigger.setAttribute("aria-expanded", String(isOpen(panel)));
    };
    for (const panel of panels()) syncExpanded(panel);

    on(root, "toggle", ({ target }: Event) => syncExpanded(target as Element), true);
    on(root, "focusout", ({ relatedTarget }: FocusEvent) => {
      // WebKit reports `null` after a pointer click; light dismiss covers pointers.
      if (!(relatedTarget instanceof Node)) return;
      for (const panel of panels())
        if (
          isOpen(panel) &&
          !(panel.closest(".uiify-navigation-menu-item") ?? panel.parentElement)?.contains(
            relatedTarget,
          )
        )
          panel.hidePopover();
    });
    // Bubble phase on the root: it runs before React's root `onClick`, where a router link
    // cancels the click, so `defaultPrevented` here means the page itself vetoed the link.
    // A link opened elsewhere (modifier, middle button, other target) leaves the panel open.
    // WebKit still fires `navigate` for it in this document, so that event is ignored too.
    let elsewhere = false;
    on(root, "click", (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (!link || !root.contains(link) || event.defaultPrevented) return;
      if (
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        (link.getAttribute("target") ?? "_self") !== "_self"
      ) {
        elsewhere = true;
        setTimeout(() => (elsewhere = false));
      } else hideAll();
    });
    // Programmatic and router navigations. A `replace` to the current URL is a state update
    // (Next.js, nuqs), not a navigation away.
    on(
      (window as { navigation?: EventTarget }).navigation,
      "navigate",
      ({ destination, navigationType }: NavigateEventLike) => {
        if (!elsewhere && (navigationType !== "replace" || destination.url !== location.href))
          hideAll();
      },
    );

    let timer = 0;
    let hoverOpenedAt = 0;
    const schedule = (delay: number, action: () => void) => {
      clearTimeout(timer);
      timer = window.setTimeout(action, delay);
    };
    const trackPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      // Where the pointer is now: the entered element, or the one entered when leaving.
      const node = (
        event.type === "pointerenter" ? event.target : event.relatedTarget
      ) as Element | null;
      if (!node?.closest || !root.contains(node) || node.closest(".uiify-navigation-menu-backdrop"))
        return schedule(CLOSE_DELAY, hideAll);
      const trigger = node.closest("[popovertarget]");
      const panel = panelOf(trigger);
      if (trigger && panel && !panel.contains(trigger)) {
        if (isOpen(panel)) return clearTimeout(timer);
        const show = () => {
          hoverOpenedAt = Date.now();
          (panel as { showPopover(options: { source: Element }): void }).showPopover({
            source: trigger,
          });
        };
        // Moving between triggers switches at once; the first open waits for intent.
        if (!panels().some(isOpen)) return schedule(OPEN_DELAY, show);
        clearTimeout(timer);
        return show();
      }
      if (panels().some((open) => isOpen(open) && open.contains(node))) clearTimeout(timer);
      else schedule(CLOSE_DELAY, hideAll);
    };
    if (openOnHover) {
      on(root, "pointerenter", trackPointer, true);
      on(root, "pointerleave", trackPointer, true);
      // The click that lands right after a hover-open would toggle the panel shut again.
      on(
        root,
        "click",
        (event: MouseEvent) => {
          const trigger = (event.target as Element).closest?.("[popovertarget]");
          const panel = panelOf(trigger);
          if (
            panel &&
            !panel.contains(trigger!) &&
            isOpen(panel) &&
            Date.now() - hoverOpenedAt < CLICK_SHIELD
          )
            event.preventDefault();
        },
        true,
      );
    }

    return () => {
      clearTimeout(timer);
      off.abort();
    };
  }, [openOnHover]);

  return <NavigationMenu {...props} ref={mergedRef} />;
}
NavigationMenuClient.displayName = "NavigationMenu";
