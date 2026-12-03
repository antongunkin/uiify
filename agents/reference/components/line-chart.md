<!-- Generated from the package source. Do not edit by hand. -->
# line-chart

- Import: `@gunkin/uiify/components/line-chart`
- Tier 0 (RSC — zero client JavaScript); state source none; native element `figure>ol>li`
- Without JavaScript: full
- Types file: `dist/components/line-chart.d.ts`
- Note: Static line segments are computed during render and expressed as percentage CSS custom properties; the decorative CSS line has an accessible table fallback.

## Related knowledge

- Recipe: [line-chart](../../../skills/uiify/references/elements/line-chart.md)

## Exports

- Runtime: `LineChart`
- Types: `LineChartAxisLabel`, `LineChartCompactProps`, `LineChartCompactSlotProps`, `LineChartCurve`, `LineChartDashStyle`, `LineChartData`, `LineChartDataProps`, `LineChartLabels`, `LineChartMark`, `LineChartOwnProps`, `LineChartPointerPosition`, `LineChartProps`, `LineChartReferenceArea`, `LineChartReferenceLine`, `LineChartSeries`, `LineChartSeriesProps`, `LineChartSlotProps`, `LineChartVariant`, `LineChartXScale`

## Values

- `LineChartCurve`: `"linear" | "stepAfter" | "stepBefore"` — `stepAfter`: a value holds until the next point; `stepBefore`: it holds back to the previous one.
- `LineChartXScale`: `"point" | "time"` — `point`: equal spacing by order; `time`: spacing proportional to `time`.
- `LineChartMark`: `"first" | "last" | "min" | "max"`
- `LineChartDashStyle`: `"solid" | "dashed" | "dotted"`
- `LineChartVariant`: `"default" | "compact"`

## Props and shapes

### LineChartSlotProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `caption` | `SlotProps<"figcaption">` | no |  |
| `readout` | `SlotProps<"div">` | no |  |
| `readoutTime` | `SlotProps<"span">` | no |  |
| `readoutValue` | `SlotProps<"span">` | no |  |
| `plot` | `SlotProps<"div">` | no |  |
| `scrollViewport` | `SlotProps<"div">` | no |  |
| `canvas` | `SlotProps<"div">` | no |  |
| `viewport` | `SlotProps<"div">` | no |  |
| `points` | `SlotProps<"ol">` | no |  |
| `point` | `LineChartIndexedSlotProps<LineChartPointElementProps>` | no |  |
| `pointHit` | `LineChartRepeatedSlotProps<"button">` | no |  |
| `crosshair` | `SlotProps<"div">` | no |  |
| `crosshairMarker` | `SlotProps<"span">` | no |  |
| `timeViewport` | `SlotProps<"div">` | no |  |
| `timeAxis` | `SlotProps<"ol">` | no |  |
| `timeAxisLabel` | `LineChartRepeatedSlotProps<"li">` | no |  |
| `crosshairTime` | `SlotProps<"li">` | no |  |
| `valueAxis` | `SlotProps<"ol">` | no |  |
| `valueAxisLabel` | `LineChartRepeatedSlotProps<"li">` | no |  |
| `crosshairValue` | `SlotProps<"li">` | no |  |
| `liveScrollport` | `SlotProps<"div">` | no |  |
| `liveSpacer` | `SlotProps<"div">` | no |  |
| `livePointRow` | `LineChartRepeatedSlotProps<"div">` | no |  |
| `dataTable` | `SlotProps<"table">` | no |  |
| `dataTableHead` | `SlotProps<"thead">` | no |  |
| `dataTableHeaderRow` | `SlotProps<"tr">` | no |  |
| `dataTableTimeHeader` | `SlotProps<"th">` | no |  |
| `dataTableValueHeader` | `SlotProps<"th">` | no |  |
| `dataTableBody` | `SlotProps<"tbody">` | no |  |
| `dataTableRow` | `LineChartRepeatedSlotProps<"tr">` | no |  |
| `dataTableTimeCell` | `LineChartRepeatedSlotProps<"th">` | no |  |
| `dataTableValueCell` | `LineChartRepeatedSlotProps<"td">` | no |  |
| `series` | `LineChartRepeatedSlotProps<"ol">` | no | One list per series (`series` mode); `byItemIndex` is the series index. |
| `pointFill` | `LineChartRepeatedSlotProps<"span">` | no | Area fill under a point's incoming run (`area`); `byItemIndex` is the point index. |
| `hits` | `SlotProps<"ol">` | no | Per-x hit buttons list (`series` mode with `interactive`); its buttons use `pointHit`. |
| `areas` | `SlotProps<"ol">` | no |  |
| `area` | `LineChartRepeatedSlotProps<"li">` | no |  |
| `referenceLines` | `SlotProps<"ol">` | no |  |
| `referenceLine` | `LineChartRepeatedSlotProps<"li">` | no |  |
| `referenceLineLabel` | `LineChartRepeatedSlotProps<"span">` | no |  |
| `legend` | `SlotProps<"ul">` | no |  |
| `legendItem` | `LineChartRepeatedSlotProps<"li">` | no |  |
| `legendSwatch` | `LineChartRepeatedSlotProps<"span">` | no |  |
| `readoutSeries` | `LineChartRepeatedSlotProps<"span">` | no | Per-series readout entry; `byItemIndex` is the series index. |
| `dataTableSeriesHeader` | `LineChartRepeatedSlotProps<"th">` | no | Per-series column header; `byItemIndex` is the series index. |
| `dataTableSeriesCell` | `LineChartRepeatedSlotProps<"td">` | no | Per-series value cell; `byItemIndex` is the series index. |

