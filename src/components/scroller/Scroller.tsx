// API research: Radix UI ScrollArea, Base UI ScrollArea, MUI Tabs (scrollable); independently authored from UIify design notes.
import type { ReactElement } from "react";
import { ScrollerMarkup } from "./ScrollerMarkup.js";
import type { ScrollerProps } from "./types.js";

/**
 * A native horizontal scroll row (Tier 0): scrolling, edge shades, bleed and snap are HTML and
 * CSS, so the row works before hydration. `ScrollerClient` adds optional controls and keeps the
 * `aria-current` item in view.
 */
export function Scroller(props: ScrollerProps): ReactElement {
  return <ScrollerMarkup {...props} />;
}
Scroller.displayName = "Scroller";
