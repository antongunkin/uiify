import { expect, it } from "vitest";
import { DropdownMenuShortcut } from "../dropdown-menu/index.js";
import { Kbd, KbdGroup } from "./Kbd.js";
import type { KbdGroupProps, KbdProps, KbdSlotProps } from "./types.js";

it("accepts the Kbd type contract", () => {
  const slotProps = {
    symbol: { className: "glyph", "aria-hidden": false, "data-x": "kept" },
    label: { id: "name", style: { color: "red" } },
  } satisfies KbdSlotProps;
  const key = { label: "Command", slotProps, className: "extra" } satisfies KbdProps;
  const group = { className: "extra", dir: "rtl" } satisfies KbdGroupProps;

  // @ts-expect-error the generated spans render their own content
  const withChildren = { symbol: { children: "⌘" } } satisfies KbdSlotProps;
  // @ts-expect-error `label` is a plain string so it serializes across the server boundary
  const nodeLabel = { label: <span>Command</span> } satisfies KbdProps;
  // @ts-expect-error one size and one look: no `size` or `variant`
  const sized = { size: "sm" } satisfies KbdProps;

  // A13: the menu wrapper is a string tag holding a server KbdGroup, never `as={KbdGroup}`.
  const menuShortcut = (
    <DropdownMenuShortcut as="span">
      <KbdGroup>
        <Kbd {...key}>⌘</Kbd>
        <Kbd>=</Kbd>
      </KbdGroup>
    </DropdownMenuShortcut>
  );
  const spanKey = <Kbd as="span" label="Shift" slotProps={{ label: { lang: "en" } }} />;

  expect({ group, withChildren, nodeLabel, sized, menuShortcut, spanKey }).toBeTruthy();
});
