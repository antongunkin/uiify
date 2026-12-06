// Implementation informed by studying: shadcn/ui, Primer React, Mantine, MUI, daisyUI, Material Web
// All code is independently written — see NOTICE for license details.
import { createElement } from "react";
import type { ElementType, ReactElement } from "react";
import { cn, useRenderElement } from "@gunkin/uiify/core/render";
import { NativeDetailsRoot, NativeDetailsSummary } from "../../elements/native-details/index.js";
import type {
  SidebarCloseProps,
  SidebarContentProps,
  SidebarFooterProps,
  SidebarGroupActionProps,
  SidebarGroupCollapsibleOwnProps,
  SidebarGroupContentProps,
  SidebarGroupLabelProps,
  SidebarGroupProps,
  SidebarGroupTriggerProps,
  SidebarHeaderProps,
  SidebarInsetProps,
  SidebarLabels,
  SidebarMenuActionProps,
  SidebarMenuBadgeProps,
  SidebarMenuButtonProps,
  SidebarMenuButtonState,
  SidebarMenuItemCollapsibleOwnProps,
  SidebarMenuItemProps,
  SidebarMenuProps,
  SidebarMenuSubButtonProps,
  SidebarMenuSubItemProps,
  SidebarMenuSubProps,
  SidebarMenuTriggerProps,
  SidebarProps,
  SidebarProviderProps,
  SidebarRailProps,
  SidebarSeparatorProps,
  SidebarSlotProps,
  SidebarTriggerProps,
} from "./types.js";

const DEFAULT_SIDEBAR_LABELS: SidebarLabels = {
  toggle: "Show sidebar",
  open: "Open sidebar",
  close: "Close sidebar",
};

type RenderCallback<TState> = (
  props: Record<string, unknown>,
  state: TState,
) => ReactElement | null;

interface PartInput {
  readonly as?: ElementType | undefined;
  readonly className?: string | undefined;
  readonly render?: RenderCallback<Record<string, never>> | undefined;
  readonly [prop: string]: unknown;
}

/** Options for `useRenderElement`: library defaults first, then consumer props, then the identity class. */
function partOptions(
  defaultTag: ElementType,
  identity: string,
  props: object,
  defaults?: (as: ElementType | undefined) => Record<string, unknown>,
) {
  const { as, render, ...consumerProps } = props as PartInput;
  return {
    as,
    defaultTag,
    props: {
      ...defaults?.(as),
      ...consumerProps,
      className: cn(identity, consumerProps.className),
    },
    render,
    state: {},
  };
}

/** A native button gets `type="button"`; another element or component keeps its own semantics. */
const buttonType = (as: ElementType | undefined) =>
  as === undefined || as === "button" ? { type: "button" } : {};

/** Wrapper of the panels and the inset. It holds no state: the switches inside it do. */
export function SidebarProvider({ className, ...props }: SidebarProviderProps): ReactElement {
  return <div {...props} className={cn("uiify-sidebar-provider", className)} />;
}
SidebarProvider.displayName = "SidebarProvider";

/**
 * The panel: a `nav` landmark the consumer names. A collapsible panel is also a `popover="auto"`
 * sheet below 48rem; behavior.css shows it in flow while closed on wide screens. Its generated
 * backdrop is a hide invoker inside the popover, so a press on the scrim never reaches the page.
 */
export function Sidebar<TAs extends ElementType = "nav">(props: SidebarProps<TAs>): ReactElement {
  const {
    as,
    children,
    collapsible = "offcanvas",
    side = "start",
    slotProps,
    variant = "sidebar",
    ...consumerProps
  } = props as SidebarProps<"nav"> & { readonly slotProps?: SidebarSlotProps };
  const fixed = collapsible === "none";
  return createElement(
    as ?? "nav",
    {
      "data-side": side,
      ...(variant === "sidebar" ? {} : { "data-variant": variant }),
      "data-collapsible": collapsible,
      ...(fixed ? {} : { popover: "auto" }),
      ...consumerProps,
      className: cn("uiify-sidebar", consumerProps.className),
    },
    children,
    fixed
      ? null
      : createElement("button", {
          type: "button",
          popoverTarget: consumerProps.id,
          popoverTargetAction: "hide",
          tabIndex: -1,
          "aria-hidden": true,
          ...slotProps?.backdrop,
          className: cn("uiify-sidebar-backdrop", slotProps?.backdrop?.className),
        }),
  );
}
Sidebar.displayName = "Sidebar";

