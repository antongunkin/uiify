import type { ComponentPropsWithRef, ReactNode, RefObject } from "react";

/** A CSS length the library can resolve itself: percent of the group, `px` or `rem`. */
export type ResizableLength = `${number}%` | `${number}px` | `${number}rem`;
/** Panel id → size. Panels without an entry (the fill panel) are absent. */
export type ResizableLayout = Readonly<Record<string, ResizableLength>>;
export type ResizableOrientation = "horizontal" | "vertical";
export type ResizableLayoutChangeReason = "pointer" | "keyboard" | "reset" | "escape";

export interface ResizableLayoutChangeDetails {
  readonly reason: ResizableLayoutChangeReason;
  readonly event: Event | null;
}

export interface ResizableLabels {
  /** Fallback name of a handle the consumer did not name. */
  readonly handle: string;
  /** `aria-valuetext` for panels sized in px or rem; `{value}` is a formatted number. */
  readonly valuePixels: string;
  /** `aria-valuetext` for panels sized in percent. */
  readonly valuePercent: string;
}

export interface ResizablePanelGroupOwnProps {
  readonly children?: ReactNode;
  readonly orientation?: ResizableOrientation;
  /** Read once at mount. */
  readonly defaultLayout?: ResizableLayout;
  /** Controlled layout: the group renders exactly this and reports changes to `onLayoutChange`. */
  readonly layout?: ResizableLayout;
  /** Fires once per committed change (pointer release, key step, reset, Escape restore). */
  readonly onLayoutChange?: (
    layout: ResizableLayout,
    details: ResizableLayoutChangeDetails,
  ) => void;
  /** Distance of one arrow key press. Defaults to `"1rem"`; Shift multiplies it by four. */
  readonly keyboardStep?: ResizableLength;
  readonly labels?: Partial<ResizableLabels>;
  /** BCP 47 locale used to format `aria-valuetext`. Defaults to `"en-US"`. */
  readonly locale?: string;
}

export interface ResizablePanelOwnProps {
  readonly children?: ReactNode;
  /** Layout key and DOM id. */
  readonly id: string;
  /** Omitted: the panel is a fill panel that absorbs the free space. */
  readonly defaultSize?: ResizableLength;
  readonly minSize?: ResizableLength;
  readonly maxSize?: ResizableLength;
}

export interface ResizableHandleOwnProps {
  readonly children?: ReactNode;
  /** Renders a small decorative grip inside the handle. */
  readonly withHandle?: boolean;
  readonly disabled?: boolean;
}

export type ResizablePanelGroupProps = ResizablePanelGroupOwnProps &
  Omit<ComponentPropsWithRef<"div">, keyof ResizablePanelGroupOwnProps>;
export type ResizablePanelProps = ResizablePanelOwnProps &
  Omit<ComponentPropsWithRef<"div">, keyof ResizablePanelOwnProps>;
export type ResizableHandleProps = ResizableHandleOwnProps &
  Omit<ComponentPropsWithRef<"div">, keyof ResizableHandleOwnProps>;

export interface ResizablePanelEntry {
  readonly id: string;
  readonly getDefaultSize: () => ResizableLength | undefined;
}

/** Internal: shared by the three parts, not exported from the barrel. */
export interface ResizableGroupContextValue {
  readonly orientation: ResizableOrientation;
  /** `defaultLayout` captured at mount. */
  readonly mountLayout: ResizableLayout | undefined;
  /** The controlled `layout`, or `undefined` when uncontrolled. */
  readonly layout: ResizableLayout | undefined;
  readonly labels: ResizableLabels;
  readonly locale: string;
  readonly keyboardStep: ResizableLength;
  readonly groupRef: RefObject<HTMLDivElement | null>;
  readonly emitLayoutChange: (
    layout: ResizableLayout,
    details: ResizableLayoutChangeDetails,
  ) => void;
  readonly registerHandle: (refresh: () => void) => () => void;
  readonly registerPanel: (entry: ResizablePanelEntry) => () => void;
  readonly getPanelDefaultSize: (id: string) => ResizableLength | undefined;
}
