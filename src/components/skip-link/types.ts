import type { ComponentPropsWithRef, ElementType, ReactNode } from "react";
import type { RenderableProps } from "@gunkin/uiify/core/render";

/** Built-in English copy. Links to other targets pass their own text as children. */
export interface SkipLinkLabels {
  /** Text of a `SkipLink` without children (default "Skip to content"). */
  readonly content: string;
}

export interface SkipLinkOwnProps {
  /** Link text; defaults to `labels.content`. */
  readonly children?: ReactNode;
  readonly labels?: Partial<SkipLinkLabels>;
}

/**
 * A native fragment anchor, not polymorphic: a framework `Link` may intercept the jump and skip
 * the browser's native focus move. `href` defaults to `#main-content`.
 */
export type SkipLinkProps = SkipLinkOwnProps &
  Omit<ComponentPropsWithRef<"a">, keyof SkipLinkOwnProps>;

/** Reveals all of its links together; no role and no landmark. */
export type SkipLinkGroupProps = ComponentPropsWithRef<"div">;

export interface SkipLinkTargetOwnProps {
  readonly children?: ReactNode;
}

/**
 * The region a `SkipLink` jumps to. Renders `id="main-content"` and `tabIndex={-1}` so the native
 * fragment jump focuses it without JavaScript. It sets no `scroll-margin`: one offset owner per
 * scroller (root `scroll-padding-block-start` or a `scroll-mt-*` class on this part).
 */
export type SkipLinkTargetProps<TAs extends ElementType = "div"> = RenderableProps<
  TAs,
  SkipLinkTargetOwnProps,
  Record<string, never>,
  HTMLElement
>;
