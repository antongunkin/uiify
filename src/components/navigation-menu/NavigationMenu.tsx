// Implementation informed by studying: Radix UI NavigationMenu, Base UI NavigationMenu, Zag.js navigation-menu, W3C APG Disclosure Navigation
// All code is independently written — see NOTICE for license details.
import { createElement } from "react";
import type { ElementType, ReactElement } from "react";
import { cn } from "../../core/class-names.js";
import type {
  NavigationMenuContentProps,
  NavigationMenuItemProps,
  NavigationMenuLinkProps,
  NavigationMenuListProps,
  NavigationMenuProps,
  NavigationMenuTriggerProps,
} from "./types.js";

/** Server-pure `nav` root: native popovers own the open state, no client code. */
export function NavigationMenu({ className, ...props }: NavigationMenuProps): ReactElement {
  return <nav {...props} className={cn("uiify-navigation-menu", className)} />;
}
NavigationMenu.displayName = "NavigationMenu";

export function NavigationMenuList({ className, ...props }: NavigationMenuListProps): ReactElement {
  return <ul {...props} className={cn("uiify-navigation-menu-list", className)} />;
}
NavigationMenuList.displayName = "NavigationMenuList";

export function NavigationMenuItem({ className, ...props }: NavigationMenuItemProps): ReactElement {
  return <li {...props} className={cn("uiify-navigation-menu-item", className)} />;
}
NavigationMenuItem.displayName = "NavigationMenuItem";

/**
 * Native popover invoker. No server `aria-expanded`: the platform maps the popover state, and a
 * static value would stay stale without JavaScript.
 */
export function NavigationMenuTrigger<TAs extends ElementType = "button">(
  props: NavigationMenuTriggerProps<TAs>,
): ReactElement {
  const { as, target, ...consumerProps } = props as NavigationMenuTriggerProps<"button">;
  return createElement(as ?? "button", {
    type: "button",
    popoverTarget: target,
    popoverTargetAction: "toggle",
    "aria-controls": target,
    ...consumerProps,
    className: cn("uiify-navigation-menu-trigger", consumerProps.className),
  });
}
NavigationMenuTrigger.displayName = "NavigationMenuTrigger";

/**
 * `popover="auto"` panel: Escape, outside press and one-open-at-a-time are native. A full-width
 * panel with `backdrop` renders a hide invoker first; it sits inside the panel, so it paints in
 * the top layer above any page stacking and its press never reaches the page.
 */
export function NavigationMenuContent(props: NavigationMenuContentProps): ReactElement {
  const { align, backdrop, children, fullWidth, slotProps, ...consumerProps } = props;
  const placement = fullWidth ? { "data-full-width": "" } : { "data-align": align ?? "start" };
  return createElement(
    "div",
    {
      popover: "auto",
      ...placement,
      ...consumerProps,
      className: cn("uiify-navigation-menu-content", consumerProps.className),
    },
    fullWidth && backdrop
      ? createElement("button", {
          type: "button",
          popoverTarget: consumerProps.id,
          popoverTargetAction: "hide",
          tabIndex: -1,
          "aria-hidden": true,
          ...slotProps?.backdrop,
          className: cn("uiify-navigation-menu-backdrop", slotProps?.backdrop?.className),
        })
      : null,
    children,
  );
}
NavigationMenuContent.displayName = "NavigationMenuContent";

/** A navigation link; `active` marks the current page. */
export function NavigationMenuLink<TAs extends ElementType = "a">(
  props: NavigationMenuLinkProps<TAs>,
): ReactElement {
  const { active, as, ...consumerProps } = props as NavigationMenuLinkProps<"a">;
  return createElement(as ?? "a", {
    ...(active ? { "aria-current": "page" } : {}),
    ...consumerProps,
    className: cn("uiify-navigation-menu-link", consumerProps.className),
  });
}
NavigationMenuLink.displayName = "NavigationMenuLink";
