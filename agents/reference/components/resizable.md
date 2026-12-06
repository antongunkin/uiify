<!-- Generated from the package source. Do not edit by hand. -->
# resizable

- Import: `@gunkin/uiify/components/resizable`
- Tier 2 (Client component — pre-hydration SSR); state source none; native element `div[flex] > div[panel] + div[handle: role=separator after hydration]`
- Without JavaScript: pre-hydration-only
- Types file: `dist/components/resizable.d.ts`
- Status: pending

## Related knowledge

- Recipe: [resizable](../../../skills/uiify/references/elements/resizable.md)

## Exports

- Runtime: `ResizableHandle`, `ResizablePanel`, `ResizablePanelGroup`
- Types: `ResizableHandleOwnProps`, `ResizableHandleProps`, `ResizableLabels`, `ResizableLayout`, `ResizableLayoutChangeDetails`, `ResizableLayoutChangeReason`, `ResizableLength`, `ResizableOrientation`, `ResizablePanelGroupOwnProps`, `ResizablePanelGroupProps`, `ResizablePanelOwnProps`, `ResizablePanelProps`

## Values

- `ResizableOrientation`: `"horizontal" | "vertical"`
- `ResizableLayoutChangeReason`: `"pointer" | "keyboard" | "reset" | "escape"`

## Props and shapes

### ResizableLayoutChangeDetails

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `reason` | `ResizableLayoutChangeReason` | yes |  |
| `event` | `Event \| null` | yes |  |

### ResizableLabels

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `handle` | `string` | yes | Fallback name of a handle the consumer did not name. |
| `valuePixels` | `string` | yes | `aria-valuetext` for panels sized in px or rem; `{value}` is a formatted number. |
| `valuePercent` | `string` | yes | `aria-valuetext` for panels sized in percent. |

### ResizablePanelGroupOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `orientation` | `ResizableOrientation` | no |  |
| `defaultLayout` | `ResizableLayout` | no | Read once at mount. |
| `layout` | `ResizableLayout` | no | Controlled layout: the group renders exactly this and reports changes to `onLayoutChange`. |
| `onLayoutChange` | `(layout: ResizableLayout, details: ResizableLayoutChangeDetails) => void` | no | Fires once per committed change (pointer release, key step, reset, Escape restore). |
| `keyboardStep` | `ResizableLength` | no | Distance of one arrow key press. Defaults to `"1rem"`; Shift multiplies it by four. |
| `labels` | `Partial<ResizableLabels>` | no |  |
| `locale` | `string` | no | BCP 47 locale used to format `aria-valuetext`. Defaults to `"en-US"`. |

### ResizablePanelOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `id` | `string` | yes | Layout key and DOM id. |
| `defaultSize` | `ResizableLength` | no | Omitted: the panel is a fill panel that absorbs the free space. |
| `minSize` | `ResizableLength` | no |  |
| `maxSize` | `ResizableLength` | no |  |

### ResizableHandleOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `withHandle` | `boolean` | no | Renders a small decorative grip inside the handle. |
| `disabled` | `boolean` | no |  |

### ResizablePanelEntry

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | yes |  |
| `getDefaultSize` | `() => ResizableLength \| undefined` | yes |  |

### ResizableGroupContextValue

Internal: shared by the three parts, not exported from the barrel.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `orientation` | `ResizableOrientation` | yes |  |
| `mountLayout` | `ResizableLayout \| undefined` | yes | `defaultLayout` captured at mount. |
| `layout` | `ResizableLayout \| undefined` | yes | The controlled `layout`, or `undefined` when uncontrolled. |
| `labels` | `ResizableLabels` | yes |  |
| `locale` | `string` | yes |  |
| `keyboardStep` | `ResizableLength` | yes |  |
| `groupRef` | `RefObject<HTMLDivElement \| null>` | yes |  |
| `emitLayoutChange` | `(layout: ResizableLayout, details: ResizableLayoutChangeDetails) => void` | yes |  |
| `registerHandle` | `(refresh: () => void) => () => void` | yes |  |
| `registerPanel` | `(entry: ResizablePanelEntry) => () => void` | yes |  |
| `getPanelDefaultSize` | `(id: string) => ResizableLength \| undefined` | yes |  |

## Other types

- `ResizableLength`: `` `${number}%` | `${number}px` | `${number}rem` `` — A CSS length the library can resolve itself: percent of the group, `px` or `rem`.
- `ResizableLayout`: `Readonly<Record<string, ResizableLength>>` — Panel id → size. Panels without an entry (the fill panel) are absent.
- `ResizablePanelGroupProps`: `ResizablePanelGroupOwnProps & Omit<ComponentPropsWithRef<"div">, keyof ResizablePanelGroupOwnProps>`
- `ResizablePanelProps`: `ResizablePanelOwnProps & Omit<ComponentPropsWithRef<"div">, keyof ResizablePanelOwnProps>`
- `ResizableHandleProps`: `ResizableHandleOwnProps & Omit<ComponentPropsWithRef<"div">, keyof ResizableHandleOwnProps>`
