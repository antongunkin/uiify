<!-- Generated from the package source. Do not edit by hand. -->
# chip

- Import: `@gunkin/uiify/components/chip`
- Tier 0 (RSC — zero client JavaScript); state source S1; native element `ul > li > span + button | a[href] | label > input[type=checkbox]`
- Without JavaScript: full
- Types file: `dist/components/chip.d.ts`
- Note: Server-pure ChipGroup, Chip, ChipRemove and ChipCheckbox: removal by link or form submit and toggling a checkbox chip work without JavaScript. ChipGroupClient in the /client entry restores focus after a client-side removal.
- Status: pending

## Related knowledge

- Recipe: [chip](../../../skills/uiify/references/elements/chip.md)

## Exports

- Runtime: `Chip`, `ChipRemove`, `ChipCheckbox`, `ChipGroup`
- Types: `ChipCheckboxOwnProps`, `ChipCheckboxProps`, `ChipCheckboxSlotProps`, `ChipGroupClientProps`, `ChipGroupProps`, `ChipLabels`, `ChipOwnProps`, `ChipProps`, `ChipRemoveOwnProps`, `ChipRemoveProps`, `ChipSize`, `ChipVariant`

## Values

- `ChipSize`: `"sm" | "md" | "lg"`
- `ChipVariant`: `"default" | "outline"` — `default` is the unset tonal look; `outline` drops the fill for a bordered rim.

## Props and shapes

### ChipLabels

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `remove` | `string` | yes | Accessible name of a `ChipRemove`; `{label}` is the visible chip text (default "Remove {label}"). |

### ChipOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no | Visible chip content; a removable chip adds a `ChipRemove` after its text. |
| `size` | `ChipSize` | no | Sets the chip's height and text size; the optional skin treats unset as `md`. |
| `variant` | `ChipVariant` | no | Sets the unselected look; `default` is the same as leaving it unset. |

### ChipRemoveOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no | Content in place of the default ✕ glyph. |
| `label` | `string` | yes | The visible chip text; it fills `{label}` in `labels.remove`. |
| `labels` | `Partial<ChipLabels>` | no | Overrides the built-in English name template of the remove control. |

### ChipCheckboxOwnProps

Extends: `Pick<NativeCheckControlOwnProps, | "checked" | "defaultChecked" | "disabled" | "name" | "value" | "className" | "onCheckedChange" | "aria-label">`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | yes | Required: a Tier 0 part has no `useId`. |
| `label` | `ReactNode` | yes | Visible chip text and the checkbox's accessible name. |
| `size` | `ChipSize` | no | Sets the chip's height and text size. |
| `variant` | `ChipVariant` | no | Sets the unchecked look; `default` is the same as leaving it unset. |
| `slotProps` | `ChipCheckboxSlotProps` | no | Native attributes for the `input` and the `label`. |

## Other types

- `ChipProps<TAs>`: `RenderableProps<TAs, ChipOwnProps, Record<string, never>, HTMLElement>` — A `span` by default; `as`/`render` make it a link, a framework `Link` or a button. The selected look follows the native `aria-current` or `aria-pressed` attribute the consumer writes.
- `ChipRemoveProps<TAs>`: `RenderableProps<TAs, ChipRemoveOwnProps, Record<string, never>, HTMLElement>` — A `button type="button"` by default; `as`/`render` make it a link to the URL without the value. Inside a chip with no other interactive element its hit area covers the whole chip. Never nest it in a chip that is itself a link or button.
- `ChipCheckboxSlotProps`: `NativeCheckControlSlotProps`
- `ChipCheckboxProps`: `ChipCheckboxOwnProps & Omit<ComponentPropsWithRef<"input">, keyof ChipCheckboxOwnProps | "type" | "children" | "dangerouslySetInnerHTML">` — A native checkbox inside a chip-shaped label. `className`, `size` and `variant` go to the label; native props, `style`, `ref` and `data-*` go to the input, as on `Checkbox`.
- `ChipGroupProps`: `ComponentPropsWithRef<"ul">` — A list of chips. Each child that is not an `li` is wrapped in one; `null`, `undefined` and boolean children render nothing. A Fragment counts as one child: pass a list of chips as an array.
- `ChipGroupClientProps`: `ChipGroupProps` — Same contract as `ChipGroup`; the client entry adds focus restoration after a removal.

## Sub-entries

### `@gunkin/uiify/components/chip/client`

- Runtime: `ChipGroupClient`
- Types: `ChipGroupClientProps`, `ChipGroupProps`
