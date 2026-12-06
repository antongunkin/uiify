import type { ElementType, ReactElement } from "react";
import { cn, useRenderElement } from "@gunkin/uiify/core/render";
import { layoutAttributes } from "../../core/layout/index.js";
import type { CodeProps, TextProps, HeadingProps } from "./types.js";

export function Text<TAs extends ElementType = "p">(props: TextProps<TAs>): ReactElement | null {
  const {
    as,
    render,
    size,
    weight,
    tone,
    leading,
    align,
    measure,
    wrap,
    responsive,
    ...consumerProps
  } = props as TextProps<"p">;
  return useRenderElement({
    as,
    defaultTag: "p",
    render,
    state: {},
    props: {
      ...layoutAttributes("Text", {
        size,
        weight,
        tone,
        leading,
        align,
        measure,
        wrap,
        responsive,
      }),
      ...consumerProps,
    },
  });
}
Text.displayName = "Text";

export function Heading<TAs extends ElementType = "h2">(
  props: HeadingProps<TAs>,
): ReactElement | null {
  const {
    as,
    render,
    size,
    weight,
    tone,
    leading,
    align,
    measure,
    wrap,
    responsive,
    level = 2,
    ...consumerProps
  } = props as HeadingProps<"h2">;
  return useRenderElement({
    as,
    defaultTag: `h${level}`,
    render,
    state: {},
    props: {
      ...layoutAttributes("Heading", {
        size,
        weight,
        tone,
        leading,
        align,
        measure,
        wrap,
        responsive,
      }),
      ...consumerProps,
    },
  });
}
Heading.displayName = "Heading";

// Code: informed by studying Radix Themes Code, Chakra UI Code, Mantine Code, Primer Markdown CSS,
// shadcn/ui typography, Tailwind Typography, HeroUI Code, Ant Design Typography, IBM Carbon
// CodeSnippet and Bootstrap Reboot; all code independently written.
export function Code<TAs extends ElementType = "code">(props: CodeProps<TAs>): ReactElement | null {
  const { as, render, ...consumerProps } = props as CodeProps<"code">;
  return useRenderElement({
    as,
    defaultTag: "code",
    render,
    state: {},
    props: {
      // Code reads left to right and is not prose: keep its order in RTL text and keep page
      // translators away from it. Consumer `dir`/`translate` replace or remove these defaults.
      dir: "ltr",
      translate: "no",
      ...consumerProps,
      className: cn("uiify-code", (consumerProps as { className?: string }).className),
    },
  });
}
Code.displayName = "Code";
