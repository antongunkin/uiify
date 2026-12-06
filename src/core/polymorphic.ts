import type { ComponentPropsWithRef, ElementType, JSX, ReactElement, Ref } from "react";

export type ElementFor<TAs extends ElementType> = ComponentPropsWithRef<TAs>["ref"] extends
  | Ref<infer TElement>
  | undefined
  ? TElement
  : HTMLElement;

export type PolymorphicProps<TAs extends ElementType, OwnProps extends object> = OwnProps &
  Omit<ComponentPropsWithRef<TAs>, keyof OwnProps | "as" | "render"> & {
    as?: TAs;
    render?: never;
  };

export interface RenderCallbackProps<TState, TElement extends Element> {
  /**
   * Draws the part's element yourself: spread `props` (handlers, ARIA, ids, ref) onto the DOM element. `props.className`
   * carries the part's look: a trigger that looks like a Button (Tooltip, HoverCard, DropdownMenu, FileUpload) hands
   * over the Button's `uiify-button`, so a plain `<button {...props} />` still looks like one. An element with a look of
   * its own drops it: `render={({ className: _button, ...props }) => <SidebarMenuButton {...props} />}`.
   */
  render: (
    props: Record<string, unknown> & { ref?: Ref<TElement> },
    state: TState,
  ) => ReactElement | null;
  as?: never;
  className?: string | undefined;
}

export type RenderableProps<
  TAs extends ElementType,
  OwnProps extends object,
  TState,
  TElement extends Element,
> = PolymorphicProps<TAs, OwnProps> | (OwnProps & RenderCallbackProps<TState, TElement>);

/**
 * Invoker commands (`command`/`commandfor`, `popovertarget`) only fire from a
 * real <button>. Intrinsic tags other than "button" collapse to `never`; custom
 * components pass through and are trusted — by documented contract, verified in
 * fixture tests — to forward their props and ref to a native <button>.
 */
export type NativeButtonAs<TAs extends ElementType> = TAs extends keyof JSX.IntrinsicElements
  ? Extract<TAs, "button">
  : TAs;

/**
 * Props of a part that renders a native invoker button. The library writes `type="button"`,
 * `command` and `commandfor` by default; consumer props replace them. Popover invoker
 * attributes are not part of a command invoker.
 */
export type NativeButtonProps<TAs extends ElementType, OwnProps extends object> = OwnProps &
  Omit<
    ComponentPropsWithRef<TAs>,
    keyof OwnProps | "as" | "render" | "popoverTarget" | "popoverTargetAction"
  > &
  Omit<NativeInvokerAttributes, keyof OwnProps> & {
    /** `"button"` (default) or a component that forwards props and ref to a native <button>. */
    readonly as?: TAs & NativeButtonAs<TAs>;
    readonly render?: never;
  };

/** Invoker attributes that @types/react 19.2 does not declare yet. */
interface NativeInvokerAttributes {
  readonly command?: string | undefined;
  readonly commandfor?: string | undefined;
}
