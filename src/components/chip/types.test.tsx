import type { ComponentPropsWithRef } from "react";
import { expect, it } from "vitest";
import type { CheckboxProps } from "../checkbox/types.js";
import type {
  ChipCheckboxProps,
  ChipGroupClientProps,
  ChipGroupProps,
  ChipProps,
  ChipRemoveProps,
} from "./types.js";

function RouterLink({
  scroll: _scroll,
  prefetch: _prefetch,
  ...props
}: ComponentPropsWithRef<"a"> & { readonly scroll?: boolean; readonly prefetch?: boolean }) {
  return <a {...props}>{props.children}</a>;
}
RouterLink.displayName = "RouterLink";

it("types the chip, remove control, toggle chip and groups", () => {
  const link: ChipProps<typeof RouterLink> = {
    as: RouterLink,
    href: "/topics/otc",
    scroll: false,
    prefetch: false,
    variant: "outline",
    size: "sm",
  };
  const pressed: ChipProps<"button"> = { as: "button", type: "button", "aria-pressed": true };
  // @ts-expect-error -- chips have two looks; `ghost` is not one.
  const ghost: ChipProps = { variant: "ghost" };

  const remove: ChipRemoveProps = {
    label: "OTC",
    labels: { remove: "Remove filter {label}" },
    type: "submit",
    name: "remove",
    value: "otc",
  };
  const removeLink: ChipRemoveProps<typeof RouterLink> = {
    as: RouterLink,
    href: "?#active",
    scroll: false,
    label: "OTC",
  };
  // @ts-expect-error -- the visible chip text is required for the name.
  const unnamed: ChipRemoveProps = { labels: {} };
  // @ts-expect-error -- labels are strings, never ReactNode or functions.
  const functionLabel: ChipRemoveProps = { label: "A", labels: { remove: () => "x" } };

  const toggle: ChipCheckboxProps = {
    id: "type-otc",
    label: "OTC",
    name: "type",
    value: "otc",
    defaultChecked: true,
    size: "lg",
    variant: "outline",
    slotProps: { input: { className: "native" } },
    onCheckedChange: (checked: boolean) => checked,
  };
  // @ts-expect-error -- Tier 0 has no useId: the id is required.
  const noId: ChipCheckboxProps = { label: "OTC" };
  // @ts-expect-error -- a toggle chip is its label; there is no bare input form.
  const noLabel: ChipCheckboxProps = { id: "a" };
  // @ts-expect-error -- the class override stays internal to the shared check control.
  const identity: ChipCheckboxProps = { id: "a", label: "A", identity: { label: "x" } };
  // @ts-expect-error -- and it never reaches the public Checkbox contract.
  const checkboxIdentity: CheckboxProps = { id: "a", identity: { label: "x" } };

  const group: ChipGroupProps = { "aria-label": "Filters", tabIndex: -1 };
  const client: ChipGroupClientProps = group;

  expect(
    [
      link,
      pressed,
      ghost,
      remove,
      removeLink,
      unnamed,
      functionLabel,
      toggle,
      noId,
      noLabel,
      identity,
      checkboxIdentity,
      client,
    ].length,
  ).toBe(13);
});
