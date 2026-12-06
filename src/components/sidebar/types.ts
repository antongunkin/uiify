// Implementation informed by studying: shadcn/ui, Primer React, Mantine, MUI, daisyUI, Material Web
// All code is independently written — see NOTICE for license details.
import type { ComponentPropsWithRef, ElementType, ReactNode } from "react";
import type { PolymorphicProps, RenderableProps } from "@gunkin/uiify/core/render";
import type { SlotProps } from "../../core/slot-props.js";

/** Logical edge of the panel; `start` is the left edge in LTR and the right edge in RTL. */
export type SidebarSide = "start" | "end";

/** `sidebar` (default) is the flush panel; `floating` and `inset` are recipe looks. */
export type SidebarVariant = "sidebar" | "floating" | "inset";

/**
 * What the panel does on wide screens when its switch is off. `offcanvas` slides it out,
 * `icon` keeps a 3rem rail of row squares, `none` is a fixed panel without popover or backdrop.
 */
export type SidebarCollapsible = "offcanvas" | "icon" | "none";

/** Built-in English copy. Translate through `labels`; no `{name}` placeholders. */
export interface SidebarLabels {
  /** Name of the collapse switch. @default "Show sidebar" */
  readonly toggle: string;
  /** Name of the narrow-screen opener. @default "Open sidebar" */
  readonly open: string;
  /** Name of `SidebarClose`. @default "Close sidebar" */
  readonly close: string;
}

/** Wrapper of a start panel, `SidebarInset` and an end panel; state lives in its switches. */
export type SidebarProviderProps = ComponentPropsWithRef<"div">;

export interface SidebarSlotProps {
  /** The generated scrim `button` inside the open narrow sheet. */
  readonly backdrop?: SlotProps<"button">;
}

interface SidebarSharedOwnProps {
  readonly children?: ReactNode;
  /** Required when a `SidebarTrigger`, `SidebarRail` or `SidebarClose` targets the panel. */
  readonly id?: string;
  /** Edge of the panel; must equal its trigger's `side`. @default "start" */
  readonly side?: SidebarSide;
  /** @default "sidebar" */
  readonly variant?: SidebarVariant;
}

/** A collapsible panel: a native popover sheet below 48rem, with a generated backdrop. */
export interface SidebarCollapsibleOwnProps extends SidebarSharedOwnProps {
  /** @default "offcanvas" */
  readonly collapsible?: "offcanvas" | "icon";
  /** Props of the generated backdrop `button`. */
  readonly slotProps?: SidebarSlotProps;
}

/** A fixed panel: no popover, no backdrop; stacks above (start) or below (end) the inset when narrow. */
export interface SidebarFixedOwnProps extends SidebarSharedOwnProps {
  readonly collapsible: "none";
  readonly slotProps?: never;
}

export type SidebarOwnProps = SidebarCollapsibleOwnProps | SidebarFixedOwnProps;

/** `nav` by default (give it `aria-label`); `as="aside"` for a panel of controls. */
export type SidebarProps<TAs extends ElementType = "nav"> =
  | PolymorphicProps<TAs, SidebarCollapsibleOwnProps>
  | PolymorphicProps<TAs, SidebarFixedOwnProps>;

export interface SidebarTriggerSlotProps {
  /** The native switch (`input type="checkbox" role="switch"`): checked means expanded. */
  readonly input?: SlotProps<"input">;
  /** The narrow-screen opener (`button popovertarget`). */
  readonly sheetButton?: SlotProps<"button">;
  /** The decorative wrapper of `children`. */
  readonly icon?: SlotProps<"span">;
}

export interface SidebarTriggerOwnProps {
  /** Decorative icon; the controls are named by `labels`. */
  readonly children?: ReactNode;
  /** Initial state of the switch, usually read on the server from a cookie. @default true */
  readonly defaultOpen?: boolean;
  readonly labels?: Partial<SidebarLabels>;
  /** Must equal the panel's `side`. @default "start" */
  readonly side?: SidebarSide;
  /** Props of the generated switch, narrow opener and icon wrapper. */
  readonly slotProps?: SidebarTriggerSlotProps;
  /** `id` of the `Sidebar` this trigger controls; the switch gets the id `{target}-open`. */
  readonly target: string;
}

/** Place it outside an `offcanvas` panel (e.g. in the inset header), or it cannot be reached once collapsed. */
export type SidebarTriggerProps = SidebarTriggerOwnProps &
  Omit<ComponentPropsWithRef<"span">, keyof SidebarTriggerOwnProps>;

