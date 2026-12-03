import type { ComponentPropsWithRef } from "react";
import { expect, it } from "vitest";
import type {
  NavigationMenuClientProps,
  NavigationMenuContentProps,
  NavigationMenuLinkProps,
  NavigationMenuTriggerProps,
} from "./types.js";

function RouterLink({
  children,
  prefetch: _prefetch,
  ...props
}: ComponentPropsWithRef<"a"> & { readonly prefetch?: boolean }) {
  return <a {...props}>{children}</a>;
}
RouterLink.displayName = "RouterLink";

it("types full-width and dropdown panels as a discriminated union", () => {
  const dropdown: NavigationMenuContentProps = { id: "a", align: "end" };
  const wide: NavigationMenuContentProps = {
    id: "b",
    fullWidth: true,
    backdrop: true,
    slotProps: { backdrop: { className: "dim", "data-x": "1" } },
  };
  const manual: NavigationMenuContentProps = { id: "c", popover: "manual" };
  // @ts-expect-error -- the id is the native relationship; it is required.
  const missingId: NavigationMenuContentProps = { align: "start" };
  // @ts-expect-error -- a backdrop belongs only to a full-width panel.
  const dropdownBackdrop: NavigationMenuContentProps = { id: "d", backdrop: true };
  // @ts-expect-error -- a full-width panel spans the header; it has no inline alignment.
  const wideAligned: NavigationMenuContentProps = { id: "e", fullWidth: true, align: "start" };
  // @ts-expect-error -- backdrop slot props need the generated backdrop.
  const dropdownSlot: NavigationMenuContentProps = { id: "f", slotProps: { backdrop: {} } };
  expect([
    dropdown,
    wide,
    manual,
    missingId,
    dropdownBackdrop,
    wideAligned,
    dropdownSlot,
  ]).toHaveLength(7);
});

it("requires a target on the trigger and keeps the invoker a button", () => {
  const trigger: NavigationMenuTriggerProps = { target: "a", "aria-controls": "b" };
  // @ts-expect-error -- the trigger must name its panel.
  const missing: NavigationMenuTriggerProps = {};
  // @ts-expect-error -- popovertarget only works on a native button.
  const anchor: NavigationMenuTriggerProps<"a"> = { as: "a", target: "a" };
  expect([trigger, missing, anchor]).toHaveLength(3);
});

it("accepts a framework link component and its own props", () => {
  const link: NavigationMenuLinkProps<typeof RouterLink> = {
    as: RouterLink,
    href: "/a",
    prefetch: true,
    active: true,
  };
  const plain: NavigationMenuLinkProps = { href: "/b", "aria-current": "step" };
  expect([link, plain]).toHaveLength(2);
});

it("adds only openOnHover to the client root", () => {
  const root: NavigationMenuClientProps = { "aria-label": "Main", openOnHover: true };
  // @ts-expect-error -- fixed timings; there is no delay prop.
  const delayed: NavigationMenuClientProps = { openOnHover: true, delay: 100 };
  expect([root, delayed]).toHaveLength(2);
});
