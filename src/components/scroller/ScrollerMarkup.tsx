// API research: Radix UI ScrollArea, Base UI ScrollArea, MUI Tabs (scrollable); independently authored from UIify design notes.
import type { ReactElement } from "react";
import { cn } from "../../core/class-names.js";
import type { ScrollerMarkupProps, ScrollerStyle } from "./types.js";

/**
 * Server-pure markup shared by `Scroller` and `ScrollerClient`. The name props move to the
 * viewport, which then becomes a focusable named region; bleed values are written inline before
 * the consumer `style`, so a consumer value for the same property wins.
 */
export function ScrollerMarkup({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  bleed,
  snap,
  style,
  slotProps,
  viewportId,
  after,
  children,
  className,
  ...rootProps
}: ScrollerMarkupProps): ReactElement {
  const sides = typeof bleed === "string" ? { start: bleed, end: bleed } : bleed;
  const named = ariaLabel !== undefined || ariaLabelledby !== undefined;
  const viewport = slotProps?.viewport;
  const edgeStart = slotProps?.edgeStart;
  const edgeEnd = slotProps?.edgeEnd;
  const id = rootProps.id === undefined ? viewportId : `${rootProps.id}--viewport`;

  return (
    <div
      {...(snap ? { "data-snap": snap } : {})}
      {...rootProps}
      className={cn("uiify-scroller", className)}
      style={
        {
          ...(sides?.start === undefined ? {} : { "--uiify-scroller-bleed-start": sides.start }),
          ...(sides?.end === undefined ? {} : { "--uiify-scroller-bleed-end": sides.end }),
          ...style,
        } as ScrollerStyle
      }
    >
      <span
        data-edge="start"
        aria-hidden="true"
        {...edgeStart}
        className={cn("uiify-scroller-edge", edgeStart?.className)}
      />
      <div
        id={id}
        {...(named
          ? {
              role: "region",
              "aria-label": ariaLabel,
              "aria-labelledby": ariaLabelledby,
              // A named row is a tab stop so keyboard users can scroll content with no focusable items.
              tabIndex: 0,
            }
          : {})}
        {...viewport}
        className={cn("uiify-scroller-viewport", viewport?.className)}
      >
        {children}
      </div>
      <span
        data-edge="end"
        aria-hidden="true"
        {...edgeEnd}
        className={cn("uiify-scroller-edge", edgeEnd?.className)}
      />
      {after}
    </div>
  );
}
ScrollerMarkup.displayName = "ScrollerMarkup";
