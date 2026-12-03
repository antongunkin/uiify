// The list around chips; see Chip.tsx for the research attribution.
import { Children, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { cn } from "@gunkin/uiify/core/render";
import type { ChipGroupProps } from "./types.js";

/** A `ul` may only hold `li` elements; empty conditionals must not become empty items. */
function toListItem(child: ReactNode): ReactNode {
  if (child === null || child === undefined || typeof child === "boolean") return child;
  if (isValidElement(child) && child.type === "li") return child;
  return <li className="uiify-chip-group-item">{child}</li>;
}

export function ChipGroup({ children, className, ...props }: ChipGroupProps): ReactElement {
  return (
    // Safari reports a `ul` styled `list-style: none` as a plain group without the explicit role.
    // oxlint-disable-next-line jsx-a11y/no-redundant-roles
    <ul role="list" {...props} className={cn("uiify-chip-group", className)}>
      {Children.map(children, toListItem)}
    </ul>
  );
}
ChipGroup.displayName = "ChipGroup";