export interface SidebarTriggerClientOwnProps {
  /**
   * Cookie name. When set, every toggle writes `{cookie}=true|false; path=/; max-age=31536000;
   * samesite=lax`; read it on the server and pass `defaultOpen`.
   */
  readonly cookie?: string;
  /** Fires on every toggle of the switch: click, Space, rail and shortcut. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Controlled state of the switch. */
  readonly open?: boolean;
  /**
   * Ctrl+key or Cmd+key toggles the panel (the sheet on narrow screens). Ignored with Shift or
   * Alt, in editable fields and during IME composition. `false` disables it. @default "b"
   */
  readonly shortcut?: string | false;
}

export type SidebarTriggerClientProps = SidebarTriggerClientOwnProps &
  Omit<SidebarTriggerProps, keyof SidebarTriggerClientOwnProps>;

export interface SidebarRailOwnProps {
  /** `id` of the `Sidebar`; the rail is a `label` for its switch `{target}-open`. */
  readonly target: string;
}

/** A pointer convenience on the panel's inner edge; never a tab stop. */
export type SidebarRailProps = SidebarRailOwnProps &
  Omit<ComponentPropsWithRef<"label">, keyof SidebarRailOwnProps>;

export interface SidebarCloseOwnProps {
  readonly children?: ReactNode;
  readonly labels?: Partial<SidebarLabels>;
  /** `id` of the `Sidebar` sheet this button hides. */
  readonly target: string;
}

/** Hides the open narrow sheet; not rendered while the panel is not an open sheet. */
export type SidebarCloseProps = SidebarCloseOwnProps &
  Omit<ComponentPropsWithRef<"button">, keyof SidebarCloseOwnProps | "popoverTarget">;

export interface SidebarPartOwnProps {
  readonly children?: ReactNode;
}

/** Props of a single-element part with `as`/`render`. */
export type SidebarPartProps<TAs extends ElementType> = RenderableProps<
  TAs,
  SidebarPartOwnProps,
  Record<string, never>,
  HTMLElement
>;

/** `main` by default; `as="div"` when the page already has a `main`. */
export type SidebarInsetProps<TAs extends ElementType = "main"> = SidebarPartProps<TAs>;
export type SidebarHeaderProps<TAs extends ElementType = "div"> = SidebarPartProps<TAs>;
export type SidebarFooterProps<TAs extends ElementType = "div"> = SidebarPartProps<TAs>;
/** The only scroll container of the panel. */
export type SidebarContentProps<TAs extends ElementType = "div"> = SidebarPartProps<TAs>;
/** Decorative `hr` (`role="none"`); pass `role={undefined}` for a semantic break. */
export type SidebarSeparatorProps = ComponentPropsWithRef<"hr">;
/** `div` by default; use `as="h2"`…`"h6"` for a section heading. */
export type SidebarGroupLabelProps<TAs extends ElementType = "div"> = SidebarPartProps<TAs>;
/** A button beside a static group's label; name it with `aria-label`. */
export type SidebarGroupActionProps<TAs extends ElementType = "button"> = SidebarPartProps<TAs>;
export type SidebarGroupContentProps<TAs extends ElementType = "div"> = SidebarPartProps<TAs>;

export interface SidebarMenuActionOwnProps extends SidebarPartOwnProps {
  /** Visually hidden until the item is hovered or has focus within; still reachable by Tab. */
  readonly showOnHover?: boolean;
}
/** Sibling of the row, never inside it; name it with `aria-label`. */
export type SidebarMenuActionProps<TAs extends ElementType = "button"> = RenderableProps<
  TAs,
  SidebarMenuActionOwnProps,
  Record<string, never>,
  HTMLElement
>;

/** A static group. */
export interface SidebarGroupStaticOwnProps extends SidebarPartOwnProps {
  readonly collapsible?: false;
  readonly defaultOpen?: never;
}

/** A native `details` group; its first child is `SidebarGroupTrigger`. */
export interface SidebarGroupCollapsibleOwnProps extends SidebarPartOwnProps {
  readonly as?: never;
  readonly collapsible: true;
  /** Render the group open (pass it when the group holds the current row). */
  readonly defaultOpen?: boolean;
  readonly render?: never;
}

export type SidebarGroupProps<TAs extends ElementType = "div"> =
  | RenderableProps<TAs, SidebarGroupStaticOwnProps, Record<string, never>, HTMLElement>
  | (SidebarGroupCollapsibleOwnProps &
      Omit<ComponentPropsWithRef<"details">, keyof SidebarGroupCollapsibleOwnProps>);

/** `summary` of a collapsible group: its label and an optional badge. */
export type SidebarGroupTriggerProps = ComponentPropsWithRef<"summary">;

export type SidebarMenuProps = ComponentPropsWithRef<"ul">;
export type SidebarMenuBadgeProps = ComponentPropsWithRef<"span">;
export type SidebarMenuSubProps = ComponentPropsWithRef<"ul">;
export type SidebarMenuSubItemProps = ComponentPropsWithRef<"li">;

