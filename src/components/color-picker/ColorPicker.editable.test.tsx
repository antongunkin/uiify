import { createRef, StrictMode, useState, type ComponentProps } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { ColorPicker } from "./ColorPicker.js";
import { isValidColor } from "./valid-color.js";

const FUNCTION_NAMES =
  "rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|contrast-color|calc|var|attr|env|if|inherit";
const KEYWORDS = new Set(
  "red green blue tomato rebeccapurple transparent currentcolor canvas inherit initial unset revert revert-layer".split(
    " ",
  ),
);

/** jsdom has no color parser; this double follows platform.md section 2 for the strings used here. */
function supports(property: string, value: string): boolean {
  const text = value.trim();
  if (property !== "color" || text === "" || text.includes(";")) return false;
  if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(text)) return true;
  if (KEYWORDS.has(text.toLowerCase())) return true;
  return new RegExp(`^(${FUNCTION_NAMES})\\(|^--[\\w\\u0080-\\uffff-]+\\(`, "i").test(text);
}

const originalCss = Object.getOwnPropertyDescriptor(globalThis, "CSS");
beforeAll(() => {
  Object.defineProperty(globalThis, "CSS", { configurable: true, value: { supports } });
});
afterAll(() => {
  if (originalCss) Object.defineProperty(globalThis, "CSS", originalCss);
  else Reflect.deleteProperty(globalThis, "CSS");
});

function parts(container: HTMLElement) {
  return {
    root: container.querySelector(".uiify-color-picker") as HTMLElement,
    surface: container.querySelector(".uiify-color-picker-surface") as HTMLElement,
    text: container.querySelector('input[type="text"]') as HTMLInputElement,
    native: container.querySelector('input[type="color"]') as HTMLInputElement,
  };
}

function type(input: HTMLInputElement, value: string) {
  fireEvent.input(input, { target: { value } });
}

