<!-- Generated from the package source. Do not edit by hand. -->
# color-picker

- Import: `@gunkin/uiify/components/color-picker`
- Tier 1 (RSC shell + thin client island); state source S1; native element `input[type=text] + input[type=color]`
- Without JavaScript: degraded-documented
- Types file: `dist/components/color-picker.d.ts`

## Related knowledge

- Recipe: [color-picker](../../../skills/uiify/references/elements/color-picker.md)

## Exports

- Runtime: `ColorPicker`, `DEFAULT_COLOR_PICKER_LABELS`
- Types: `ColorPickerControlSlotProps`, `ColorPickerDescriptionSlotProps`, `ColorPickerErrorSlotProps`, `ColorPickerFieldSlotProps`, `ColorPickerInputSlotProps`, `ColorPickerLabels`, `ColorPickerLabelSlotProps`, `ColorPickerProps`, `ColorPickerSlotProps`, `ColorPickerSurfaceSlotProps`, `ColorSpace`

## Values

- `ColorSpace`: `"limited-srgb" | "display-p3"`

## Props and shapes

### ColorPickerLabels

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `picker` | `string` | yes | Suffix of the native color field's accessible name in editable mode. |
| `invalid` | `string` | yes | Error text and validation message for a typed text that is not a CSS color. |

### ColorPickerSlotProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `field` | `ColorPickerFieldSlotProps` | no |  |
| `label` | `ColorPickerLabelSlotProps` | no |  |
| `surface` | `ColorPickerSurfaceSlotProps` | no |  |
| `control` | `ColorPickerControlSlotProps` | no |  |
| `input` | `ColorPickerInputSlotProps` | no |  |
| `description` | `ColorPickerDescriptionSlotProps` | no |  |
| `error` | `ColorPickerErrorSlotProps` | no |  |

### ColorPickerOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `alpha` | `boolean` | no |  |
| `colorSpace` | `ColorSpace` | no |  |
| `defaultValue` | `string` | no |  |
| `description` | `ReactNode` | no | Description after the field; its id joins `aria-describedby` of the named control. |
| `editable` | `boolean` | no | The text field becomes the editable form control: type any CSS color, pick with the swatch. |
| `label` | `ReactNode` | yes |  |
| `labels` | `Partial<ColorPickerLabels>` | no |  |
| `onValueChange` | `(value: string) => void` | no |  |
| `slotProps` | `ColorPickerSlotProps` | no |  |
| `value` | `string` | no |  |

## Other types

- `ColorPickerFieldSlotProps`: `SlotProps<"div">`
- `ColorPickerLabelSlotProps`: `SlotProps<"label">`
- `ColorPickerSurfaceSlotProps`: `SlotProps<"div">`
- `ColorPickerControlSlotProps`: `SlotProps<"input">`
- `ColorPickerInputSlotProps`: `SlotProps<"input"> & { readonly alpha?: string | undefined; readonly colorspace?: ColorSpace | undefined; }`
- `ColorPickerDescriptionSlotProps`: `SlotProps<"p">`
- `ColorPickerErrorSlotProps`: `SlotProps<"p">`
- `ColorPickerProps`: `Omit<ComponentPropsWithRef<"input">, "alpha" | "className" | "colorSpace" | "defaultValue" | "onChange" | "ref" | "style" | "value"> & ColorPickerOwnProps & { readonly className?: string; readonly onChange?: ChangeEventHandler<HTMLInputElement>; readonly ref?: Ref<HTMLInputElement>; readonly style?: CSSProperties; } & ConsumerDataAttributes`
