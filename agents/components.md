<!-- Generated from the package source. Do not edit by hand. -->
# @gunkin/uiify — component index

Rules and anti-patterns: [index.md](./index.md). Each entry links to a generated reference with
its exports, props and shapes; exact types are in the `.d.ts` file listed in the Types column.

## Tiers

| Tier | Meaning | Client JavaScript | Without JavaScript |
| --- | --- | --- | --- |
| 0 | RSC — zero client JavaScript | 0 kB | full |
| 1 | RSC shell + thin client island | <= 1 kB | degraded-documented |
| 2 | Client component — pre-hydration SSR | n/a | pre-hydration-only |

## State sources

| Source | Meaning |
| --- | --- |
| S1 | Native element state — browser owns it and updates the accessibility tree itself |
| S2 | Hidden input + :has() propagation — CSS-readable, ARIA needs a client island |
| none | Stateless markup |

## Components

| Component | Import | Tier | State | Native element | Types | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| [layout](./reference/components/layout.md) | `@gunkin/uiify/components/layout` | 0 | none | `div/section` | `dist/components/layout.d.ts` | Stateless public Box, Section, Stack, Grid and GridItem. Static layout stylesheet owns geometry; no client entry. Status: pending. |
| [typography](./reference/components/typography.md) | `@gunkin/uiify/components/typography` | 0 | none | `p/h1-h6/code` | `dist/components/typography.d.ts` | Stateless Text and Heading, and Code (inline `code`); semantic tag independent of token-based optional appearance. Status: pending. |
| [accordion](./reference/components/accordion.md) | `@gunkin/uiify/components/accordion` | 0 | S1 | `details[name]` | `dist/components/accordion.d.ts` | Compound native details/summary disclosure; the same name on every AccordionItem makes it single-open. Built on @gunkin/uiify/elements/native-details. |
| [alert-dialog](./reference/components/alert-dialog.md) | `@gunkin/uiify/components/alert-dialog` | 0 | S1 | `dialog[role=alertdialog] + command=show-modal` | `dist/components/alert-dialog.d.ts` | Native modal alertdialog via show-modal; Cancel/Action are request-close invokers. Baseline Chrome 139 / Firefox 147 / Safari 26.2; below it UIEnhance's invoker fallback runs the command after hydration. |
| [breadcrumb](./reference/components/breadcrumb.md) | `@gunkin/uiify/components/breadcrumb` | 0 | none | `nav>ol` | `dist/components/breadcrumb.d.ts` | Ellipsis expand/collapse is a native details/summary disclosure, built on @gunkin/uiify/elements/native-details. |
| [button](./reference/components/button.md) | `@gunkin/uiify/components/button` | 0 | none | `button` | `dist/components/button.d.ts` |  |
| [candle-chart](./reference/components/candle-chart.md) | `@gunkin/uiify/components/candle-chart` | 0 | none | `figure>ol>li` | `dist/components/candle-chart.d.ts` | Static OHLC geometry is computed during render and expressed as percentage CSS custom properties; the decorative candle glyphs have an accessible table fallback. |
| [line-chart](./reference/components/line-chart.md) | `@gunkin/uiify/components/line-chart` | 0 | none | `figure>ol>li` | `dist/components/line-chart.d.ts` | Static line segments are computed during render and expressed as percentage CSS custom properties; the decorative CSS line has an accessible table fallback. |
| [carousel](./reference/components/carousel.md) | `@gunkin/uiify/components/carousel` | 2 | none | `section > div[scroll-snap]` | `dist/components/carousel.d.ts` | The documented interactive carousel uses /client and requires hydration for synchronized controls. The base entry remains a native no-JS scroller with CSS Scroll Snap and fragment navigation; /fade adds client-driven CSS transitions. |
| [checkbox](./reference/components/checkbox.md) | `@gunkin/uiify/components/checkbox` | 0 | S1 | `input[type=checkbox] + fieldset` | `dist/components/checkbox.d.ts` | Native checkbox + label and a native fieldset CheckboxGroup. Controlled group values, select-all and the DOM mixed state live in the /client entries (CheckboxClient, CheckboxGroupClient). |
| [collapsible](./reference/components/collapsible.md) | `@gunkin/uiify/components/collapsible` | 0 | S1 | `details` | `dist/components/collapsible.d.ts` | Native details/summary disclosure. Built on @gunkin/uiify/elements/native-details. |
| [dialog](./reference/components/dialog.md) | `@gunkin/uiify/components/dialog` | 0 | S1 | `dialog + command=show-modal` | `dist/components/dialog.d.ts` | True modal via show-modal/request-close; the browser owns inertness, Escape and focus return. Controlled/initially open state lives in @gunkin/uiify/components/dialog/client. Trigger/Close built on @gunkin/uiify/elements/native-dialog. Backdrop tap and swipe-down are optional UIEnhance improvements; without them the modal still closes by icon, Escape and (Chrome/Firefox) backdrop tap. |
| [drawer](./reference/components/drawer.md) | `@gunkin/uiify/components/drawer` | 0 | S1 | `dialog + command=show-modal` | `dist/components/drawer.d.ts` | Tier 0 Drawer (native dialog shell, show-modal/request-close) in the root entry; the client Drawer (controlled state, snap-point drag, shadcn/Vaul names) is @gunkin/uiify/components/drawer/client. |
| [field](./reference/components/field.md) | `@gunkin/uiify/components/field` | 0 | none | `div[role=group]` | `dist/components/field.d.ts` | Field (role=group, data-orientation; responsive via FieldGroup container query) with FieldLabel/Description/Error/Content/Title/Group/Set/Legend/Separator; errors are server-rendered (no CSS reveal). |
| [form](./reference/components/form.md) | `@gunkin/uiify/components/form` | 0 | none | `form` | `dist/components/form.d.ts` |  |
| [input](./reference/components/input.md) | `@gunkin/uiify/components/input` | 0 | S1 | `input` | `dist/components/input.d.ts` |  |
| [pagination](./reference/components/pagination.md) | `@gunkin/uiify/components/pagination` | 0 | none | `nav>ol>a` | `dist/components/pagination.d.ts` |  |
| [popover](./reference/components/popover.md) | `@gunkin/uiify/components/popover` | 0 | S1 | `[popover]+popovertarget` | `dist/components/popover.d.ts` | Native parts anchor to their invoker (implicit anchor) and carry no aria-expanded; Chromium exposes expanded through the accessibility tree, other engines are unmeasured. Exports PopoverTrigger/PopoverContent/PopoverClose only: the legacy id-injecting compound and its UIEnhance dependency are removed, and no Popover root exists because the parts share no state (they link by id/target). |
| [radio-group](./reference/components/radio-group.md) | `@gunkin/uiify/components/radio-group` | 0 | S1 | `input[type=radio]` | `dist/components/radio-group.d.ts` | Compound RadioGroup (div role=radiogroup) + RadioGroupItem (bare native radio); browser owns selection by shared name. |
| [rating](./reference/components/rating.md) | `@gunkin/uiify/components/rating` | 0 | S1 | `input[type=radio]` | `dist/components/rating.d.ts` | Native radio group; hover preview and persisted selection are pure CSS (:checked/:hover sibling rules), no JS. Controlled value/onValueChange lives in the separate rating/client entry. Built on @gunkin/uiify/elements/native-choice. |
| [segmented-control](./reference/components/segmented-control.md) | `@gunkin/uiify/components/segmented-control` | 0 | S1 | `input[type=radio]` | `dist/components/segmented-control.d.ts` | Built on @gunkin/uiify/elements/native-choice. |
| [native-select](./reference/components/native-select.md) | `@gunkin/uiify/components/native-select` | 0 | S1 | `select` | `dist/components/native-select.d.ts` | Native text-only select; appearance:base-select is a Chrome+Safari cosmetic enhancement and Firefox keeps the OS picker. |
| [skeleton](./reference/components/skeleton.md) | `@gunkin/uiify/components/skeleton` | 0 | none | `div` | `dist/components/skeleton.d.ts` |  |
| [slider](./reference/components/slider.md) | `@gunkin/uiify/components/slider` | 0 | S1 | `input[type=range]` | `dist/components/slider.d.ts` |  |
| [spinner](./reference/components/spinner.md) | `@gunkin/uiify/components/spinner` | 0 | none | `div` | `dist/components/spinner.d.ts` |  |
| [switch](./reference/components/switch.md) | `@gunkin/uiify/components/switch` | 0 | S1 | `input[type=checkbox]` | `dist/components/switch.d.ts` |  |
| [table](./reference/components/table.md) | `@gunkin/uiify/components/table` | 0 | none | `table` | `dist/components/table.d.ts` | Native semantic Table parts; selection, sorting and expansion use the explicit /client entry. |
| [textarea](./reference/components/textarea.md) | `@gunkin/uiify/components/textarea` | 0 | S1 | `textarea` | `dist/components/textarea.d.ts` | field-sizing:content replaces the auto-grow JS. Baseline since Firefox 152. |
| [toggle](./reference/components/toggle.md) | `@gunkin/uiify/components/toggle` | 0 | S1 | `input[type=checkbox]` | `dist/components/toggle.d.ts` | Native checkbox + label toggle; browser owns pressed state. |
| [toggle-group](./reference/components/toggle-group.md) | `@gunkin/uiify/components/toggle-group` | 0 | S1 | `input[type=radio\|checkbox]` | `dist/components/toggle-group.d.ts` | Built on @gunkin/uiify/elements/native-choice. |
| [tooltip](./reference/components/tooltip.md) | `@gunkin/uiify/components/tooltip` | 1 | S1 | `[popover]` | `dist/components/tooltip.d.ts` |  |
| [hover-card](./reference/components/hover-card.md) | `@gunkin/uiify/components/hover-card` | 1 | S1 | `[popover]` | `dist/components/hover-card.d.ts` |  |
| [toast](./reference/components/toast.md) | `@gunkin/uiify/components/toast` | 1 | S1 | `[popover] + aria-live` | `dist/components/toast.d.ts` |  |
| [number-field](./reference/components/number-field.md) | `@gunkin/uiify/components/number-field` | 1 | S1 | `input[type=text][role=spinbutton]` | `dist/components/number-field.d.ts` |  |
| [toolbar](./reference/components/toolbar.md) | `@gunkin/uiify/components/toolbar` | 1 | none | `div[role=toolbar]` | `dist/components/toolbar.d.ts` |  |
| [file-upload](./reference/components/file-upload.md) | `@gunkin/uiify/components/file-upload` | 1 | S1 | `input[type=file]` | `dist/components/file-upload.d.ts` |  |
| [header](./reference/components/header.md) | `@gunkin/uiify/components/header` | 0 | S1 | `header` | `dist/components/header.d.ts` | Semantic header root; compose native navigation with Dialog. Full functionality without JavaScript; optional header/client adds scroll hide/reveal. |
| [skip-link](./reference/components/skip-link.md) | `@gunkin/uiify/components/skip-link` | 0 | none | `a[href=#id] + div + target[tabindex=-1]` | `dist/components/skip-link.d.ts` | Native fragment links hidden by behavior.css until :focus-visible; the target's tabindex=-1 receives focus without JavaScript. No scroll-margin: one offset owner per scroller. Status: pending. |
| [tabs](./reference/components/tabs.md) | `@gunkin/uiify/components/tabs` | 0 | S1 | `input[type=radio]` | `dist/components/tabs.d.ts` | Compound native radio tabs: TabsList, TabsTrigger and TabsContent; CSS pairs the n-th checked trigger with the n-th content (up to 12). |
| [dropdown-menu](./reference/components/dropdown-menu.md) | `@gunkin/uiify/components/dropdown-menu` | 2 | S2 | `[popover]+commandfor` | `dist/components/dropdown-menu.d.ts` |  |
| [combobox](./reference/components/combobox.md) | `@gunkin/uiify/components/combobox` | 2 | S2 | `input+listbox` | `dist/components/combobox.d.ts` |  |
| [context-menu](./reference/components/context-menu.md) | `@gunkin/uiify/components/context-menu` | 2 | S2 | `[popover]` | `dist/components/context-menu.d.ts` |  |
| [tags-input](./reference/components/tags-input.md) | `@gunkin/uiify/components/tags-input` | 2 | none | `input` | `dist/components/tags-input.d.ts` |  |
| [input-otp](./reference/components/input-otp.md) | `@gunkin/uiify/components/input-otp` | 2 | none | `input` | `dist/components/input-otp.d.ts` |  |
| [color-picker](./reference/components/color-picker.md) | `@gunkin/uiify/components/color-picker` | 1 | S1 | `input[type=text] + input[type=color]` | `dist/components/color-picker.d.ts` |  |
| [virtual-scroll](./reference/components/virtual-scroll.md) | `@gunkin/uiify/components/virtual-scroll` | 2 | none | `div[overflow]` | `dist/components/virtual-scroll.d.ts` |  |
| [table-of-contents](./reference/components/table-of-contents.md) | `@gunkin/uiify/components/table-of-contents` | 2 | S1 | `nav + button[popovertarget] + [popover] + a[href]` | `dist/components/table-of-contents.d.ts` | Base entry is a server-pure native navigation shell; /client adds enhancements. Native links and popover invocation/dismissal work without JavaScript. |
| [navigation-menu](./reference/components/navigation-menu.md) | `@gunkin/uiify/components/navigation-menu` | 1 | S1 | `nav + button[popovertarget] + [popover] + a[href]` | `dist/components/navigation-menu.d.ts` | Root entry is a server-pure native shell (open, Escape, outside press, one open, Tab order work without JavaScript); /client adds focus-out and SPA-navigation close, aria-expanded sync and opt-in openOnHover. |
| [scroller](./reference/components/scroller.md) | `@gunkin/uiify/components/scroller` | 0 | none | `div > div[overflow-inline:auto]` | `dist/components/scroller.d.ts` | Root entry is server-pure: native inline scrolling, scroll-driven edge shades, bleed and snap are CSS; a name makes the viewport a focusable region. /client adds optional named previous/next buttons (hidden until hydration, tabindex -1), focus clearance and keep-current-in-view. |
| [sidebar](./reference/components/sidebar.md) | `@gunkin/uiify/components/sidebar` | 0 | S1 | `nav + input[type=checkbox][role=switch] + [popover] + details` | `dist/components/sidebar.d.ts` |  |
| [aspect-ratio](./reference/components/aspect-ratio.md) | `@gunkin/uiify/components/aspect-ratio` | 0 | none | `div` | `dist/components/aspect-ratio.d.ts` | Static layout component; native CSS aspect-ratio isolates child intrinsic sizing. |
| [badge](./reference/components/badge.md) | `@gunkin/uiify/components/badge` | 0 | none | `span` | `dist/components/badge.d.ts` |  |
| [kbd](./reference/components/kbd.md) | `@gunkin/uiify/components/kbd` | 0 | none | `kbd > kbd` | `dist/components/kbd.d.ts` |  |
| [resizable](./reference/components/resizable.md) | `@gunkin/uiify/components/resizable` | 2 | none | `div[flex] > div[panel] + div[handle: role=separator after hydration]` | `dist/components/resizable.d.ts` | Status: pending. |
| [chip](./reference/components/chip.md) | `@gunkin/uiify/components/chip` | 0 | S1 | `ul > li > span + button \| a[href] \| label > input[type=checkbox]` | `dist/components/chip.d.ts` | Server-pure ChipGroup, Chip, ChipRemove and ChipCheckbox: removal by link or form submit and toggling a checkbox chip work without JavaScript. ChipGroupClient in the /client entry restores focus after a client-side removal. Status: pending. |
| [separator](./reference/components/separator.md) | `@gunkin/uiify/components/separator` | 0 | none | `hr` | `dist/components/separator.d.ts` | Native hr; FieldSeparator (components/field) adds a labelled divider with two decorative hr lines around a text span. |
| [card](./reference/components/card.md) | `@gunkin/uiify/components/card` | 0 | none | `div` | `dist/components/card.d.ts` | Static markup: CardHeader, CardTitle, CardDescription, CardAction, CardContent and CardFooter are polymorphic div parts; size="sm" is data-size, and the CardAction column is plain CSS grid. |
| [progress](./reference/components/progress.md) | `@gunkin/uiify/components/progress` | 0 | S1 | `progress` | `dist/components/progress.d.ts` |  |
| [avatar](./reference/components/avatar.md) | `@gunkin/uiify/components/avatar` | 0 | none | `span` | `dist/components/avatar.d.ts` |  |
| [alert](./reference/components/alert.md) | `@gunkin/uiify/components/alert` | 0 | none | `div` | `dist/components/alert.d.ts` |  |
| [input-group](./reference/components/input-group.md) | `@gunkin/uiify/components/input-group` | 0 | none | `div + native controls` | `dist/components/input-group.d.ts` | Static form component; keeps independently labeled native input and action. |
| [empty](./reference/components/empty.md) | `@gunkin/uiify/components/empty` | 0 | none | `section` | `dist/components/empty.d.ts` |  |
| [item](./reference/components/item.md) | `@gunkin/uiify/components/item` | 0 | none | `li` | `dist/components/item.d.ts` |  |
| [date-picker](./reference/components/date-picker.md) | `@gunkin/uiify/components/date-picker` | 0 | native | `input[type=date]` | `dist/components/date-picker.d.ts` | Native date picker; stylesheet styles the outer input only. |
| [form-error-summary](./reference/components/form-error-summary.md) | `@gunkin/uiify/components/form-error-summary` | 0 | none | `section + heading + ul + links` | `dist/components/form-error-summary.d.ts` | Static server-rendered error links; no alert or focus script. |
| [description-list](./reference/components/description-list.md) | `@gunkin/uiify/components/description-list` | 0 | none | `dl + dt + dd` | `dist/components/description-list.d.ts` |  |
| [tree](./reference/components/tree.md) | `@gunkin/uiify/components/tree` | 2 | S1 | `ul > li > details/summary (SSR) → ul[role=tree] > li[role=treeitem] (client)` | `dist/components/tree.d.ts` | Before hydration nested lists with native details branches expand and links work without JavaScript; selection, arrows and reordering need hydration. |