/**
 * A native switch (checked = expanded) read by behavior.css through `:has()`, plus a narrow-screen
 * popover opener. Both are transparent overlays of the wrapper, one shown per breakpoint. No
 * `autocomplete="off"`: it is not valid on a checkbox, so a browser may restore the switch on
 * reload (Firefox does for form controls; unverified here).
 */
export function SidebarTrigger({
  children,
  defaultOpen = true,
  labels,
  side = "start",
  slotProps,
  target,
  ...props
}: SidebarTriggerProps): ReactElement {
  const text = { ...DEFAULT_SIDEBAR_LABELS, ...labels };
  return (
    <span data-side={side} {...props} className={cn("uiify-sidebar-trigger", props.className)}>
      <input
        type="checkbox"
        // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- a native checkbox exposes its checked state; a static aria-checked would go stale without JavaScript.
        role="switch"
        id={`${target}-open`}
        data-side={side}
        aria-label={text.toggle}
        defaultChecked={defaultOpen}
        {...slotProps?.input}
        className={cn("uiify-sidebar-trigger-input", slotProps?.input?.className)}
      />
      <span
        aria-hidden="true"
        {...slotProps?.icon}
        className={cn("uiify-sidebar-trigger-icon", slotProps?.icon?.className)}
      >
        {children}
      </span>
      <button
        type="button"
        popoverTarget={target}
        aria-label={text.open}
        {...slotProps?.sheetButton}
        className={cn("uiify-sidebar-trigger-sheet", slotProps?.sheetButton?.className)}
      />
    </span>
  );
}
SidebarTrigger.displayName = "SidebarTrigger";

/** A `label` for the panel's switch on its inner edge: a pointer target, never a tab stop. */
export function SidebarRail({ className, target, ...props }: SidebarRailProps): ReactElement {
  return (
    <label
      htmlFor={`${target}-open`}
      aria-hidden="true"
      {...props}
      className={cn("uiify-sidebar-rail", className)}
    />
  );
}
SidebarRail.displayName = "SidebarRail";

/** Hides the open narrow sheet (a native popover hide invoker). */
export function SidebarClose({
  className,
  labels,
  target,
  ...props
}: SidebarCloseProps): ReactElement {
  return (
    <button
      type="button"
      popoverTarget={target}
      popoverTargetAction="hide"
      aria-label={labels?.close ?? DEFAULT_SIDEBAR_LABELS.close}
      {...props}
      className={cn("uiify-sidebar-close", className)}
    />
  );
}
SidebarClose.displayName = "SidebarClose";

export function SidebarInset<TAs extends ElementType = "main">(
  props: SidebarInsetProps<TAs>,
): ReactElement | null {
  return useRenderElement(partOptions("main", "uiify-sidebar-inset", props));
}
SidebarInset.displayName = "SidebarInset";

export function SidebarHeader<TAs extends ElementType = "div">(
  props: SidebarHeaderProps<TAs>,
): ReactElement | null {
  return useRenderElement(partOptions("div", "uiify-sidebar-header", props));
}
SidebarHeader.displayName = "SidebarHeader";

export function SidebarContent<TAs extends ElementType = "div">(
  props: SidebarContentProps<TAs>,
): ReactElement | null {
  return useRenderElement(partOptions("div", "uiify-sidebar-content", props));
}
SidebarContent.displayName = "SidebarContent";

export function SidebarFooter<TAs extends ElementType = "div">(
  props: SidebarFooterProps<TAs>,
): ReactElement | null {
  return useRenderElement(partOptions("div", "uiify-sidebar-footer", props));
}
SidebarFooter.displayName = "SidebarFooter";

