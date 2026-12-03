import type { ComponentPropsWithRef, ElementType, ReactNode } from "react";
import type { NativeButtonProps, PolymorphicProps } from "@gunkin/uiify/core/render";
import type { SlotProps } from "../../core/slot-props.js";

/** Root `nav`. The consumer names the landmark with `aria-label`; there is no built-in label. */
export type NavigationMenuProps = ComponentPropsWithRef<"nav">;

/** Client root: the same `nav`, plus opt-in hover intent for mouse pointers. */
export interface NavigationMenuClientOwnProps {
  /** Open a panel when a mouse rests on its trigger. Touch and keyboard keep click/tap. */
  readonly openOnHover?: boolean;
}

export type NavigationMenuClientProps = NavigationMenuClientOwnProps &
  Omit<NavigationMenuProps, keyof NavigationMenuClientOwnProps>;

/** `ul` of items. No `role` and no `aria-orientation`: these are links, not a menu. */
export type NavigationMenuListProps = ComponentPropsWithRef<"ul">;

/** `li` holding a link, or a trigger followed by its content. */
export type NavigationMenuItemProps = ComponentPropsWithRef<"li">;

export interface NavigationMenuTriggerOwnProps {
  readonly children?: ReactNode;
  /** `id` of the `NavigationMenuContent` this button toggles. */
  readonly target: string;
}

export type NavigationMenuTriggerProps<TAs extends ElementType = "button"> = NativeButtonProps<
  TAs,
  NavigationMenuTriggerOwnProps
>;

/** Inline alignment of a dropdown panel to its trigger (logical, so RTL mirrors it). */
export type NavigationMenuContentAlign = "start" | "center" | "end";

export interface NavigationMenuContentSlotProps {
  /** The generated backdrop `button` under a full-width panel. */
  readonly backdrop?: SlotProps<"button">;
}

interface NavigationMenuContentSharedProps {
  readonly children?: ReactNode;
  /** Unique id supplied by the consumer; referenced by the trigger's `target`. */
  readonly id: string;
}

/** A panel under its trigger. */
export interface NavigationMenuDropdownContentOwnProps extends NavigationMenuContentSharedProps {
  /** Inline alignment of the panel to its trigger. @default "start" */
  readonly align?: NavigationMenuContentAlign;
  readonly backdrop?: never;
  readonly fullWidth?: false;
  readonly slotProps?: never;
}

/** A panel across the header's full width; `backdrop` dims and shields the page below it. */
export interface NavigationMenuFullWidthContentOwnProps extends NavigationMenuContentSharedProps {
  readonly align?: never;
  /** Dim the page below the panel; pressing it closes the panel without activating the page. */
  readonly backdrop?: boolean;
  /** Span the viewport under the closest `Header`, or under the `nav` outside one. */
  readonly fullWidth: true;
  /** Props of the generated backdrop `button`. */
  readonly slotProps?: NavigationMenuContentSlotProps;
}

export type NavigationMenuContentOwnProps =
  | NavigationMenuDropdownContentOwnProps
  | NavigationMenuFullWidthContentOwnProps;

type NavigationMenuContentNativeProps = Omit<
  ComponentPropsWithRef<"div">,
  keyof NavigationMenuFullWidthContentOwnProps
>;

export type NavigationMenuContentProps =
  | (NavigationMenuDropdownContentOwnProps & NavigationMenuContentNativeProps)
  | (NavigationMenuFullWidthContentOwnProps & NavigationMenuContentNativeProps);

export interface NavigationMenuLinkOwnProps {
  /** The current page: writes `aria-current="page"`. */
  readonly active?: boolean;
  readonly children?: ReactNode;
}

/** `a` by default; `as` accepts a framework `Link` that forwards props and ref to an `a`. */
export type NavigationMenuLinkProps<TAs extends ElementType = "a"> = PolymorphicProps<
  TAs,
  NavigationMenuLinkOwnProps
>;
