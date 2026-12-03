import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { Chip, ChipRemove } from "./Chip.js";
import { ChipCheckbox } from "./ChipCheckbox.js";
import { ChipGroup } from "./ChipGroup.js";

function outline(html: string): string[] {
  const host = document.createElement("div");
  host.innerHTML = html;
  return [...host.querySelectorAll("*")].map((element) =>
    `${element.localName} ${[...element.attributes]
      .map((attribute) => `${attribute.name}="${attribute.value}"`)
      .sort()
      .join(" ")}`.trim(),
  );
}

it("preserves default chip DOM", () => {
  expect(
    outline(
      renderToStaticMarkup(
        <ChipGroup aria-label="Filters">
          <Chip>
            OTC
            <ChipRemove label="OTC" />
          </Chip>
          <ChipCheckbox id="type-rx" name="type" value="rx" label="Rx" defaultChecked />
          <ChipCheckbox id="type-new" label="New" checked={false} disabled size="sm" />
        </ChipGroup>,
      ),
    ),
  ).toMatchSnapshot();
});

it("lets native consumer props replace defaults and compose classes, styles and refs", () => {
  const groupRef = createRef<HTMLUListElement>();
  const chipRef = createRef<HTMLSpanElement>();
  const removeRef = createRef<HTMLButtonElement>();
  const inputRef = createRef<HTMLInputElement>();
  const labelRef = createRef<HTMLLabelElement>();
  render(
    <>
      <ChipGroup
        ref={groupRef}
        role={undefined}
        className="group"
        data-testid="group"
        style={{ zIndex: 2 }}
      >
        <Chip
          ref={chipRef}
          size="sm"
          variant="outline"
          data-size="consumer"
          data-variant={undefined}
          className="chip"
          style={{ zIndex: 3 }}
          data-testid="chip"
        >
          OTC
          <ChipRemove
            ref={removeRef}
            label="OTC"
            id="remove-otc"
            type="submit"
            aria-label={undefined}
            aria-describedby="hint"
            className="remove"
            style={{ zIndex: 4 }}
            data-testid="remove"
          />
        </Chip>
      </ChipGroup>
      <ChipCheckbox
        ref={inputRef}
        id="type-rx"
        label="Rx"
        size="lg"
        aria-labelledby={undefined}
        data-testid="input"
        style={{ zIndex: 5 }}
        className="toggle"
        slotProps={{
          label: {
            ref: labelRef,
            id: "own-label",
            "data-size": "consumer",
            "data-testid": "label",
          },
        }}
      />
    </>,
  );

  const group = screen.getByTestId("group");
  expect(group.hasAttribute("role")).toBe(false);
  expect(group.className).toBe("uiify-chip-group group");
  expect(group.style.zIndex).toBe("2");
  expect(groupRef.current).toBe(group);

  const chip = screen.getByTestId("chip");
  expect(chip.className).toBe("uiify-chip chip");
  expect(chip.getAttribute("data-size")).toBe("consumer");
  expect(chip.hasAttribute("data-variant")).toBe(false);
  expect(chip.style.zIndex).toBe("3");
  expect(chipRef.current).toBe(chip);

  const remove = screen.getByTestId("remove");
  expect(remove.id).toBe("remove-otc");
  expect(remove.getAttribute("type")).toBe("submit");
  expect(remove.hasAttribute("aria-label")).toBe(false);
  expect(remove.getAttribute("aria-describedby")).toBe("hint");
  expect(remove.className).toBe("uiify-chip-remove remove");
  expect(remove.style.zIndex).toBe("4");
  expect(removeRef.current).toBe(remove);

  const input = screen.getByTestId("input");
  expect(input.hasAttribute("aria-labelledby")).toBe(false);
  expect(input.className).toBe("uiify-chip-control");
  expect(input.style.zIndex).toBe("5");
  expect(inputRef.current).toBe(input);

  const label = screen.getByTestId("label");
  expect(label.id).toBe("own-label");
  expect(label.getAttribute("data-size")).toBe("consumer");
  expect(label.className).toBe("uiify-chip toggle");
  expect(labelRef.current).toBe(label);
});

it("composes consumer handlers on the remove control and the checkbox", () => {
  const onClick = vi.fn();
  const onChange = vi.fn();
  const onSlotChange = vi.fn();
  const onCheckedChange = vi.fn();
  render(
    <>
      <ChipRemove label="OTC" onClick={onClick} />
      <ChipCheckbox
        id="h"
        label="Handlers"
        onChange={onChange}
        onCheckedChange={onCheckedChange}
        slotProps={{ input: { onChange: onSlotChange } }}
      />
    </>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Remove OTC" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Handlers" }));
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onSlotChange).toHaveBeenCalledTimes(1);
  expect(onCheckedChange).toHaveBeenCalledWith(true);
});
