import type { ElementType } from "react";
import type { RenderableProps } from "@gunkin/uiify/core/render";

export type ValidationBehavior = "native" | "aria";

export interface FormState {
  readonly validationBehavior?: ValidationBehavior;
}

/**
 * WebMCP's declarative form attributes, in their HTML spelling (as `command`/`commandfor` are).
 * The browser turns the form into a tool for AI agents and reads the parameters from its fields:
 * names, types, options, `required`, and each field's `<label>` as the description.
 */
export interface FormToolProps {
  /** Makes the form a WebMCP tool with this name, for example `create_invoice`. */
  readonly toolname: string;
  /** What the tool does, for the agent that chooses it. The browser drops a tool without one. */
  readonly tooldescription: string;
  /** Submits the form when an agent calls the tool; without it the person presses the submit button. */
  readonly toolautosubmit?: boolean;
}

/** A form is a tool with a name and a description, or it has none of the tool attributes. */
export type FormOwnProps = FormState &
  (FormToolProps | { readonly [Key in keyof FormToolProps]?: undefined });

export type FormProps<TAs extends ElementType = "form"> = RenderableProps<
  TAs,
  FormOwnProps,
  FormState,
  HTMLFormElement
>;
