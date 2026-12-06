<!-- Generated from the package source. Do not edit by hand. -->
# sidebar

- Import: `@gunkin/uiify/components/sidebar`
- Tier 0 (RSC — zero client JavaScript); state source S1; native element `nav + input[type=checkbox][role=switch] + [popover] + details`
- Without JavaScript: full
- Types file: `dist/components/sidebar.d.ts`

## Related knowledge

- Recipe: [sidebar](../../../skills/uiify/references/elements/sidebar.md)

## Exports

- Runtime: `Sidebar`, `SidebarClose`, `SidebarContent`, `SidebarFooter`, `SidebarGroup`, `SidebarGroupAction`, `SidebarGroupContent`, `SidebarGroupLabel`, `SidebarGroupTrigger`, `SidebarHeader`, `SidebarInset`, `SidebarMenu`, `SidebarMenuAction`, `SidebarMenuBadge`, `SidebarMenuButton`, `SidebarMenuItem`, `SidebarMenuSub`, `SidebarMenuSubButton`, `SidebarMenuSubItem`, `SidebarMenuTrigger`, `SidebarProvider`, `SidebarRail`, `SidebarSeparator`, `SidebarTrigger`
- Types: `SidebarCloseOwnProps`, `SidebarCloseProps`, `SidebarCollapsible`, `SidebarCollapsibleOwnProps`, `SidebarContentProps`, `SidebarFixedOwnProps`, `SidebarFooterProps`, `SidebarGroupActionProps`, `SidebarGroupCollapsibleOwnProps`, `SidebarGroupContentProps`, `SidebarGroupLabelProps`, `SidebarGroupProps`, `SidebarGroupStaticOwnProps`, `SidebarGroupTriggerProps`, `SidebarHeaderProps`, `SidebarInsetProps`, `SidebarLabels`, `SidebarMenuActionOwnProps`, `SidebarMenuActionProps`, `SidebarMenuBadgeProps`, `SidebarMenuButtonElementProps`, `SidebarMenuButtonLinkProps`, `SidebarMenuButtonOwnProps`, `SidebarMenuButtonProps`, `SidebarMenuButtonSize`, `SidebarMenuButtonState`, `SidebarMenuButtonVariant`, `SidebarMenuItemCollapsibleOwnProps`, `SidebarMenuItemProps`, `SidebarMenuItemSlotProps`, `SidebarMenuItemStaticOwnProps`, `SidebarMenuProps`, `SidebarMenuSubButtonElementProps`, `SidebarMenuSubButtonLinkProps`, `SidebarMenuSubButtonOwnProps`, `SidebarMenuSubButtonProps`, `SidebarMenuSubButtonSize`, `SidebarMenuSubItemProps`, `SidebarMenuSubProps`, `SidebarMenuTriggerOwnProps`, `SidebarMenuTriggerProps`, `SidebarOwnProps`, `SidebarPartOwnProps`, `SidebarPartProps`, `SidebarProps`, `SidebarProviderProps`, `SidebarRailOwnProps`, `SidebarRailProps`, `SidebarSeparatorProps`, `SidebarSide`, `SidebarSlotProps`, `SidebarTriggerClientOwnProps`, `SidebarTriggerClientProps`, `SidebarTriggerOwnProps`, `SidebarTriggerProps`, `SidebarTriggerSlotProps`, `SidebarVariant`

## Values

- `SidebarSide`: `"start" | "end"` — Logical edge of the panel; `start` is the left edge in LTR and the right edge in RTL.
- `SidebarVariant`: `"sidebar" | "floating" | "inset"` — `sidebar` (default) is the flush panel; `floating` and `inset` are recipe looks.
- `SidebarCollapsible`: `"offcanvas" | "icon" | "none"` — What the panel does on wide screens when its switch is off. `offcanvas` slides it out, `icon` keeps a 3rem rail of row squares, `none` is a fixed panel without popover or backdrop.
- `SidebarMenuButtonSize`: `"sm" | "default" | "lg"` — `default` is the standard row, the same as leaving `size` unset.
- `SidebarMenuButtonVariant`: `"default" | "outline"` — `default` is the plain row, the same as leaving `variant` unset.
- `SidebarMenuSubButtonSize`: `"sm" | "md"`

## Props and shapes

### SidebarLabels

Built-in English copy. Translate through `labels`; no `{name}` placeholders.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `toggle` | `string` | yes | Name of the collapse switch. |
| `open` | `string` | yes | Name of the narrow-screen opener. |
| `close` | `string` | yes | Name of `SidebarClose`. |

### SidebarSlotProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `backdrop` | `SlotProps<"button">` | no | The generated scrim `button` inside the open narrow sheet. |

