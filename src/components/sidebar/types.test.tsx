import type { ComponentPropsWithRef } from "react";
import { expect, it } from "vitest";
import type {
  SidebarCloseProps,
  SidebarGroupProps,
  SidebarMenuButtonProps,
  SidebarMenuItemProps,
  SidebarMenuSubButtonProps,
  SidebarProps,
  SidebarRailProps,
  SidebarTriggerClientProps,
  SidebarTriggerProps,
} from "./types.js";

function RouterLink({
  children,
  to,
  ...props
}: ComponentPropsWithRef<"a"> & { readonly to: string }) {
  return (
    <a {...props} href={to}>
      {children}
    </a>
  );
}
RouterLink.displayName = "RouterLink";

it("allows defaultOpen only on a collapsible group or item", () => {
  const group: SidebarGroupProps = { collapsible: true, defaultOpen: true };
  const plain: SidebarGroupProps<"section"> = { as: "section" };
  // @ts-expect-error -- defaultOpen needs a collapsible group.
  const stray: SidebarGroupProps = { defaultOpen: true };
  // @ts-expect-error -- a collapsible group is a details element; it has no `as`.
  const polymorphic: SidebarGroupProps<"section"> = { collapsible: true, as: "section" };
  const item: SidebarMenuItemProps = { collapsible: true, defaultOpen: false };
  // @ts-expect-error -- defaultOpen needs a collapsible item.
  const strayItem: SidebarMenuItemProps = { defaultOpen: true };
  const slotted: SidebarMenuItemProps = {
    collapsible: true,
    slotProps: { details: { name: "branches", "data-x": "1" } },
  };
  // @ts-expect-error -- only a collapsible item renders the details slot.
  const straySlot: SidebarMenuItemProps = { slotProps: { details: {} } };
  expect([group, plain, stray, polymorphic, item, strayItem, slotted, straySlot]).toHaveLength(8);
});

it("gives a fixed panel no backdrop slot and keeps the value sets closed", () => {
  const panel: SidebarProps = { id: "a", collapsible: "icon", slotProps: { backdrop: {} } };
  const aside: SidebarProps<"aside"> = { as: "aside", side: "end", collapsible: "none" };
  // @ts-expect-error -- a collapsible="none" panel renders no backdrop.
  const fixedSlot: SidebarProps = { collapsible: "none", slotProps: { backdrop: {} } };
  // @ts-expect-error -- sides are logical.
  const physical: SidebarProps = { side: "left" };
  // @ts-expect-error -- unknown collapse mode.
  const mode: SidebarProps = { collapsible: "rail" };
  expect([panel, aside, fixedSlot, physical, mode]).toHaveLength(5);
});

it("requires a target on the trigger, rail and close", () => {
  const trigger: SidebarTriggerProps = { target: "a", labels: { toggle: "Show panel" } };
  // @ts-expect-error -- the trigger must name its panel.
  const missing: SidebarTriggerProps = {};
  // @ts-expect-error -- the rail must name its panel.
  const rail: SidebarRailProps = {};
  // @ts-expect-error -- labels are strings.
  const close: SidebarCloseProps = { target: "a", labels: { close: 1 } };
  expect([trigger, missing, rail, close]).toHaveLength(4);
});

it("adds open, onOpenChange, shortcut and cookie only to the client trigger", () => {
  const client: SidebarTriggerClientProps = {
    target: "a",
    open: false,
    onOpenChange: (open: boolean) => void open,
    shortcut: false,
    cookie: "sidebar_state",
  };
  // @ts-expect-error -- the server trigger has no controlled state.
  const server: SidebarTriggerProps = { target: "a", open: true };
  expect([client, server]).toHaveLength(2);
});

it("types rows as buttons, links or router links with closed size and variant sets", () => {
  const button: SidebarMenuButtonProps = { active: true, size: "lg", variant: "outline" };
  const link: SidebarMenuButtonProps = { href: "/", active: true };
  const router: SidebarMenuButtonProps<typeof RouterLink> = { as: RouterLink, to: "/a" };
  // @ts-expect-error -- a link has no native button type.
  const linkType: SidebarMenuButtonProps = { href: "/", type: "submit" };
  // @ts-expect-error -- rows use sm | default | lg.
  const size: SidebarMenuButtonProps = { size: "md" };
  // @ts-expect-error -- sub rows use sm | md.
  const subSize: SidebarMenuSubButtonProps = { size: "lg" };
  // @ts-expect-error -- the shadcn spelling isActive is not part of the API.
  const isActive: SidebarMenuButtonProps = { isActive: true };
  expect([button, link, router, linkType, size, subSize, isActive]).toHaveLength(7);
});
