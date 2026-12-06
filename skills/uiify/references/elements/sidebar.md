# sidebar

Binding: sidebar

An application side panel — navigation, selection or controls — with optional collapse.

## Use when

A persistent side panel beside the main content: app navigation, an editor's list of items, or a panel of controls (as="aside").

## Avoid when

Do not use it for a few links that fit the header, or as a temporary overlay (use Drawer or Dialog).

## Structure

SidebarProvider > Sidebar (nav, give aria-label) + SidebarInset (main). Inside Sidebar: SidebarHeader, SidebarContent (the only scroller), SidebarFooter. Groups: SidebarGroup > SidebarGroupLabel (as="h2") + SidebarMenu (aria-labelledby) > SidebarMenuItem > SidebarMenuButton (href renders a link; active sets aria-current). Collapsible group: SidebarGroup collapsible > SidebarGroupTrigger first. Collapsible item: SidebarMenuItem collapsible > SidebarMenuTrigger + SidebarMenuSub. Actions are siblings of the row; badges go inside it. Compose Input, Skeleton and Tooltip; there is no SidebarInput, skeleton part or tooltip prop. SidebarTrigger and SidebarClose render no icon: pass one as children; give rows an icon when collapsible="icon". Wrap row text, SidebarMenuSubButton text included, in a span.

## Responsive

collapsible="offcanvas" or "icon" needs a SidebarTrigger target={id} (outside the panel, e.g. in the inset header) with the same side. Below 48rem the panel becomes a sheet opened by the trigger; add SidebarClose in the header. Below 48rem a collapsible="none" panel, or a panel without a trigger, stacks at full width above (start) or below (end) the inset.

## States

The trigger is a native switch: collapse works without JavaScript. Pass defaultOpen from a server-read cookie. The /client entry adds Ctrl/Cmd+B, open/onOpenChange, cookie writing and closes the sheet on navigation.

## Verify

With scripting off: collapse, rail and the narrow sheet work, off-canvas rows are not focusable, rail rows keep names. Two panels need two landmark names; one current row per panel.

## Common mistake

Putting the SidebarTrigger inside an offcanvas panel: once collapsed it cannot be reached.

Related laws: references/laws/accessibility.md, references/laws/readability.md

## Sources

- [www.w3.org](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/navigation.html) (verified 2026-12-05)
- [www.w3.org](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) (verified 2026-12-05)
- [html.spec.whatwg.org](https://html.spec.whatwg.org/multipage/popover.html) (verified 2026-12-05)
- [html.spec.whatwg.org](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element) (verified 2026-12-05)
