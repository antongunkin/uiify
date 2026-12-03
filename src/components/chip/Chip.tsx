// Implementation informed by studying: MUI Chip, React Aria TagGroup, Ark UI/Zag TagsInput, Base UI, Material Web chips, Carbon Tag, MOJ Frontend filter, Mantine Chip. All code is independently written — see NOTICE.
import type { ElementType, ReactElement } from "react";
import { cn, useRenderElement } from "@gunkin/uiify/core/render";
import { formatLabel } from "../../core/format-label.js";
import type { ChipLabels, ChipProps, ChipRemoveProps } from "./types.js";

const DEFAULT_CHIP_LABELS: ChipLabels = { remove: "Remove {label}" };

export function Chip<TAs extends ElementType = "span">(props: ChipProps<TAs>): ReactElement | null {
  const { as, render, size, variant, ...consumerProps } = props as ChipProps<"span">;
  return useRenderElement({
    as,
    defaultTag: "span",
    props: {
      ...(size !== undefined ? { "data-size": size } : {}),
      // `default` is the unset look: no attribute, so the markup equals an omitted prop.
      ...(variant !== undefined && variant !== "default" ? { "data-variant": variant } : {}),
      ...consumerProps,
      className: cn("uiify-chip", (consumerProps as { className?: string }).className),
    },
    render,
    state: {},
  });
}
Chip.displayName = "Chip";

/** The control that removes a chip: a button, or a link to the page without the value. */
export function ChipRemove<TAs extends ElementType = "button">(
  props: ChipRemoveProps<TAs>,
): ReactElement | null {
  const { as, render, label, labels, children, ...consumerProps } =
    props as ChipRemoveProps<"button">;
  // A link or custom element must not receive the button's `type`.
  const isButton = render === undefined && (as === undefined || as === "button");
  return useRenderElement({
    as,
    defaultTag: "button",
    props: {
      ...(isButton ? { type: "button" } : {}),
      "aria-label": formatLabel({ ...DEFAULT_CHIP_LABELS, ...labels }.remove, { label }),
      children: children ?? <span aria-hidden="true">✕</span>,
      ...consumerProps,
      className: cn("uiify-chip-remove", (consumerProps as { className?: string }).className),
    },
    render,
    state: {},
  });
}
ChipRemove.displayName = "ChipRemove";
