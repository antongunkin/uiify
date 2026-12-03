<!-- Generated from the package source. Do not edit by hand. -->
# scroller

- Import: `@gunkin/uiify/components/scroller`
- Tier 0 (RSC — zero client JavaScript); state source none; native element `div > div[overflow-inline:auto]`
- Without JavaScript: full
- Types file: `dist/components/scroller.d.ts`
- Note: Root entry is server-pure: native inline scrolling, scroll-driven edge shades, bleed and snap are CSS; a name makes the viewport a focusable region. /client adds optional named previous/next buttons (hidden until hydration, tabindex -1), focus clearance and keep-current-in-view.

## Related knowledge

- Recipe: [scroller](../../../skills/uiify/references/elements/scroller.md)

## Exports

- Runtime: `Scroller`
- Types: `ScrollerBleed`, `ScrollerBleedSides`, `ScrollerOwnProps`, `ScrollerProps`, `ScrollerRootProps`, `ScrollerSlotProps`, `ScrollerSnap`, `ScrollerStyle`

## Values

- `ScrollerSnap`: `"proximity" | "mandatory"` — Snap behavior of the row; omitted means no snapping.

## Props and shapes

### ScrollerBleedSides

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `start` | `string` | no |  |
| `end` | `string` | no |  |

### ScrollerStyle

Per-instance custom properties the root accepts in `style`; a consumer value beats `bleed`.

Extends: `CSSProperties`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `"--uiify-scroller-bleed-start"` | `string` | no |  |
| `"--uiify-scroller-bleed-end"` | `string` | no |  |
| `"--uiify-scroller-edge-size"` | `string` | no |  |

### ScrollerSlotProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `viewport` | `SlotProps<"div">` | no | The scroll container. `className` styles the row (gap); `role="group"` replaces `region`. |
| `edgeStart` | `SlotProps<"span">` | no | The decorative shade at the inline start. |
| `edgeEnd` | `SlotProps<"span">` | no | The decorative shade at the inline end. |

### ScrollerOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no | Row items: each direct child is one item (it never shrinks and is a snap target). |
| `"aria-label"` | `string` | no | Accessible name, routed to the viewport. A name makes the viewport a focusable `role="region"` so keyboard users can scroll it; give one when nothing inside is focusable. |
| `"aria-labelledby"` | `string` | no | Id of the visible name, routed to the viewport like `aria-label`. |
| `bleed` | `ScrollerBleed` | no | Extend the row past its column on both sides (string) or per side. |
| `snap` | `ScrollerSnap` | no | Snap row items to the column's start edge. |
| `style` | `ScrollerStyle` | no |  |
| `slotProps` | `ScrollerSlotProps` | no |  |

### ScrollerLabels

Accessible names of the client previous/next controls.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `previous` | `string` | yes |  |
| `next` | `string` | yes |  |

### ScrollerIcons

Visible content of the client controls. Empty by default: `labels` names each button, and the style draws a chevron in an empty button, so headless output ships no glyph.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `previous` | `ReactNode` | no |  |
| `next` | `ReactNode` | no |  |

### ScrollerClientSlotProps

Extends: `ScrollerSlotProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `previousControl` | `SlotProps<"button">` | no | The previous control; `tabIndex: 0` puts it in the tab order. |
| `nextControl` | `SlotProps<"button">` | no | The next control; `tabIndex: 0` puts it in the tab order. |

### ScrollerClientOwnProps

Extends: `Omit<ScrollerOwnProps, "slotProps">`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `buttons` | `boolean` | no | Render previous/next buttons (hidden until hydration, out of the tab order by default). |
| `labels` | `Partial<ScrollerLabels>` | no |  |
| `icons` | `ScrollerIcons` | no |  |
| `slotProps` | `ScrollerClientSlotProps` | no |  |

### ScrollerBox

Physical box edges in viewport coordinates (a `DOMRect` subset).

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `left` | `number` | yes |  |
| `right` | `number` | yes |  |

### ScrollerMetrics

Scroll metrics of the viewport; `scrollLeft` is negative in RTL.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `scrollLeft` | `number` | yes |  |
| `scrollWidth` | `number` | yes |  |
| `clientWidth` | `number` | yes |  |

### ScrollerEdgeState

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `atStart` | `boolean` | yes |  |
| `atEnd` | `boolean` | yes |  |

### ScrollerMarkupProps

Shared markup inputs of the server and client roots (internal).

Extends: `ScrollerProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `viewportId` | `string` | no | Viewport id when no consumer id applies. |
| `after` | `ReactNode` | no | Extra nodes after the end edge (client controls). |

## Other types

- `ScrollerBleed`: `string | ScrollerBleedSides` — How far the row extends past its column on each side, as a CSS length. Values must not contain `%`: the same value sets the viewport's scroll padding, where `%` resolves against the scrollport instead of the containing block, so snap and focus scrolling would ignore the column. Use tokens, `cqi` and `calc()`/`max()` of those, for example `max(calc(var(--spacing) * 4), calc((100cqi - var(--container-5xl)) / 2 + var(--spacing) * 4))` for a centred `max-w-5xl px-4` column on a page with `container-type: inline-size`.
- `ScrollerRootProps`: `Omit<ComponentPropsWithRef<"div">, "aria-label" | "aria-labelledby" | "children" | "dangerouslySetInnerHTML" | "style"> & ConsumerDataAttributes` — Native root props; the name props move to the viewport.
- `ScrollerProps`: `ScrollerRootProps & ScrollerOwnProps`
- `ScrollerClientProps`: `ScrollerRootProps & ScrollerClientOwnProps`

## Sub-entries

### `@gunkin/uiify/components/scroller/client`

- Runtime: `ScrollerClient`
- Types: `ScrollerBleed`, `ScrollerBleedSides`, `ScrollerClientOwnProps`, `ScrollerClientProps`, `ScrollerClientSlotProps`, `ScrollerIcons`, `ScrollerLabels`, `ScrollerSnap`, `ScrollerStyle`
