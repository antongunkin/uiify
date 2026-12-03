<!-- Generated from the package source. Do not edit by hand. -->
# navigation-menu

- Import: `@gunkin/uiify/components/navigation-menu`
- Tier 1 (RSC shell + thin client island); state source S1; native element `nav + button[popovertarget] + [popover] + a[href]`
- Without JavaScript: degraded-documented
- Types file: `dist/components/navigation-menu.d.ts`
- Note: Root entry is a server-pure native shell (open, Escape, outside press, one open, Tab order work without JavaScript); /client adds focus-out and SPA-navigation close, aria-expanded sync and opt-in openOnHover.

## Related knowledge

- Recipe: [navigation-menu](../../../skills/uiify/references/elements/navigation-menu.md)

## Exports

- Runtime: `NavigationMenu`, `NavigationMenuContent`, `NavigationMenuItem`, `NavigationMenuLink`, `NavigationMenuList`, `NavigationMenuTrigger`
- Types: `NavigationMenuClientOwnProps`, `NavigationMenuClientProps`, `NavigationMenuContentAlign`, `NavigationMenuContentOwnProps`, `NavigationMenuContentProps`, `NavigationMenuContentSlotProps`, `NavigationMenuDropdownContentOwnProps`, `NavigationMenuFullWidthContentOwnProps`, `NavigationMenuItemProps`, `NavigationMenuLinkOwnProps`, `NavigationMenuLinkProps`, `NavigationMenuListProps`, `NavigationMenuProps`, `NavigationMenuTriggerOwnProps`, `NavigationMenuTriggerProps`

## Values

- `NavigationMenuContentAlign`: `"start" | "center" | "end"` — Inline alignment of a dropdown panel to its trigger (logical, so RTL mirrors it).

## Props and shapes

### NavigationMenuClientOwnProps

Client root: the same `nav`, plus opt-in hover intent for mouse pointers.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `openOnHover` | `boolean` | no | Open a panel when a mouse rests on its trigger. Touch and keyboard keep click/tap. |

### NavigationMenuTriggerOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `target` | `string` | yes | `id` of the `NavigationMenuContent` this button toggles. |

### NavigationMenuContentSlotProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `backdrop` | `SlotProps<"button">` | no | The generated backdrop `button` under a full-width panel. |

### NavigationMenuDropdownContentOwnProps

A panel under its trigger.

Extends: `NavigationMenuContentSharedProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `align` | `NavigationMenuContentAlign` | no | Inline alignment of the panel to its trigger. |
| `backdrop` | `never` | no |  |
| `fullWidth` | `false` | no |  |
| `slotProps` | `never` | no |  |

### NavigationMenuFullWidthContentOwnProps

A panel across the header's full width; `backdrop` dims and shields the page below it.

Extends: `NavigationMenuContentSharedProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `align` | `never` | no |  |
| `backdrop` | `boolean` | no | Dim the page below the panel; pressing it closes the panel without activating the page. |
| `fullWidth` | `true` | yes | Span the viewport under the closest `Header`, or under the `nav` outside one. |
| `slotProps` | `NavigationMenuContentSlotProps` | no | Props of the generated backdrop `button`. |

### NavigationMenuLinkOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | no | The current page: writes `aria-current="page"`. |
| `children` | `ReactNode` | no |  |

## Other types

- `NavigationMenuProps`: `ComponentPropsWithRef<"nav">` — Root `nav`. The consumer names the landmark with `aria-label`; there is no built-in label.
- `NavigationMenuClientProps`: `NavigationMenuClientOwnProps & Omit<NavigationMenuProps, keyof NavigationMenuClientOwnProps>`
- `NavigationMenuListProps`: `ComponentPropsWithRef<"ul">` — `ul` of items. No `role` and no `aria-orientation`: these are links, not a menu.
- `NavigationMenuItemProps`: `ComponentPropsWithRef<"li">` — `li` holding a link, or a trigger followed by its content.
- `NavigationMenuTriggerProps<TAs>`: `NativeButtonProps<TAs, NavigationMenuTriggerOwnProps>`
- `NavigationMenuContentOwnProps`: `NavigationMenuDropdownContentOwnProps | NavigationMenuFullWidthContentOwnProps`
- `NavigationMenuContentProps`: `(NavigationMenuDropdownContentOwnProps & NavigationMenuContentNativeProps) | (NavigationMenuFullWidthContentOwnProps & NavigationMenuContentNativeProps)`
- `NavigationMenuLinkProps<TAs>`: `PolymorphicProps<TAs, NavigationMenuLinkOwnProps>` — `a` by default; `as` accepts a framework `Link` that forwards props and ref to an `a`.

## Sub-entries

### `@gunkin/uiify/components/navigation-menu/client`

- Runtime: `NavigationMenu`, `NavigationMenuContent`, `NavigationMenuItem`, `NavigationMenuLink`, `NavigationMenuList`, `NavigationMenuTrigger`
- Types: `NavigationMenuClientOwnProps`, `NavigationMenuProps`, `NavigationMenuContentAlign`, `NavigationMenuContentOwnProps`, `NavigationMenuContentProps`, `NavigationMenuContentSlotProps`, `NavigationMenuDropdownContentOwnProps`, `NavigationMenuFullWidthContentOwnProps`, `NavigationMenuItemProps`, `NavigationMenuLinkOwnProps`, `NavigationMenuLinkProps`, `NavigationMenuListProps`, `NavigationMenuTriggerOwnProps`, `NavigationMenuTriggerProps`