export function SidebarSeparator({ className, ...props }: SidebarSeparatorProps): ReactElement {
  return <hr role="none" {...props} className={cn("uiify-sidebar-separator", className)} />;
}
SidebarSeparator.displayName = "SidebarSeparator";

/** A `div`, or a native `details` (through the Element) when `collapsible`. */
export function SidebarGroup<TAs extends ElementType = "div">(
  props: SidebarGroupProps<TAs>,
): ReactElement | null {
  const { collapsible, defaultOpen, ...rest } = props as SidebarGroupProps<"div"> & {
    readonly defaultOpen?: SidebarGroupCollapsibleOwnProps["defaultOpen"];
  };
  const options = partOptions("div", "uiify-sidebar-group", rest);
  return useRenderElement(
    collapsible
      ? {
          ...options,
          as: NativeDetailsRoot,
          props: { ...(defaultOpen ? { defaultOpen } : {}), ...options.props },
          render: undefined,
        }
      : options,
  );
}
SidebarGroup.displayName = "SidebarGroup";

export function SidebarGroupLabel<TAs extends ElementType = "div">(
  props: SidebarGroupLabelProps<TAs>,
): ReactElement | null {
  return useRenderElement(partOptions("div", "uiify-sidebar-group-label", props));
}
SidebarGroupLabel.displayName = "SidebarGroupLabel";

/** The `summary` of a collapsible group; render it as the group's first child. */
export function SidebarGroupTrigger({
  className,
  ...props
}: SidebarGroupTriggerProps): ReactElement {
  return (
    <NativeDetailsSummary {...props} className={cn("uiify-sidebar-group-trigger", className)} />
  );
}
SidebarGroupTrigger.displayName = "SidebarGroupTrigger";

export function SidebarGroupAction<TAs extends ElementType = "button">(
  props: SidebarGroupActionProps<TAs>,
): ReactElement | null {
  return useRenderElement(partOptions("button", "uiify-sidebar-group-action", props, buttonType));
}
SidebarGroupAction.displayName = "SidebarGroupAction";

export function SidebarGroupContent<TAs extends ElementType = "div">(
  props: SidebarGroupContentProps<TAs>,
): ReactElement | null {
  return useRenderElement(partOptions("div", "uiify-sidebar-group-content", props));
}
SidebarGroupContent.displayName = "SidebarGroupContent";

export function SidebarMenu({ className, ...props }: SidebarMenuProps): ReactElement {
  return <ul {...props} className={cn("uiify-sidebar-menu", className)} />;
}
SidebarMenu.displayName = "SidebarMenu";

/** An `li`; with `collapsible` its children go inside a native `details`. */
export function SidebarMenuItem(props: SidebarMenuItemProps): ReactElement {
  const { children, className, collapsible, defaultOpen, slotProps, ...consumerProps } =
    props as SidebarMenuItemCollapsibleOwnProps & SidebarMenuItemProps;
  return (
    <li {...consumerProps} className={cn("uiify-sidebar-menu-item", className)}>
      {collapsible ? (
        <NativeDetailsRoot
          {...(defaultOpen ? { defaultOpen } : {})}
          {...slotProps?.details}
          className={cn("uiify-sidebar-menu-collapsible", slotProps?.details?.className)}
        >
          {children}
        </NativeDetailsRoot>
      ) : (
        children
      )}
    </li>
  );
}
SidebarMenuItem.displayName = "SidebarMenuItem";

interface RowInput {
  readonly [prop: string]: unknown;
  readonly active?: boolean | undefined;
  readonly as?: ElementType | undefined;
  readonly className?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly href?: string | undefined;
  readonly render?: RenderCallback<SidebarMenuButtonState> | undefined;
}

/**
 * A row: `button`, or `a` when it has an `href`. `active` writes `aria-current` (`page` for a
 * destination with an `href`, `true` for an in-app selection) and `data-selected` for styling.
 * A disabled link renders no `href`, so it is neither followed nor focusable.
 */