### LineChartCompactSlotProps

Slots of `variant="compact"`: every part is a phrasing `span`.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `points` | `SlotProps<"span">` | no |  |
| `point` | `LineChartIndexedSlotProps<LineChartPointElementProps>` | no |  |
| `pointFill` | `LineChartRepeatedSlotProps<"span">` | no |  |
| `referenceLines` | `SlotProps<"span">` | no |  |
| `referenceLine` | `LineChartRepeatedSlotProps<"span">` | no |  |

### LineChartData

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `time` | `string \| number` | yes | A number, or an ISO 8601 date/date-time string (UTC when it has no offset) for `xScale="time"`. |
| `value` | `number \| null` | yes | `null` is a gap: no dot and no segment; the table prints `labels.noData`. |

### LineChartSeries

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | yes | Stable key; rendered as `data-series`. |
| `label` | `string` | yes | Legend text, table column header and readout entry. |
| `data` | `readonly LineChartData[]` | yes |  |
| `color` | `string` | no | Any CSS color. Defaults to the `--chart-1`…`--chart-5` cycle. |
| `dashStyle` | `LineChartDashStyle` | no | Defaults to `solid`, `dashed`, `dotted` by series index when there are several series. |

### LineChartReferenceArea

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `from` | `string \| number` | yes |  |
| `to` | `string \| number` | yes |  |
| `label` | `string` | no | Shown in the legend and appended to table row headers inside the area. |

### LineChartReferenceLine

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | `number` | yes |  |
| `label` | `string` | no | Shown at the line's end and in the legend. |

### LineChartLabels

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `chart` | `string` | yes | Accessible name when `aria-label` is not set. |
| `points` | `string` | yes |  |
| `dates` | `string` | yes |  |
| `values` | `string` | yes |  |
| `data` | `string` | yes |  |
| `time` | `string` | yes |  |
| `value` | `string` | yes |  |
| `point` | `string` | yes |  |
| `noData` | `string` | yes |  |
| `legend` | `string` | yes |  |
| `summary` | `string` | yes | Compact accessible name: `{label}`, `{first}`, `{last}`, `{min}`, `{max}`, `{start}`, `{end}`. |
| `empty` | `string` | yes | Compact accessible name when nothing is plotted. |

### LineChartAxisLabel

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | yes |  |
| `position` | `number` | yes | Position on the axis as a percentage from 0 to 100. |

### LineChartPointerPosition

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `index` | `number` | yes |  |
| `offsetY` | `number` | yes | Pointer offset inside the point hit area, in CSS pixels. |

### LineChartDataProps

Extends: `LineChartDefaultProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `data` | `readonly LineChartData[]` | yes |  |
| `series` | `never` | no |  |

### LineChartSeriesProps

Extends: `LineChartDefaultProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `series` | `readonly LineChartSeries[]` | yes | Several series; point indices (`activePointIndex`…) address distinct x positions. |
| `data` | `never` | no |  |

### LineChartCompactProps

A word-sized chart (`span[role=img]`) named by `labels.summary`; no axes, legend or table.

