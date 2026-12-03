import type { ComponentPropsWithRef, ElementType, ReactNode } from "react";
import type { RenderableProps } from "@gunkin/uiify/core/render";
import type {
  NativeCheckControlOwnProps,
  NativeCheckControlSlotProps,
} from "../internal/native-check-control/types.js";

export type ChipSize = "sm" | "md" | "lg";
/** `default` is the unset tonal look; `outline` drops the fill for a bordered rim. */
export type ChipVariant = "default" | "outline";

export interface ChipLabels {
  /** Accessible name of a `ChipRemove`; `{label}` is the visible chip text (default "Remove {label}"). */
  readonly remove: string;
}

export interface ChipOwnProps {
  /** Visible chip content; a removable chip adds a `ChipRemove` after its text. */
  readonly children?: ReactNode;
  /** Sets the chip's height and text size; the optional skin treats unset as `md`. */
  readonly size?: ChipSize;
  /** Sets the unselected look; `default` is the same as leaving it unset. */
  readonly variant?: ChipVariant;
}

/**
 * A `span` by default; `as`/`render` make it a link, a framework `Link` or a button. The selected
 * look follows the native `aria-current` or `aria-pressed` attribute the consumer writes.
 */
export type ChipProps<TAs extends ElementType = "span"> = RenderableProps<
  TAs,
  ChipOwnProps,
  Record<string, never>,
  HTMLElement
>;

export interface ChipRemoveOwnProps {
  /** Content in place of the default ✕ glyph. */
  readonly children?: ReactNode;
  /** The visible chip text; it fills `{label}` in `labels.remove`. */
  readonly label: string;
  /** Overrides the built-in English name template of the remove control. */
  readonly labels?: Partial<ChipLabels>;
}

/**
 * A `button type="button"` by default; `as`/`render` make it a link to the URL without the value.
 * Inside a chip with no other interactive element its hit area covers the whole chip. Never nest it
 * in a chip that is itself a link or button.
 */
export type ChipRemoveProps<TAs extends ElementType = "button"> = RenderableProps<
  TAs,
  ChipRemoveOwnProps,
  Record<string, never>,
  HTMLElement
>;

export type ChipCheckboxSlotProps = NativeCheckControlSlotProps;

export interface ChipCheckboxOwnProps extends Pick<
  NativeCheckControlOwnProps,
  | "checked"
  | "defaultChecked"
  | "disabled"
  | "name"
  | "value"
  | "className"
  | "onCheckedChange"
  | "aria-label"
> {
  /** Required: a Tier 0 part has no `useId`. */
  readonly id: string;
  /** Visible chip text and the checkbox's accessible name. */
  readonly label: ReactNode;
  /** Sets the chip's height and text size. */
  readonly size?: ChipSize;
  /** Sets the unchecked look; `default` is the same as leaving it unset. */
  readonly variant?: ChipVariant;
  /** Native attributes for the `input` and the `label`. */
  readonly slotProps?: ChipCheckboxSlotProps;
}

/**
 * A native checkbox inside a chip-shaped label. `className`, `size` and `variant` go to the label;
 * native props, `style`, `ref` and `data-*` go to the input, as on `Checkbox`.
 */
export type ChipCheckboxProps = ChipCheckboxOwnProps &
  Omit<
    ComponentPropsWithRef<"input">,
    keyof ChipCheckboxOwnProps | "type" | "children" | "dangerouslySetInnerHTML"
  >;

/**
 * A list of chips. Each child that is not an `li` is wrapped in one; `null`, `undefined` and
 * boolean children render nothing. A Fragment counts as one child: pass a list of chips as an array.
 */
export type ChipGroupProps = ComponentPropsWithRef<"ul">;

/** Same contract as `ChipGroup`; the client entry adds focus restoration after a removal. */
export type ChipGroupClientProps = ChipGroupProps;
