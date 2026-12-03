import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";
import type { ConsumerDataAttributes, SlotProps } from "../../core/slot-props.js";

/** Snap behavior of the row; omitted means no snapping. */
export type ScrollerSnap = "proximity" | "mandatory";

/**
 * How far the row extends past its column on each side, as a CSS length.
 *
 * Values must not contain `%`: the same value sets the viewport's scroll padding, where `%`
 * resolves against the scrollport instead of the containing block, so snap and focus scrolling
 * would ignore the column. Use tokens, `cqi` and `calc()`/`max()` of those, for example
 * `max(calc(var(--spacing) * 4), calc((100cqi - var(--container-5xl)) / 2 + var(--spacing) * 4))`
 * for a centred `max-w-5xl px-4` column on a page with `container-type: inline-size`.
 */
export type ScrollerBleed = string | ScrollerBleedSides;

export interface ScrollerBleedSides {
  readonly start?: string;
  readonly end?: string;
}

/** Per-instance custom properties the root accepts in `style`; a consumer value beats `bleed`. */
export interface ScrollerStyle extends CSSProperties {
  readonly "--uiify-scroller-bleed-start"?: string;
  readonly "--uiify-scroller-bleed-end"?: string;
  readonly "--uiify-scroller-edge-size"?: string;
}

export interface ScrollerSlotProps {
  /** The scroll container. `className` styles the row (gap); `role="group"` replaces `region`. */
  readonly viewport?: SlotProps<"div">;
  /** The decorative shade at the inline start. */
  readonly edgeStart?: SlotProps<"span">;
  /** The decorative shade at the inline end. */
  readonly edgeEnd?: SlotProps<"span">;
}

export interface ScrollerOwnProps {
  /** Row items: each direct child is one item (it never shrinks and is a snap target). */
  readonly children?: ReactNode;
  /**
   * Accessible name, routed to the viewport. A name makes the viewport a focusable
   * `role="region"` so keyboard users can scroll it; give one when nothing inside is focusable.
   */
  readonly "aria-label"?: string;
  /** Id of the visible name, routed to the viewport like `aria-label`. */
  readonly "aria-labelledby"?: string;
  /** Extend the row past its column on both sides (string) or per side. */
  readonly bleed?: ScrollerBleed;
  /** Snap row items to the column's start edge. */
  readonly snap?: ScrollerSnap;
  readonly style?: ScrollerStyle;
  readonly slotProps?: ScrollerSlotProps;
}

/** Native root props; the name props move to the viewport. */
export type ScrollerRootProps = Omit<
  ComponentPropsWithRef<"div">,
  "aria-label" | "aria-labelledby" | "children" | "dangerouslySetInnerHTML" | "style"
> &
  ConsumerDataAttributes;

export type ScrollerProps = ScrollerRootProps & ScrollerOwnProps;

/** Accessible names of the client previous/next controls. */
export interface ScrollerLabels {
  readonly previous: string;
  readonly next: string;
}

/**
 * Visible content of the client controls. Empty by default: `labels` names each button, and the
 * style draws a chevron in an empty button, so headless output ships no glyph.
 */
export interface ScrollerIcons {
  readonly previous?: ReactNode;
  readonly next?: ReactNode;
}

export interface ScrollerClientSlotProps extends ScrollerSlotProps {
  /** The previous control; `tabIndex: 0` puts it in the tab order. */
  readonly previousControl?: SlotProps<"button">;
  /** The next control; `tabIndex: 0` puts it in the tab order. */
  readonly nextControl?: SlotProps<"button">;
}

export interface ScrollerClientOwnProps extends Omit<ScrollerOwnProps, "slotProps"> {
  /** Render previous/next buttons (hidden until hydration, out of the tab order by default). */
  readonly buttons?: boolean;
  readonly labels?: Partial<ScrollerLabels>;
  readonly icons?: ScrollerIcons;
  readonly slotProps?: ScrollerClientSlotProps;
}

export type ScrollerClientProps = ScrollerRootProps & ScrollerClientOwnProps;

/** Physical box edges in viewport coordinates (a `DOMRect` subset). */
export interface ScrollerBox {
  readonly left: number;
  readonly right: number;
}

/** Scroll metrics of the viewport; `scrollLeft` is negative in RTL. */
export interface ScrollerMetrics {
  readonly scrollLeft: number;
  readonly scrollWidth: number;
  readonly clientWidth: number;
}

export interface ScrollerEdgeState {
  readonly atStart: boolean;
  readonly atEnd: boolean;
}

/** Shared markup inputs of the server and client roots (internal). */
export interface ScrollerMarkupProps extends ScrollerProps {
  /** Viewport id when no consumer id applies. */
  readonly viewportId?: string;
  /** Extra nodes after the end edge (client controls). */
  readonly after?: ReactNode;
}