Extends: `LineChartCommonProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `variant` | `"compact"` | yes |  |
| `data` | `readonly LineChartData[]` | yes |  |
| `slotProps` | `LineChartCompactSlotProps` | no |  |
| `series` | `never` | no |  |
| `activePointIndex` | `never` | no |  |
| `cursorY` | `never` | no |  |
| `interactive` | `never` | no |  |
| `legend` | `never` | no |  |
| `onPointClick` | `never` | no |  |
| `onPointPointerLeave` | `never` | no |  |
| `onPointPointerMove` | `never` | no |  |
| `referenceAreas` | `never` | no |  |
| `selectedPointIndex` | `never` | no |  |
| `xAxis` | `never` | no |  |
| `yAxis` | `never` | no |  |

### LineChartViewExtraProps

Internal props the client entry passes to `LineChart`; not part of the public API.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `pointLayer` | `ReactNode` | no | Replaces the static point list (e.g. with a virtualized layer). |
| `announceReadout` | `boolean` | no | Announce readout changes; off for streaming data. Defaults to `true`. |
| `slotCount` | `number` | no | Point slots across the content. When set, the crosshair sits at slot centers — `(slotOffset + index + 0.5) / slotCount` — instead of spreading `data` edge to edge. |
| `slotOffset` | `number` | no | Slot of `data[0]` when `data` is a slice. Defaults to `0`. |

### LineChartPointProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `as` | `"div" \| "li" \| "span"` | yes |  |
| `point` | `LineChartData` | yes |  |
| `previousPoint` | `LineChartData \| undefined` | yes |  |
| `curve` | `LineChartCurve \| undefined` | no | Defaults to `"linear"`. |
| `geometry` | `LinePointGeometry \| undefined` | no | Precomputed geometry (static lists); live rows derive it from `previousPoint`. |
| `fill` | `boolean \| undefined` | no | Render a `pointFill` child under a solid incoming run. |
| `index` | `number` | yes | Index reported to the pointer and click callbacks, and used for x in the static list. |
| `count` | `number` | yes |  |
| `min` | `number` | yes |  |
| `max` | `number` | yes |  |
| `interactive` | `boolean` | yes |  |
| `isActive` | `boolean` | yes |  |
| `isSelected` | `boolean` | yes |  |
| `cursorY` | `number \| undefined` | no |  |
| `onPointClick` | `((index: number) => void) \| undefined` | no |  |
| `onPointPointerLeave` | `(() => void) \| undefined` | no |  |
| `onPointPointerMove` | `((position: LineChartPointerPosition) => void) \| undefined` | no |  |
| `slotProps` | `Pick<LineChartSlotProps, "point" \| "pointHit" \| "pointFill"> \| undefined` | no |  |
| `hitLabel` | `string \| undefined` | no | Hit button name; defaults to `Point {time}`. |
| `mark` | `string \| undefined` | no | Space-separated mark kinds (`data-mark`). |
| `trend` | `boolean \| undefined` | no | Write `data-trend` (single-series charts). Defaults to `true`. |

## Other types

- `LineChartOwnProps`: `LineChartDataProps | LineChartSeriesProps | LineChartCompactProps`
- `LineChartProps<TAs>`: `RenderableProps<TAs, LineChartOwnProps, Record<string, never>, HTMLElement>`
- `LineChartClientOwnProps`: `(LineChartDataProps & LineChartLiveProps) | (LineChartSeriesProps & { readonly visibleCount?: never }) | (LineChartCompactProps & { readonly visibleCount?: never })`
- `LineChartClientProps<TAs>`: `RenderableProps<TAs, LineChartClientOwnProps, Record<string, never>, HTMLElement>`
- `LineChartViewProps`: `LineChartOwnProps & LineChartViewExtraProps`

## Sub-entries

### `@gunkin/uiify/components/line-chart/client`

- Runtime: `LineChartClient`
- Types: `LineChartAxisLabel`, `LineChartClientOwnProps`, `LineChartClientProps`, `LineChartCompactProps`, `LineChartCompactSlotProps`, `LineChartCurve`, `LineChartDashStyle`, `LineChartData`, `LineChartDataProps`, `LineChartLabels`, `LineChartMark`, `LineChartOwnProps`, `LineChartPointerPosition`, `LineChartProps`, `LineChartReferenceArea`, `LineChartReferenceLine`, `LineChartSeries`, `LineChartSeriesProps`, `LineChartSlotProps`, `LineChartVariant`, `LineChartXScale`
