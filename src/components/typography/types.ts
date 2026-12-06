import type { ElementType, ReactNode } from "react";
import type { RenderableProps } from "@gunkin/uiify/core/render";
import type {
  Responsive,
  ResponsiveBasis,
  TextSize,
  TextWeight,
  TextTone,
  TextLeading,
  TextAlign,
  TextMeasure,
  TextWrap,
  HeadingLevel,
} from "../../core/layout/index.js";
export type {
  TextSize,
  TextWeight,
  TextTone,
  TextLeading,
  TextAlign,
  TextMeasure,
  TextWrap,
  HeadingLevel,
} from "../../core/layout/index.js";
export interface TextOwnProps {
  readonly children?: ReactNode;
  readonly size?: TextSize | Responsive<TextSize>;
  readonly weight?: TextWeight | Responsive<TextWeight>;
  readonly tone?: TextTone | Responsive<TextTone>;
  readonly leading?: TextLeading | Responsive<TextLeading>;
  readonly align?: TextAlign | Responsive<TextAlign>;
  readonly measure?: TextMeasure | Responsive<TextMeasure>;
  readonly wrap?: TextWrap | Responsive<TextWrap>;
  readonly responsive?: ResponsiveBasis;
}
export interface HeadingOwnProps extends TextOwnProps {
  readonly level?: HeadingLevel;
}
export type TextProps<TAs extends ElementType = "p"> = RenderableProps<
  TAs,
  TextOwnProps,
  Record<string, never>,
  HTMLElement
>;
export type HeadingProps<TAs extends ElementType = "h2"> = RenderableProps<
  TAs,
  HeadingOwnProps,
  Record<string, never>,
  HTMLElement
>;
export interface CodeOwnProps {
  /** The path, file name or identifier shown as code. */
  readonly children?: ReactNode;
  /**
   * Text direction of the code. Code reads left to right, so it keeps that order inside
   * right-to-left text; pass `"auto"` or `"rtl"` to change it, or `undefined` to omit it.
   * @default "ltr"
   */
  readonly dir?: string | undefined;
  /**
   * Whether page translation may change the code; `"no"` keeps paths and names as written.
   * @default "no"
   */
  readonly translate?: "yes" | "no" | undefined;
}
export type CodeProps<TAs extends ElementType = "code"> = RenderableProps<
  TAs,
  CodeOwnProps,
  Record<string, never>,
  HTMLElement
>;