function nameOf(element: Element, container: HTMLElement): string {
  const ids = element.getAttribute("aria-labelledby")?.split(" ") ?? [];
  return ids
    .map((id) => container.querySelector(`[id="${id}"]`)?.textContent ?? "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function Editable(props: Partial<ComponentProps<typeof ColorPicker>>) {
  return <ColorPicker editable label="Primary" {...props} />;
}
Editable.displayName = "Editable";

describe("ColorPicker editable markup (A2, A13)", () => {
  it("renders the text field as the named form control in server markup", () => {
    const host = document.createElement("div");
    host.innerHTML = renderToStaticMarkup(
      <ColorPicker
        defaultValue="oklch(0.55 0.2 30)"
        description="Hint"
        editable
        label="Primary"
        name="brand"
      />,
    );
    const { root, surface, text, native } = parts(host);
    const description = host.querySelector(".uiify-field-description") as HTMLElement;
    const suffix = host.querySelector("span[hidden]") as HTMLElement;
    expect(text.getAttribute("name")).toBe("brand");
    expect(text.getAttribute("value")).toBe("oklch(0.55 0.2 30)");
    expect(text.hasAttribute("readonly")).toBe(false);
    expect(text.hasAttribute("aria-hidden")).toBe(false);
    expect(text.hasAttribute("tabindex")).toBe(false);
    expect(text.getAttribute("aria-describedby")).toBe(description.id);
    expect(native.hasAttribute("name")).toBe(false);
    expect(native.getAttribute("value")).toBe("oklch(0.55 0.2 30)");
    expect(native.getAttribute("aria-labelledby")).toBe(
      `${host.querySelector("label")?.id} ${suffix.id}`,
    );
    expect(suffix.textContent).toBe("color picker");
    expect(root.hasAttribute("data-editable")).toBe(true);
    expect(surface.getAttribute("data-value")).toBe("oklch(0.55 0.2 30)");
    expect(host.querySelector("[role='alert']")).toBeNull();
  });

  it("names the two controls from the label and the picker suffix", () => {
    const { container, rerender } = render(
      <ColorPicker
        editable
        label={
          <>
            Primary <code>--primary</code>
          </>
        }
      />,
    );
    const { text, native } = parts(container);
    expect(screen.getByRole("textbox", { name: "Primary --primary" })).toBe(text);
    expect(nameOf(native, container)).toBe("Primary --primary color picker");

    rerender(<ColorPicker editable label="Primary" labels={{ picker: "Farbwähler" }} />);
    expect(nameOf(parts(container).native, container)).toBe("Primary Farbwähler");
  });

  it("renders the description without editable too", () => {
    const { container } = render(<ColorPicker description="Hint" label="Brand" />);
    const { native } = parts(container);
    const description = container.querySelector(".uiify-field-description") as HTMLElement;
    expect(description.textContent).toBe("Hint");
    expect(native.getAttribute("aria-describedby")).toBe(description.id);
    for (const empty of [null, undefined, false, ""]) {
      const view = render(<ColorPicker description={empty} label="Brand" />);
      expect(view.container.querySelector(".uiify-field-description")).toBeNull();
      expect(view.container.querySelector("[aria-describedby]")).toBeNull();
    }
  });
});

describe("ColorPicker editable typing (A3, A4, A5, A6)", () => {
  it("emits one value for a color typed character by character", () => {
    const onValueChange = vi.fn();
    const { container } = render(<Editable onValueChange={onValueChange} />);
    const { surface, text } = parts(container);
    const target = "oklch(0.55 0.2 30)";
    for (let length = 1; length <= target.length; length++) type(text, target.slice(0, length));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(target);
    expect(surface.getAttribute("data-value")).toBe(target);
    expect(surface.style.getPropertyValue("--uiify-color-picker-value")).toBe(target);
  });

  it("previews every valid hex prefix", () => {
    const onValueChange = vi.fn();
    const { container } = render(<Editable defaultValue="" onValueChange={onValueChange} />);
    const { text } = parts(container);
    for (const prefix of ["#", "#2", "#25", "#256", "#2563", "#2563e", "#2563eb"]) {
      type(text, prefix);
    }
    expect(onValueChange.mock.calls.map((call) => call[0])).toEqual(["#256", "#2563", "#2563eb"]);
  });

  it.each([
    "oklch(0.55 0.2 30",
    "red;",
    "var(--x)",
    "VAR(--x)",
    "inherit",
    "red /* x */",
    "#25",
    "nope",
    "--brand(red)",
    "if(media(print): red)",
    "inherit(--x)",
    "hsb(10, 50%, 50%)",
    "--b2(red)",
    "--ä(red)",
  ])("rejects %s and shows the error after blur", (invalidText) => {
    const onValueChange = vi.fn();
    const { container } = render(<Editable onValueChange={onValueChange} />);
    const { text } = parts(container);
    type(text, invalidText);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();

    fireEvent.blur(text);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("Enter a CSS color, such as #2563eb or oklch(0.55 0.2 30)");
    expect(text.value).toBe(invalidText);
    expect(text.getAttribute("aria-invalid")).toBe("true");
    expect(text.getAttribute("aria-describedby")).toContain(alert.id);
    expect(text.validationMessage).toBe(alert.textContent);

    type(text, "red");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(text.hasAttribute("aria-invalid")).toBe(false);
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it.each([
    "#abc",
    "#2563eb80",
    "RED",
    "rebeccapurple",
    "transparent",
    "currentcolor",
    "rgb(37 99 235 / 50%)",
    "hwb(220 10% 20%)",
    "lab(50 40 20)",
    "lch(50 40 20)",
    "oklab(0.5 0.1 0.1)",
    "color(display-p3 1 0 0)",
    "color-mix(in srgb, red, blue)",
    "light-dark(red, blue)",
    "rgb(calc((10 + 5) * 2) 0 0)",
    "oklch(from red l c h)",
  ])("emits %s unchanged", (valid) => {
    const onValueChange = vi.fn();
    const { container } = render(<Editable defaultValue="" onValueChange={onValueChange} />);
    type(parts(container).text, valid);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(valid);
  });

  it("trims the emitted text and drops the spaces on blur", () => {
    const onValueChange = vi.fn();
    const { container } = render(<Editable defaultValue="" onValueChange={onValueChange} />);
    const { text } = parts(container);
    type(text, " #2563eb ");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("#2563eb");
    expect(text.value).toBe(" #2563eb ");
    fireEvent.blur(text);
    expect(text.value).toBe("#2563eb");
  });

  it("emits an empty string once when the text is cleared", () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <Editable defaultValue="#2563eb" name="brand" onValueChange={onValueChange} required />
      </form>,
    );
    const { surface, text } = parts(container);
    type(text, "");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("");
    expect(surface.style.getPropertyValue("--uiify-color-picker-value")).toBe("");
    expect(container.querySelector("form")?.checkValidity()).toBe(false);
    expect(text.validity.valueMissing).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("ColorPicker editable keys and picks (A7, A8, A19)", () => {
  it("reverts to the last valid text on Escape and only prevents it when it reverts", () => {
    const onValueChange = vi.fn();
    const { container } = render(<Editable onValueChange={onValueChange} />);
    const { text } = parts(container);
    expect(fireEvent.keyDown(text, { key: "Escape" })).toBe(true);

    type(text, "nope");
    fireEvent.blur(text);
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(fireEvent.keyDown(text, { key: "Escape" })).toBe(false);
    expect(text.value).toBe("#2563eb");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(text, { key: "Escape" })).toBe(true);
  });

  it("shows the error on Enter without preventing the submit", () => {
    const { container } = render(<Editable />);
    const { text } = parts(container);
    type(text, "nope");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(fireEvent.keyDown(text, { key: "Enter" })).toBe(true);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("lets a consumer onKeyDown run once per key and veto the revert", () => {
    const onKeyDown = vi.fn((event: { key: string; preventDefault: () => void }) => {
      if (event.key === "Escape") event.preventDefault();
    });
    const { container } = render(<Editable onKeyDown={onKeyDown} />);
    const { text } = parts(container);
    type(text, "nope");
    fireEvent.keyDown(text, { key: "Escape" });
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(text.value).toBe("nope");
  });

  it("takes a native pick as the new text and clears the error", () => {
    const onValueChange = vi.fn();
    const { container } = render(<Editable onValueChange={onValueChange} />);
    const { surface, text, native } = parts(container);
    type(text, "nope");
    fireEvent.blur(text);
    expect(screen.getByRole("alert")).toBeTruthy();

    fireEvent.input(native, { target: { value: "#dc2626" } });
    expect(text.value).toBe("#dc2626");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("#dc2626");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(surface.getAttribute("data-value")).toBe("#dc2626");
  });

  it("ignores Escape and Enter during an IME composition", () => {
    const { container } = render(<Editable />);
    const { text } = parts(container);
    type(text, "nope");
    expect(fireEvent.keyDown(text, { key: "Escape", isComposing: true })).toBe(true);
    expect(fireEvent.keyDown(text, { key: "Escape", keyCode: 229 })).toBe(true);
    expect(fireEvent.keyDown(text, { key: "Enter", isComposing: true })).toBe(true);
    expect(fireEvent.keyDown(text, { key: "Enter", keyCode: 229 })).toBe(true);
    expect(text.value).toBe("nope");
    expect(screen.queryByRole("alert")).toBeNull();

    fireEvent.keyDown(text, { key: "Enter" });
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(fireEvent.keyDown(text, { key: "Escape" })).toBe(false);
    expect(text.value).toBe("#2563eb");
  });
});

describe("ColorPicker editable value and form (A9, A10, A18)", () => {
  it("follows a controlled value without a callback and shows the parent's value after blur", () => {
    const onValueChange = vi.fn();
    const { container, rerender } = render(<Editable onValueChange={onValueChange} value="red" />);
    const { surface, text } = parts(container);
    rerender(<Editable onValueChange={onValueChange} value="blue" />);
    expect(text.value).toBe("blue");
    expect(surface.getAttribute("data-value")).toBe("blue");
    expect(onValueChange).not.toHaveBeenCalled();

    type(text, "green");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("green");
    expect(text.value).toBe("green");
    fireEvent.blur(text);
    expect(text.value).toBe("blue");
  });

  it("keeps typed spaces when the parent echoes the emitted value", () => {
    function Controlled() {
      const [value, setValue] = useState("red");
      return <Editable onValueChange={setValue} value={value} />;
    }
    Controlled.displayName = "Controlled";
    const { container } = render(<Controlled />);
    const { text } = parts(container);
    type(text, "blue ");
    expect(text.value).toBe("blue ");
  });

  it("applies a returning outside value (mode switch X, Y, X)", () => {
    const onValueChange = vi.fn();
    const { container, rerender } = render(<Editable onValueChange={onValueChange} value="red" />);
    const { text } = parts(container);
    type(text, "tomato");
    rerender(<Editable onValueChange={onValueChange} value="tomato" />);
    rerender(<Editable onValueChange={onValueChange} value="blue" />);
    expect(text.value).toBe("blue");
    rerender(<Editable onValueChange={onValueChange} value="tomato" />);
    expect(text.value).toBe("tomato");
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it("submits one entry for name: the typed text", () => {
    const { container } = render(
      <form>
        <Editable defaultValue="oklch(0.55 0.2 30)" name="brand" />
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    const { text } = parts(container);
    type(text, "oklch(0.6 0.2 30)");
    expect(new FormData(form).getAll("brand")).toEqual(["oklch(0.6 0.2 30)"]);
    expect([...new FormData(form).keys()]).toEqual(["brand"]);
  });

  it("restores the defaults on form reset without a callback", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <Editable defaultValue="#2563eb" name="brand" onValueChange={onValueChange} />
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    const { text, native } = parts(container);
    fireEvent.input(native, { target: { value: "#dc2626" } });
    onValueChange.mockClear();
    await act(async () => {
      form.reset();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(text.value).toBe("#2563eb");
    expect(parts(container).surface.getAttribute("data-value")).toBe("#2563eb");
    expect(native.value).toBe("#2563eb");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("puts the native value back to a controlled value after a reset in the next task", async () => {
    const view = (value: string) => (
      <form>
        <Editable value={value} name="brand" />
      </form>
    );
    const { container, rerender } = render(view("#dc2626"));
    const form = container.querySelector("form") as HTMLFormElement;
    const { text, native } = parts(container);
    // The native default is the first value, so only R9 can restore the later one.
    rerender(view("#16a34a"));
    expect(native.value).toBe("#16a34a");
    await act(async () => {
      form.reset();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(text.value).toBe("#16a34a");
    expect(native.value).toBe("#16a34a");
  });

  it("switches editable on a live instance without a controlled-input warning", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const { container, rerender } = render(<ColorPicker label="Brand" />);
      fireEvent.input(container.querySelector('input[type="color"]') as HTMLInputElement, {
        target: { value: "#dc2626" },
      });
      rerender(<ColorPicker editable label="Brand" />);
      expect(parts(container).text.value).toBe("#dc2626");
      expect(parts(container).native.value).toBe("#dc2626");
      rerender(<ColorPicker label="Brand" />);
      expect(parts(container).text.value).toBe("#dc2626");
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it("keeps the caret when a character is inserted in the middle", () => {
    function Controlled() {
      const [value, setValue] = useState("red");
      return <Editable onValueChange={setValue} value={value} />;
    }
    Controlled.displayName = "Controlled";
    for (const View of [Controlled, Editable]) {
      const { container, unmount } = render(<View defaultValue="#2563eb" />);
      const { text } = parts(container);
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      act(() => {
        setter?.call(text, "#25a63eb");
        text.setSelectionRange(4, 4);
        text.dispatchEvent(new Event("input", { bubbles: true }));
      });
      expect(text.value).toBe("#25a63eb");
      expect(text.selectionStart).toBe(4);
      unmount();
    }
  });
});

describe("ColorPicker editable state and props (A14-A16, A20, A23)", () => {
  it("focuses the text field from the label and does not open the picker", () => {
    const { container, rerender } = render(<Editable />);
    const { text, native } = parts(container);
    const label = container.querySelector("label") as HTMLLabelElement;
    const click = vi.spyOn(native, "click");
    expect(label.htmlFor).toBe(text.id);
    fireEvent.click(label);
    expect(click).not.toHaveBeenCalled();

    rerender(<ColorPicker label="Primary" />);
    const nativeNow = parts(container).native;
    const clickNow = vi.spyOn(nativeNow, "click");
    fireEvent.click(container.querySelector("label") as HTMLLabelElement);
    expect(clickNow).toHaveBeenCalledOnce();
  });

  it("disables both inputs, and the native one for readOnly", () => {
    const disabled = render(<Editable disabled />);
    expect(parts(disabled.container).text.disabled).toBe(true);
    expect(parts(disabled.container).native.disabled).toBe(true);

    const readOnly = render(<Editable readOnly />);
    expect(parts(readOnly.container).text.readOnly).toBe(true);
    expect(parts(readOnly.container).text.disabled).toBe(false);
    expect(parts(readOnly.container).native.disabled).toBe(true);
  });

  it("routes top-level native props, ref and onChange to the text field", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const onBlur = vi.fn();
    const { container } = render(
      <Editable
        autoComplete="off"
        defaultValue="#2563eb"
        inputMode="text"
        list="presets"
        maxLength={40}
        name="brand"
        onBlur={onBlur}
        onChange={onChange}
        ref={ref}
      />,
    );
    const { text, native } = parts(container);
    expect(ref.current).toBe(text);
    expect(text.name).toBe("brand");
    expect(text.maxLength).toBe(40);
    expect(text.getAttribute("inputmode")).toBe("text");
    expect(text.hasAttribute("list")).toBe(false);
    expect(native.getAttribute("list")).toBe("presets");
    expect(native.hasAttribute("name")).toBe(false);

    type(text, "oklch(0.55 0.2 30)");
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange.mock.calls[0]?.[0].target).toBe(text);
    expect(ref.current?.value).toBe("oklch(0.55 0.2 30)");
    fireEvent.blur(text);
    expect(onBlur).toHaveBeenCalledOnce();
  });

  it("lets slot props replace or compose the generated defaults", () => {
    const controlRef = createRef<HTMLInputElement>();
    const { container } = render(
      <Editable
        aria-describedby="outside"
        defaultValue="nope"
        description="Hint"
        slotProps={{
          control: { className: "my-control", ref: controlRef },
          description: { className: "my-description", "data-testid": "description" },
          error: { className: "my-error", id: "my-error" },
          input: { "aria-labelledby": "outside" },
        }}
      />,
    );
    const { text, native } = parts(container);
    const description = screen.getByTestId("description");
    expect(controlRef.current).toBe(text);
    expect(text.className).toBe("uiify-input uiify-color-picker-control my-control");
    expect(description.className).toContain("my-description");
    expect(text.getAttribute("aria-describedby")).toBe(`${description.id} outside`);
    expect(native.getAttribute("aria-labelledby")).toBe("outside");

    fireEvent.blur(text);
    expect(screen.getByRole("alert").id).toBe("my-error");
    expect(screen.getByRole("alert").className).toContain("my-error");

    const replaced = render(
      <Editable slotProps={{ control: { "aria-describedby": undefined } }} />,
    );
    expect(parts(replaced.container).text.hasAttribute("aria-describedby")).toBe(false);
  });

  it("shows an invalid initial value as text without a swatch, callback or early error", () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <Editable defaultValue="oklch(0.5" onValueChange={onValueChange} required />
      </form>,
    );
    const { surface, text } = parts(container);
    expect(text.value).toBe("oklch(0.5");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(surface.style.getPropertyValue("--uiify-color-picker-value")).toBe("");
    expect(text.validationMessage).toBe("Enter a CSS color, such as #2563eb or oklch(0.55 0.2 30)");
    expect(screen.queryByRole("alert")).toBeNull();

    fireEvent.invalid(text);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("omits the swatch for a stored var() and shows it for a valid value", () => {
    const stored = render(<Editable defaultValue="var(--x)" />);
    expect(
      parts(stored.container).surface.style.getPropertyValue("--uiify-color-picker-value"),
    ).toBe("");
    const valid = render(<Editable defaultValue="#2563eb" />);
    expect(
      parts(valid.container).surface.style.getPropertyValue("--uiify-color-picker-value"),
    ).toBe("#2563eb");
  });

  it.each([
    ["plain", false],
    ["StrictMode", true],
  ])("adopts text typed before hydration once (%s)", async (_name, strict) => {
    const onValueChange = vi.fn();
    const view = <Editable defaultValue="#2563eb" onValueChange={onValueChange} />;
    const host = document.createElement("div");
    host.innerHTML = renderToStaticMarkup(view);
    document.body.append(host);
    parts(host).text.value = "oklch(0.55 0.2 30)";
    const { hydrateRoot } = await import("react-dom/client");
    let root!: ReturnType<typeof hydrateRoot>;
    act(() => {
      root = hydrateRoot(host, strict ? <StrictMode>{view}</StrictMode> : view);
    });
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("oklch(0.55 0.2 30)");
    expect(parts(host).surface.getAttribute("data-value")).toBe("oklch(0.55 0.2 30)");
    expect(parts(host).text.value).toBe("oklch(0.55 0.2 30)");
    act(() => root.unmount());
    host.remove();
  });

  it("adopts a color picked before hydration and calls nothing when nothing changed", async () => {
    const { hydrateRoot } = await import("react-dom/client");
    const untouched = vi.fn();
    const picked = vi.fn();
    for (const [callback, pick] of [
      [untouched, false],
      [picked, true],
    ] as const) {
      const view = <Editable defaultValue="#2563eb" onValueChange={callback} />;
      const host = document.createElement("div");
      host.innerHTML = renderToStaticMarkup(view);
      document.body.append(host);
      if (pick) parts(host).native.value = "#dc2626";
      let root!: ReturnType<typeof hydrateRoot>;
      act(() => {
        root = hydrateRoot(host, view);
      });
      expect(parts(host).text.value).toBe(pick ? "#dc2626" : "#2563eb");
      act(() => root.unmount());
      host.remove();
    }
    expect(untouched).not.toHaveBeenCalled();
    expect(picked).toHaveBeenCalledExactlyOnceWith("#dc2626");
  });
});

describe("isValidColor (A17)", () => {
  it("validates a 10 000-character string in under 5 ms", () => {
    for (const long of ["a".repeat(10000), "calc(".repeat(2000), "(".repeat(10000)]) {
      const start = performance.now();
      expect(isValidColor(long)).toBe(false);
      expect(performance.now() - start).toBeLessThan(5);
    }
  });
});