/** A static row item. */
export interface SidebarMenuItemStaticOwnProps {
  readonly children?: ReactNode;
  readonly collapsible?: false;
  readonly defaultOpen?: never;
  readonly slotProps?: never;
}

export interface SidebarMenuItemSlotProps {
  /** The generated `details` that holds the item's children. */
  readonly details?: SlotProps<"details">;
}

/** An item whose children go inside a native `details`: `SidebarMenuTrigger` + `SidebarMenuSub`. */
export interface SidebarMenuItemCollapsibleOwnProps {
  readonly children?: ReactNode;
  readonly collapsible: true;
  /** Render the item open (pass it when the branch holds the current row). */
  readonly defaultOpen?: boolean;
  /** Props of the generated `details`. */
  readonly slotProps?: SidebarMenuItemSlotProps;
}

type SidebarMenuItemNativeProps = Omit<
  ComponentPropsWithRef<"li">,
  keyof SidebarMenuItemCollapsibleOwnProps
>;

export type SidebarMenuItemProps =
  | (SidebarMenuItemStaticOwnProps & SidebarMenuItemNativeProps)
  | (SidebarMenuItemCollapsibleOwnProps & SidebarMenuItemNativeProps);

/** `default` is the standard row, the same as leaving `size` unset. */
export type SidebarMenuButtonSize = "sm" | "default" | "lg";
/** `default` is the plain row, the same as leaving `variant` unset. */
export type SidebarMenuButtonVariant = "default" | "outline";

export interface SidebarMenuButtonOwnProps {
  /**
   * The current row: writes `data-selected` and `aria-current` (`"page"` when the row has an
   * `href`, otherwise `"true"`).
   */
  readonly active?: boolean;
  readonly children?: ReactNode;
  /** A button gets native `disabled`; a link loses its `href` and gets `aria-disabled`. */
  readonly disabled?: boolean;
  /** @default "default" */
  readonly size?: SidebarMenuButtonSize;
  /** Native button action; defaults to `button`. */
  readonly type?: "button" | "submit" | "reset";
  /** @default "default" */
  readonly variant?: SidebarMenuButtonVariant;
}

export interface SidebarMenuButtonState {
  readonly active: boolean;
  readonly disabled: boolean;
}

/** Link branch: `href` without `as` renders an `a`. */
export type SidebarMenuButtonLinkProps = SidebarMenuButtonOwnProps & {
  readonly href: string;
  readonly type?: never;
} & Omit<ComponentPropsWithRef<"a">, keyof SidebarMenuButtonOwnProps | "href" | "as" | "render">;

export type SidebarMenuButtonElementProps<TAs extends ElementType = "button"> = RenderableProps<
  TAs,
  SidebarMenuButtonOwnProps,
  SidebarMenuButtonState,
  HTMLElement
>;

/** `button` by default, `a` with `href`, any element or router link through `as`/`render`. */
export type SidebarMenuButtonProps<TAs extends ElementType = "button"> =
  | (SidebarMenuButtonElementProps<TAs> &
      (TAs extends "button" ? { readonly href?: never } : unknown))
  | SidebarMenuButtonLinkProps;

export interface SidebarMenuTriggerOwnProps {
  readonly children?: ReactNode;
  /** @default "default" */
  readonly size?: SidebarMenuButtonSize;
  /** @default "default" */
  readonly variant?: SidebarMenuButtonVariant;
}

/** `summary` of a collapsible item; it is not a destination, so it never gets `aria-current`. */
export type SidebarMenuTriggerProps = SidebarMenuTriggerOwnProps &
  Omit<ComponentPropsWithRef<"summary">, keyof SidebarMenuTriggerOwnProps>;

export type SidebarMenuSubButtonSize = "sm" | "md";

export interface SidebarMenuSubButtonOwnProps {
  /** As on `SidebarMenuButton`. */
  readonly active?: boolean;
  readonly children?: ReactNode;
  readonly disabled?: boolean;
  /** @default "md" */
  readonly size?: SidebarMenuSubButtonSize;
  /** Native button action; defaults to `button`. */
  readonly type?: "button" | "submit" | "reset";
}

export type SidebarMenuSubButtonLinkProps = SidebarMenuSubButtonOwnProps & {
  readonly href: string;
  readonly type?: never;
} & Omit<ComponentPropsWithRef<"a">, keyof SidebarMenuSubButtonOwnProps | "href" | "as" | "render">;

export type SidebarMenuSubButtonElementProps<TAs extends ElementType = "button"> = RenderableProps<
  TAs,
  SidebarMenuSubButtonOwnProps,
  SidebarMenuButtonState,
  HTMLElement
>;

export type SidebarMenuSubButtonProps<TAs extends ElementType = "button"> =
  | (SidebarMenuSubButtonElementProps<TAs> &
      (TAs extends "button" ? { readonly href?: never } : unknown))
  | SidebarMenuSubButtonLinkProps;
