"use client";
// Implementation informed by studying: shadcn/ui, Primer React, Mantine, MUI, daisyUI, Material Web
// All code is independently written — see NOTICE for license details.
import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { composeEventHandlers } from "../../../core/compose-event-handlers.js";
import { isComposingKeyEvent } from "../../../core/ime.js";
import { useMergedRefs } from "../../../hooks/use-merged-refs.js";
import { SidebarTrigger } from "../Sidebar.js";
import type { SidebarTriggerClientProps } from "../types.js";

/** The Navigation API event fields read here (not in TypeScript's DOM lib yet). */
interface NavigateEventLike extends Event {
  readonly destination: { readonly url: string };
  readonly navigationType: string;
}

/** The wide layout of behavior.css: the switch collapses the panel; below it the panel is a sheet. */
const WIDE = "(width >= 48rem)";

/** Input types that take no typed text: the shortcut still works while one has focus. */
const NON_TEXT_INPUTS = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

/** Focus is where Ctrl/Cmd+key belongs to text editing: a text field, select or editable host. */
function isTextEntry(node: Element | null) {
  const field = node?.closest?.(
    'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
  );
  return !!field && !(field instanceof HTMLInputElement && NON_TEXT_INPUTS.has(field.type));
}

/** A year-long, site-wide cookie the server reads to render `defaultOpen`. */
function writeCookie(name: string, open: boolean) {
  document.cookie = `${name}=${open}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * The same switch and opener, plus one effect with native listeners (no context, no React
 * state): Ctrl/Cmd+key toggles the panel, an open sheet closes on focus-out, in-panel link
 * clicks, navigations and resize to wide, and the opener's `aria-expanded` follows the sheet.
 * Toggles report through `onOpenChange` and an optional cookie; CSS stays the source of truth.
 */
export function SidebarTriggerClient({
  cookie,
  onOpenChange,
  open,
  ref,
  shortcut = "b",
  slotProps,
  target,
  ...props
}: SidebarTriggerClientProps): ReactElement {
  const rootRef = useRef<HTMLSpanElement>(null);
  const mergedRef = useMergedRefs(rootRef, ref);

  useEffect(() => {
    const root = rootRef.current;
    const panel = document.getElementById(target);
    if (!root) return;
    const input = root.querySelector<HTMLInputElement>(".uiify-sidebar-trigger-input");
    const opener = root.querySelector<HTMLButtonElement>(".uiify-sidebar-trigger-sheet");
    const wide = window.matchMedia(WIDE);
    const off = new AbortController();
    const on = (
      node: EventTarget | null | undefined,
      type: string,
      listener: (event: never) => void,
    ) => node?.addEventListener(type, listener as EventListener, { signal: off.signal });
    const isOpen = () => panel?.matches(":popover-open") === true;
    const hide = () => {
      if (isOpen()) panel?.hidePopover();
    };
    const syncExpanded = () => opener?.setAttribute("aria-expanded", String(isOpen()));

    if (shortcut !== false)
      on(document, "keydown", (event: KeyboardEvent) => {
        if (
          isComposingKeyEvent(event) ||
          event.shiftKey ||
          event.altKey ||
          !(event.ctrlKey || event.metaKey) ||
          event.key.toLowerCase() !== shortcut.toLowerCase()
        )
          return;
        if (isTextEntry(event.target as Element | null)) return;
        event.preventDefault();
        if (wide.matches) input?.click();
        else panel?.togglePopover();
      });

    if (panel) {
      syncExpanded();
      on(panel, "toggle", syncExpanded);
      on(panel, "focusout", ({ relatedTarget }: FocusEvent) => {
        // WebKit reports `null` after a pointer click; light dismiss covers pointers.
        if (relatedTarget instanceof Node && !panel.contains(relatedTarget)) hide();
      });
      // Bubble phase on the panel runs before React's root listener, where a router link
      // cancels the click, so `defaultPrevented` here means the page itself vetoed the link.
      // A link opened elsewhere (modifier, middle button, other target) keeps the sheet open;
      // WebKit still fires `navigate` for it in this document, so that event is ignored too.
      let elsewhere = false;
      on(panel, "click", (event: MouseEvent) => {
        const link = (event.target as Element).closest?.("a[href]");
        if (!link || !panel.contains(link) || event.defaultPrevented) return;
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
        } else hide();
      });
      // Router navigations; a `replace` to the current URL is a state update, not a navigation.
      on(
        (window as { navigation?: EventTarget }).navigation,
        "navigate",
        ({ destination, navigationType }: NavigateEventLike) => {
          if (!elsewhere && (navigationType !== "replace" || destination.url !== location.href))
            hide();
        },
      );
      on(wide, "change", ({ matches }: MediaQueryListEvent) => {
        if (matches) hide();
      });
    }

    return () => off.abort();
  }, [target, shortcut]);

  const input = slotProps?.input;
  return (
    <SidebarTrigger
      {...props}
      ref={mergedRef}
      target={target}
      slotProps={{
        ...slotProps,
        input: {
          ...input,
          ...(open === undefined ? {} : { checked: open, defaultChecked: undefined }),
          onChange: composeEventHandlers(input?.onChange, (event) => {
            const next = event.currentTarget.checked;
            if (cookie) writeCookie(cookie, next);
            onOpenChange?.(next);
          }),
        },
      }}
    />
  );
}
SidebarTriggerClient.displayName = "SidebarTrigger";