### SidebarCollapsibleOwnProps

A collapsible panel: a native popover sheet below 48rem, with a generated backdrop.

Extends: `SidebarSharedOwnProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `collapsible` | `"offcanvas" \| "icon"` | no |  |
| `slotProps` | `SidebarSlotProps` | no | Props of the generated backdrop `button`. |

### SidebarFixedOwnProps

A fixed panel: no popover, no backdrop; stacks above (start) or below (end) the inset when narrow.

Extends: `SidebarSharedOwnProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `collapsible` | `"none"` | yes |  |
| `slotProps` | `never` | no |  |

### SidebarTriggerSlotProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `input` | `SlotProps<"input">` | no | The native switch (`input type="checkbox" role="switch"`): checked means expanded. |
| `sheetButton` | `SlotProps<"button">` | no | The narrow-screen opener (`button popovertarget`). |
| `icon` | `SlotProps<"span">` | no | The decorative wrapper of `children`. |

### SidebarTriggerOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no | Decorative icon; the controls are named by `labels`. |
| `defaultOpen` | `boolean` | no | Initial state of the switch, usually read on the server from a cookie. |
| `labels` | `Partial<SidebarLabels>` | no |  |
| `side` | `SidebarSide` | no | Must equal the panel's `side`. |
| `slotProps` | `SidebarTriggerSlotProps` | no | Props of the generated switch, narrow opener and icon wrapper. |
| `target` | `string` | yes | `id` of the `Sidebar` this trigger controls; the switch gets the id `{target}-open`. |

### SidebarTriggerClientOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `cookie` | `string` | no | Cookie name. When set, every toggle writes `{cookie}=true\|false; path=/; max-age=31536000; samesite=lax`; read it on the server and pass `defaultOpen`. |
| `onOpenChange` | `(open: boolean) => void` | no | Fires on every toggle of the switch: click, Space, rail and shortcut. |
| `open` | `boolean` | no | Controlled state of the switch. |
| `shortcut` | `string \| false` | no | Ctrl+key or Cmd+key toggles the panel (the sheet on narrow screens). Ignored with Shift or Alt, in editable fields and during IME composition. `false` disables it. |

### SidebarRailOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `target` | `string` | yes | `id` of the `Sidebar`; the rail is a `label` for its switch `{target}-open`. |

### SidebarCloseOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `labels` | `Partial<SidebarLabels>` | no |  |
| `target` | `string` | yes | `id` of the `Sidebar` sheet this button hides. |

### SidebarPartOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |

### SidebarMenuActionOwnProps

Extends: `SidebarPartOwnProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `showOnHover` | `boolean` | no | Visually hidden until the item is hovered or has focus within; still reachable by Tab. |

### SidebarGroupStaticOwnProps

A static group.

Extends: `SidebarPartOwnProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `collapsible` | `false` | no |  |
| `defaultOpen` | `never` | no |  |

### SidebarGroupCollapsibleOwnProps

A native `details` group; its first child is `SidebarGroupTrigger`.

Extends: `SidebarPartOwnProps`

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `as` | `never` | no |  |
| `collapsible` | `true` | yes |  |
| `defaultOpen` | `boolean` | no | Render the group open (pass it when the group holds the current row). |
| `render` | `never` | no |  |

### SidebarMenuItemStaticOwnProps

A static row item.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `collapsible` | `false` | no |  |
| `defaultOpen` | `never` | no |  |
| `slotProps` | `never` | no |  |

### SidebarMenuItemSlotProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `details` | `SlotProps<"details">` | no | The generated `details` that holds the item's children. |

### SidebarMenuItemCollapsibleOwnProps

An item whose children go inside a native `details`: `SidebarMenuTrigger` + `SidebarMenuSub`.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `collapsible` | `true` | yes |  |
| `defaultOpen` | `boolean` | no | Render the item open (pass it when the branch holds the current row). |
| `slotProps` | `SidebarMenuItemSlotProps` | no | Props of the generated `details`. |

### SidebarMenuButtonOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | no | The current row: writes `data-selected` and `aria-current` (`"page"` when the row has an `href`, otherwise `"true"`). |
| `children` | `ReactNode` | no |  |
| `disabled` | `boolean` | no | A button gets native `disabled`; a link loses its `href` and gets `aria-disabled`. |
| `size` | `SidebarMenuButtonSize` | no |  |
| `type` | `"button" \| "submit" \| "reset"` | no | Native button action; defaults to `button`. |
| `variant` | `SidebarMenuButtonVariant` | no |  |

