import type { ElementType, FormHTMLAttributes, ReactElement } from "react";
import { cn, useRenderElement } from "@gunkin/uiify/core/render";
import type { FormOwnProps, FormProps, FormState } from "./types.js";

export function Form<TAs extends ElementType = "form">(props: FormProps<TAs>): ReactElement | null {
  const {
    as,
    render,
    validationBehavior = "native",
    noValidate,
    toolautosubmit,
    ...consumerProps
  } = props as FormOwnProps &
    FormHTMLAttributes<HTMLFormElement> & {
      as?: ElementType;
      render?: (props: Record<string, unknown>, state: FormState) => ReactElement | null;
    };

  return useRenderElement({
    as,
    defaultTag: "form",
    props: {
      ...consumerProps,
      // `toolname` and `tooldescription` are strings and reach the DOM as they are. React drops a
      // boolean on an attribute it does not know, so the presence attribute is written by hand.
      ...(toolautosubmit ? { toolautosubmit: "" } : {}),
      noValidate: validationBehavior === "aria" ? true : noValidate,
      "data-validation-behavior": validationBehavior,
      className: cn("uiify-form", consumerProps.className),
    },
    render,
    state: { validationBehavior },
  });
}
