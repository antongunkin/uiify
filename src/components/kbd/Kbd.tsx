import type { ElementType, ReactElement } from "react";
import { cn, useRenderElement, type PolymorphicProps } from "@gunkin/uiify/core/render";
import { VisuallyHidden } from "@gunkin/uiify/core/visually-hidden";
import type { KbdGroupOwnProps, KbdGroupProps, KbdOwnProps, KbdProps } from "./types.js";

/**
 * One key as native `kbd`. A symbol key gets `label`: the glyph is hidden from assistive
 * technology and the name is visually hidden text, because `kbd` must not carry `aria-label`.
 */
export function Kbd<TAs extends ElementType = "kbd">(props: KbdProps<TAs>): ReactElement | null {
  const { as, render, children, label, slotProps, ...consumerProps } = props as PolymorphicProps<
    "kbd",
    KbdOwnProps
  >;
  const symbol = slotProps?.symbol;
  const name = slotProps?.label;
  return useRenderElement({
    as,
    defaultTag: "kbd",
    props: {
      ...consumerProps,
      className: cn("uiify-kbd", consumerProps.className),
      children: label ? (
        <>
          <span
            aria-hidden="true"
            {...symbol}
            className={cn("uiify-kbd-symbol", symbol?.className)}
          >
            {children}
          </span>
          <VisuallyHidden {...name} className={cn("uiify-kbd-label", name?.className)}>
            {label}
          </VisuallyHidden>
        </>
      ) : (
        children
      ),
    },
    render,
    state: {},
  });
}
Kbd.displayName = "Kbd";

/**
 * A combination or sequence as an outer `kbd` around the keys. Separators ("+", "then") are the
 * consumer's text; behavior CSS keeps press order left to right in RTL unless `dir` is set.
 */
export function KbdGroup<TAs extends ElementType = "kbd">(
  props: KbdGroupProps<TAs>,
): ReactElement | null {
  const { as, render, ...consumerProps } = props as PolymorphicProps<"kbd", KbdGroupOwnProps>;
  return useRenderElement({
    as,
    defaultTag: "kbd",
    props: {
      ...consumerProps,
      className: cn("uiify-kbd-group", consumerProps.className),
    },
    render,
    state: {},
  });
}
KbdGroup.displayName = "KbdGroup";