### SidebarMenuButtonState

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | yes |  |
| `disabled` | `boolean` | yes |  |

### SidebarMenuTriggerOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | no |  |
| `size` | `SidebarMenuButtonSize` | no |  |
| `variant` | `SidebarMenuButtonVariant` | no |  |

### SidebarMenuSubButtonOwnProps

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | no | As on `SidebarMenuButton`. |
| `children` | `ReactNode` | no |  |
| `disabled` | `boolean` | no |  |
| `size` | `SidebarMenuSubButtonSize` | no |  |
| `type` | `"button" \| "submit" \| "reset"` | no | Native button action; defaults to `button`. |

## Other types

- `SidebarProviderProps`: `ComponentPropsWithRef<"div">` — Wrapper of a start panel, `SidebarInset` and an end panel; state lives in its switches.
- `SidebarOwnProps`: `SidebarCollapsibleOwnProps | SidebarFixedOwnProps`
- `SidebarProps<TAs>`: `PolymorphicProps<TAs, SidebarCollapsibleOwnProps> | PolymorphicProps<TAs, SidebarFixedOwnProps>` — `nav` by default (give it `aria-label`); `as="aside"` for a panel of controls.
- `SidebarTriggerProps`: `SidebarTriggerOwnProps & Omit<ComponentPropsWithRef<"span">, keyof SidebarTriggerOwnProps>` — Place it outside an `offcanvas` panel (e.g. in the inset header), or it cannot be reached once collapsed.
- `SidebarTriggerClientProps`: `SidebarTriggerClientOwnProps & Omit<SidebarTriggerProps, keyof SidebarTriggerClientOwnProps>`
- `SidebarRailProps`: `SidebarRailOwnProps & Omit<ComponentPropsWithRef<"label">, keyof SidebarRailOwnProps>` — A pointer convenience on the panel's inner edge; never a tab stop.
- `SidebarCloseProps`: `SidebarCloseOwnProps & Omit<ComponentPropsWithRef<"button">, keyof SidebarCloseOwnProps | "popoverTarget">` — Hides the open narrow sheet; not rendered while the panel is not an open sheet.
- `SidebarPartProps<TAs>`: `RenderableProps<TAs, SidebarPartOwnProps, Record<string, never>, HTMLElement>` — Props of a single-element part with `as`/`render`.
- `SidebarInsetProps<TAs>`: `SidebarPartProps<TAs>` — `main` by default; `as="div"` when the page already has a `main`.
- `SidebarHeaderProps<TAs>`: `SidebarPartProps<TAs>`
- `SidebarFooterProps<TAs>`: `SidebarPartProps<TAs>`
- `SidebarContentProps<TAs>`: `SidebarPartProps<TAs>` — The only scroll container of the panel.
- `SidebarSeparatorProps`: `ComponentPropsWithRef<"hr">` — Decorative `hr` (`role="none"`); pass `role={undefined}` for a semantic break.
- `SidebarGroupLabelProps<TAs>`: `SidebarPartProps<TAs>` — `div` by default; use `as="h2"`…`"h6"` for a section heading.
- `SidebarGroupActionProps<TAs>`: `SidebarPartProps<TAs>` — A button beside a static group's label; name it with `aria-label`.
- `SidebarGroupContentProps<TAs>`: `SidebarPartProps<TAs>`
- `SidebarMenuActionProps<TAs>`: `RenderableProps<TAs, SidebarMenuActionOwnProps, Record<string, never>, HTMLElement>` — Sibling of the row, never inside it; name it with `aria-label`.
- `SidebarGroupProps<TAs>`: `RenderableProps<TAs, SidebarGroupStaticOwnProps, Record<string, never>, HTMLElement> | (SidebarGroupCollapsibleOwnProps & Omit<ComponentPropsWithRef<"details">, keyof SidebarGroupCollapsibleOwnProps>)`
- `SidebarGroupTriggerProps`: `ComponentPropsWithRef<"summary">` — `summary` of a collapsible group: its label and an optional badge.
- `SidebarMenuProps`: `ComponentPropsWithRef<"ul">`
- `SidebarMenuBadgeProps`: `ComponentPropsWithRef<"span">`
- `SidebarMenuSubProps`: `ComponentPropsWithRef<"ul">`
- `SidebarMenuSubItemProps`: `ComponentPropsWithRef<"li">`
- `SidebarMenuItemProps`: `(SidebarMenuItemStaticOwnProps & SidebarMenuItemNativeProps) | (SidebarMenuItemCollapsibleOwnProps & SidebarMenuItemNativeProps)`
- `SidebarMenuButtonLinkProps`: `SidebarMenuButtonOwnProps & { readonly href: string; readonly type?: never; } & Omit<ComponentPropsWithRef<"a">, keyof SidebarMenuButtonOwnProps | "href" | "as" | "render">` — Link branch: `href` without `as` renders an `a`.
- `SidebarMenuButtonElementProps<TAs>`: `RenderableProps<TAs, SidebarMenuButtonOwnProps, SidebarMenuButtonState, HTMLElement>`
- `SidebarMenuButtonProps<TAs>`: `(SidebarMenuButtonElementProps<TAs> & (TAs extends "button" ? { readonly href?: never } : unknown)) | SidebarMenuButtonLinkProps` — `button` by default, `a` with `href`, any element or router link through `as`/`render`.
- `SidebarMenuTriggerProps`: `SidebarMenuTriggerOwnProps & Omit<ComponentPropsWithRef<"summary">, keyof SidebarMenuTriggerOwnProps>` — `summary` of a collapsible item; it is not a destination, so it never gets `aria-current`.
- `SidebarMenuSubButtonLinkProps`: `SidebarMenuSubButtonOwnProps & { readonly href: string; readonly type?: never; } & Omit<ComponentPropsWithRef<"a">, keyof SidebarMenuSubButtonOwnProps | "href" | "as" | "render">`
- `SidebarMenuSubButtonElementProps<TAs>`: `RenderableProps<TAs, SidebarMenuSubButtonOwnProps, SidebarMenuButtonState, HTMLElement>`
- `SidebarMenuSubButtonProps<TAs>`: `(SidebarMenuSubButtonElementProps<TAs> & (TAs extends "button" ? { readonly href?: never } : unknown)) | SidebarMenuSubButtonLinkProps`

