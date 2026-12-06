<!-- Generated from the package source. Do not edit by hand. -->
# kbd

- Import: `@gunkin/uiify/components/kbd`
- Tier 0 (RSC — zero client JavaScript); state source none; native element `kbd > kbd`
- Without JavaScript: full
- Types file: `dist/components/kbd.d.ts`

## Related knowledge

- Recipe: [kbd](../../../skills/uiify/references/elements/kbd.md)

## Exports

- Runtime: `Kbd`, `KbdGroup`
- Types: `KbdGroupOwnProps`, `KbdGroupProps`, `KbdOwnProps`, `KbdProps`, `KbdSlotProps`

## Props and shapes

### KbdSlotProps

Props for the nodes Kbd renders around its content when it has a `label`.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `symbol` | `SlotProps<"span">` | no | The visible glyph wrapper, rendered only with `label`. |
| `label` | `SlotProps<"span">` | no | The visually hidden key name, rendered only with `label`. |

### KbdOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `label` | `string` | no | Spoken name of a symbol key ("Command" for ⌘). Hides the glyph from assistive technology. |
| `slotProps` | `KbdSlotProps` | no |  |

### KbdGroupOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |

## Other types

- `KbdProps<TAs>`: `RenderableProps<TAs, KbdOwnProps, Record<string, never>, HTMLElement>`
- `KbdGroupProps<TAs>`: `RenderableProps<TAs, KbdGroupOwnProps, Record<string, never>, HTMLElement>`