function rowOptions(identity: string, markers: Record<string, string>, props: object) {
  const {
    active = false,
    as: explicitAs,
    disabled = false,
    render,
    ...consumerProps
  } = props as RowInput;
  const linked = consumerProps.href !== undefined;
  const as = explicitAs === undefined && render === undefined && linked ? "a" : explicitAs;
  const nativeButton = (as ?? (linked ? "a" : "button")) === "button";
  const rowProps: Record<string, unknown> = {
    ...(nativeButton ? { type: "button" } : {}),
    ...(active ? { "aria-current": linked ? "page" : "true", "data-selected": "" } : {}),
    ...markers,
    ...(disabled ? (nativeButton ? { disabled: true } : { "aria-disabled": "true" }) : {}),
    ...(disabled ? { "data-disabled": "" } : {}),
    ...consumerProps,
    className: cn(identity, consumerProps.className),
  };
  if (disabled && !nativeButton) delete rowProps.href;
  const defaultTag: ElementType = "button";
  return { as, defaultTag, props: rowProps, render, state: { active, disabled } };
}

export function SidebarMenuButton<TAs extends ElementType = "button">(
  props: SidebarMenuButtonProps<TAs>,
): ReactElement | null {
  const { size, variant, ...rest } = props as SidebarMenuButtonProps<"button">;
  return useRenderElement(
    rowOptions(
      "uiify-sidebar-menu-button",
      {
        ...(size === undefined || size === "default" ? {} : { "data-size": size }),
        ...(variant === undefined || variant === "default" ? {} : { "data-variant": variant }),
      },
      rest,
    ),
  );
}
SidebarMenuButton.displayName = "SidebarMenuButton";

/** The `summary` of a collapsible item: a disclosure, not a destination (no `aria-current`). */
export function SidebarMenuTrigger({
  className,
  size,
  variant,
  ...props
}: SidebarMenuTriggerProps): ReactElement {
  return (
    <NativeDetailsSummary
      {...(size === undefined || size === "default" ? {} : { "data-size": size })}
      {...(variant === undefined || variant === "default" ? {} : { "data-variant": variant })}
      {...props}
      className={cn("uiify-sidebar-menu-trigger", className)}
    />
  );
}
SidebarMenuTrigger.displayName = "SidebarMenuTrigger";

/** A button beside the row (never inside it). */
export function SidebarMenuAction<TAs extends ElementType = "button">(
  props: SidebarMenuActionProps<TAs>,
): ReactElement | null {
  const { showOnHover, ...rest } = props as SidebarMenuActionProps<"button">;
  return useRenderElement(
    partOptions("button", "uiify-sidebar-menu-action", rest, (as) => ({
      ...buttonType(as),
      ...(showOnHover ? { "data-show-on-hover": "" } : {}),
    })),
  );
}
SidebarMenuAction.displayName = "SidebarMenuAction";

/** A count or status inside a row (part of its name) or beside it. */
export function SidebarMenuBadge({ className, ...props }: SidebarMenuBadgeProps): ReactElement {
  return <span {...props} className={cn("uiify-sidebar-menu-badge", className)} />;
}
SidebarMenuBadge.displayName = "SidebarMenuBadge";

export function SidebarMenuSub({ className, ...props }: SidebarMenuSubProps): ReactElement {
  return <ul {...props} className={cn("uiify-sidebar-menu-sub", className)} />;
}
SidebarMenuSub.displayName = "SidebarMenuSub";

export function SidebarMenuSubItem({ className, ...props }: SidebarMenuSubItemProps): ReactElement {
  return <li {...props} className={cn("uiify-sidebar-menu-sub-item", className)} />;
}
SidebarMenuSubItem.displayName = "SidebarMenuSubItem";

export function SidebarMenuSubButton<TAs extends ElementType = "button">(
  props: SidebarMenuSubButtonProps<TAs>,
): ReactElement | null {
  const { size, ...rest } = props as SidebarMenuSubButtonProps<"button">;
  return useRenderElement(
    rowOptions("uiify-sidebar-menu-sub-button", size === "sm" ? { "data-size": "sm" } : {}, rest),
  );
}
SidebarMenuSubButton.displayName = "SidebarMenuSubButton";