## Sub-entries

### `@gunkin/uiify/components/sidebar/client`

- Runtime: `SidebarTrigger`, `Sidebar`, `SidebarClose`, `SidebarContent`, `SidebarFooter`, `SidebarGroup`, `SidebarGroupAction`, `SidebarGroupContent`, `SidebarGroupLabel`, `SidebarGroupTrigger`, `SidebarHeader`, `SidebarInset`, `SidebarMenu`, `SidebarMenuAction`, `SidebarMenuBadge`, `SidebarMenuButton`, `SidebarMenuItem`, `SidebarMenuSub`, `SidebarMenuSubButton`, `SidebarMenuSubItem`, `SidebarMenuTrigger`, `SidebarProvider`, `SidebarRail`, `SidebarSeparator`
- Types: `SidebarCloseOwnProps`, `SidebarCloseProps`, `SidebarCollapsible`, `SidebarCollapsibleOwnProps`, `SidebarContentProps`, `SidebarFixedOwnProps`, `SidebarFooterProps`, `SidebarGroupActionProps`, `SidebarGroupCollapsibleOwnProps`, `SidebarGroupContentProps`, `SidebarGroupLabelProps`, `SidebarGroupProps`, `SidebarGroupStaticOwnProps`, `SidebarGroupTriggerProps`, `SidebarHeaderProps`, `SidebarInsetProps`, `SidebarLabels`, `SidebarMenuActionOwnProps`, `SidebarMenuActionProps`, `SidebarMenuBadgeProps`, `SidebarMenuButtonElementProps`, `SidebarMenuButtonLinkProps`, `SidebarMenuButtonOwnProps`, `SidebarMenuButtonProps`, `SidebarMenuButtonSize`, `SidebarMenuButtonState`, `SidebarMenuButtonVariant`, `SidebarMenuItemCollapsibleOwnProps`, `SidebarMenuItemProps`, `SidebarMenuItemSlotProps`, `SidebarMenuItemStaticOwnProps`, `SidebarMenuProps`, `SidebarMenuSubButtonElementProps`, `SidebarMenuSubButtonLinkProps`, `SidebarMenuSubButtonOwnProps`, `SidebarMenuSubButtonProps`, `SidebarMenuSubButtonSize`, `SidebarMenuSubItemProps`, `SidebarMenuSubProps`, `SidebarMenuTriggerOwnProps`, `SidebarMenuTriggerProps`, `SidebarOwnProps`, `SidebarPartOwnProps`, `SidebarPartProps`, `SidebarProps`, `SidebarProviderProps`, `SidebarRailOwnProps`, `SidebarRailProps`, `SidebarSeparatorProps`, `SidebarSide`, `SidebarSlotProps`, `SidebarTriggerClientOwnProps`, `SidebarTriggerClientProps`, `SidebarTriggerProps`, `SidebarTriggerOwnProps`, `SidebarTriggerSlotProps`, `SidebarVariant`
