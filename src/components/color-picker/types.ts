import type {
  ChangeEventHandler,
  ComponentPropsWithRef,
  CSSProperties,
  ReactNode,
  Ref,
} from "react";
import type { ConsumerDataAttributes, SlotProps } from "../../core/slot-props.js";

export type ColorSpace = "limited-srgb" | "display-p3";

export type ColorPickerFieldSlotProps = SlotProps<"div">;
export type ColorPickerLabelSlotProps = SlotProps<"label">;
export type ColorPickerSurfaceSlotProps = SlotProps<"div">;
export type ColorPickerControlSlotProps = SlotProps<"input">;
export type ColorPickerInputSlotProps = SlotProps<"input"> & {
  readonly alpha?: string | undefined;
  readonly colorspace?: ColorSpace | undefined;
};

export type ColorPickerDescriptionSlotProps = SlotProps<"p">;
export type ColorPickerErrorSlotProps = SlotProps<"p">;

export interface ColorPickerLabels {
  /** Suffix of the native color field's accessible name in editable mode. */
  readonly picker: string;
  /** Error text and validation message for a typed text that is not a CSS color. */
  readonly invalid: string;
}

export interface ColorPickerSlotProps {
  readonly field?: ColorPickerFieldSlotProps;
  readonly label?: ColorPickerLabelSlotProps;
  readonly surface?: ColorPickerSurfaceSlotProps;
  readonly control?: ColorPickerControlSlotProps;
  readonly input?: ColorPickerInputSlotProps;
  readonly description?: ColorPickerDescriptionSlotProps;
  readonly error?: ColorPickerErrorSlotProps;
}

export interface ColorPickerOwnProps {
  readonly alpha?: boolean;
  readonly colorSpace?: ColorSpace;
  readonly defaultValue?: string;
  /** Description after the field; its id joins `aria-describedby` of the named control. */
  readonly description?: ReactNode;
  /** The text field becomes the editable form control: type any CSS color, pick with the swatch. */
  readonly editable?: boolean;
  readonly label: ReactNode;
  readonly labels?: Partial<ColorPickerLabels>;
  readonly onValueChange?: (value: string) => void;
  readonly slotProps?: ColorPickerSlotProps;
  readonly value?: string;
}

export type ColorPickerProps = Omit<
  ComponentPropsWithRef<"input">,
  "alpha" | "className" | "colorSpace" | "defaultValue" | "onChange" | "ref" | "style" | "value"
> &
  ColorPickerOwnProps & {
    readonly className?: string;
    readonly onChange?: ChangeEventHandler<HTMLInputElement>;
    readonly ref?: Ref<HTMLInputElement>;
    readonly style?: CSSProperties;
  } & ConsumerDataAttributes;
