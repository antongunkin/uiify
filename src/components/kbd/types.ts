import type { ElementType, ReactNode } from "react";
import type { SlotProps } from "../../core/slot-props.js";
import type { RenderableProps } from "@gunkin/uiify/core/render";

/** Props for the nodes Kbd renders around its content when it has a `label`. */
export interface KbdSlotProps {
  /** The visible glyph wrapper, rendered only with `label`. */
  readonly symbol?: SlotProps<"span">;
  /** The visually hidden key name, rendered only with `label`. */
  readonly label?: SlotProps<"span">;
}

export interface KbdOwnProps {
  readonly children?: ReactNode;
  /** Spoken name of a symbol key ("Command" for ⌘). Hides the glyph from assistive technology. */
  readonly label?: string;
  readonly slotProps?: KbdSlotProps;
}

export type KbdProps<TAs extends ElementType = "kbd"> = RenderableProps<
  TAs,
  KbdOwnProps,
  Record<string, never>,
  HTMLElement
>;

export interface KbdGroupOwnProps {
  readonly children?: ReactNode;
}

export type KbdGroupProps<TAs extends ElementType = "kbd"> = RenderableProps<
  TAs,
  KbdGroupOwnProps,
  Record<string, never>,
  HTMLElement
>;
