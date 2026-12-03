<!-- Generated from the package source. Do not edit by hand. -->
# skip-link

- Import: `@gunkin/uiify/components/skip-link`
- Tier 0 (RSC — zero client JavaScript); state source none; native element `a[href=#id] + div + target[tabindex=-1]`
- Without JavaScript: full
- Types file: `dist/components/skip-link.d.ts`
- Note: Native fragment links hidden by behavior.css until :focus-visible; the target's tabindex=-1 receives focus without JavaScript. No scroll-margin: one offset owner per scroller.
- Status: pending

## Related knowledge

- Recipe: [skip-link](../../../skills/uiify/references/elements/skip-link.md)

## Exports

- Runtime: `SkipLink`, `SkipLinkGroup`, `SkipLinkTarget`
- Types: `SkipLinkGroupProps`, `SkipLinkLabels`, `SkipLinkOwnProps`, `SkipLinkProps`, `SkipLinkTargetOwnProps`, `SkipLinkTargetProps`

## Props and shapes

### SkipLinkLabels

Built-in English copy. Links to other targets pass their own text as children.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `content` | `string` | yes | Text of a `SkipLink` without children (default "Skip to content"). |

### SkipLinkOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no | Link text; defaults to `labels.content`. |
| `labels` | `Partial<SkipLinkLabels>` | no |  |

### SkipLinkTargetOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |

## Other types

- `SkipLinkProps`: `SkipLinkOwnProps & Omit<ComponentPropsWithRef<"a">, keyof SkipLinkOwnProps>` — A native fragment anchor, not polymorphic: a framework `Link` may intercept the jump and skip the browser's native focus move. `href` defaults to `#main-content`.
- `SkipLinkGroupProps`: `ComponentPropsWithRef<"div">` — Reveals all of its links together; no role and no landmark.
- `SkipLinkTargetProps<TAs>`: `RenderableProps<TAs, SkipLinkTargetOwnProps, Record<string, never>, HTMLElement>` — The region a `SkipLink` jumps to. Renders `id="main-content"` and `tabIndex={-1}` so the native fragment jump focuses it without JavaScript. It sets no `scroll-margin`: one offset owner per scroller (root `scroll-padding-block-start` or a `scroll-mt-*` class on this part).
