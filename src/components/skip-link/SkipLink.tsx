// Implementation informed by studying: GOV.UK Frontend skip link, Carbon SkipToContent, Atlassian SkipLinks, Chakra SkipNav. All code is independently written — see NOTICE.
import type { ElementType, ReactElement } from "react";
import { cn, useRenderElement } from "@gunkin/uiify/core/render";
import type {
  SkipLinkGroupProps,
  SkipLinkLabels,
  SkipLinkProps,
  SkipLinkTargetProps,
} from "./types.js";

const DEFAULT_SKIP_LINK_LABELS: SkipLinkLabels = { content: "Skip to content" };

/** Shared default: `<SkipLink />` and `<SkipLinkTarget />` pair up with no props. */
const DEFAULT_TARGET_ID = "main-content";

/** A fragment link that `behavior.css` hides until keyboard focus reveals it above the page. */
export function SkipLink({ children, labels, className, ...props }: SkipLinkProps): ReactElement {
  return (
    <a href={`#${DEFAULT_TARGET_ID}`} {...props} className={cn("uiify-skip-link", className)}>
      {children ?? { ...DEFAULT_SKIP_LINK_LABELS, ...labels }.content}
    </a>
  );
}
SkipLink.displayName = "SkipLink";

/** Several `SkipLink`s revealed together as one overlay while any of them has keyboard focus. */
export function SkipLinkGroup({ className, ...props }: SkipLinkGroupProps): ReactElement {
  return <div {...props} className={cn("uiify-skip-link-group", className)} />;
}
SkipLinkGroup.displayName = "SkipLinkGroup";

/** The focusable destination of a `SkipLink`: `id="main-content"` and `tabindex="-1"`. */
export function SkipLinkTarget<TAs extends ElementType = "div">(
  props: SkipLinkTargetProps<TAs>,
): ReactElement | null {
  const { as, render, ...consumerProps } = props as SkipLinkTargetProps<"div">;
  return useRenderElement({
    as,
    defaultTag: "div",
    props: {
      id: DEFAULT_TARGET_ID,
      tabIndex: -1,
      ...consumerProps,
      className: cn("uiify-skip-link-target", consumerProps.className),
    },
    render,
    state: {},
  });
}
SkipLinkTarget.displayName = "SkipLinkTarget";