## Elements

| Element | Import | Native mechanism | Parts | Used by | Types |
| --- | --- | --- | --- | --- | --- |
| [native-invoker](./reference/elements/native-invoker.md) | `@gunkin/uiify/elements/native-invoker` | command/commandfor attributes | `NativeInvoker` | dialog | `dist/elements/native-invoker.d.ts` |
| [native-dialog](./reference/elements/native-dialog.md) | `@gunkin/uiify/elements/native-dialog` | dialog + command=show-modal | `NativeDialog.Trigger`, `NativeDialog.Content`, `NativeDialog.Close` | dialog, alert-dialog, drawer | `dist/elements/native-dialog.d.ts` |
| [native-popover](./reference/elements/native-popover.md) | `@gunkin/uiify/elements/native-popover` | [popover] + popovertarget | `NativePopover.Trigger`, `NativePopover.Surface`, `NativePopover.Close` | popover | `dist/elements/native-popover.d.ts` |
| [native-details](./reference/elements/native-details.md) | `@gunkin/uiify/elements/native-details` | details/summary | `NativeDetails.Root`, `NativeDetails.Summary`, `NativeDetails.Content` | accordion, collapsible, breadcrumb | `dist/elements/native-details.d.ts` |
| [native-choice](./reference/elements/native-choice.md) | `@gunkin/uiify/elements/native-choice` | input[type=radio\|checkbox] + label | `NativeChoice.Group`, `NativeChoice.Item` | toggle-group, segmented-control, rating | `dist/elements/native-choice.d.ts` |
