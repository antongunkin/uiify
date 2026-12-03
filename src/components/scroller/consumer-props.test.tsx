import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { Scroller } from "./Scroller.js";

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

it("preserves the default scroller DOM", () => {
  expect(
    outline(
      renderToStaticMarkup(
        <Scroller id="row" aria-label="Brands" bleed={{ end: "1rem" }} snap="proximity">
          <span>Item</span>
        </Scroller>,
      ),
    ),
  ).toMatchSnapshot();
});

it("lets root, viewport and edge consumer props compose or override the defaults", () => {
  const rootRef = createRef<HTMLDivElement>();
  const viewportRef = createRef<HTMLDivElement>();
  const edgeRef = createRef<HTMLSpanElement>();
  const onScroll = vi.fn();
  render(
    <Scroller
      ref={rootRef}
      id="row"
      aria-label="Brands"
      bleed={{ start: "1rem", end: "1rem" }}
      snap="mandatory"
      data-snap="proximity"
      className="row"
      data-testid="root"
      style={{ "--uiify-scroller-bleed-end": "2rem", color: "red" }}
      slotProps={{
        viewport: {
          ref: viewportRef,
          role: "group",
          id: "custom",
          tabIndex: -1,
          className: "gap-3",
          onScroll,
          "data-testid": "viewport",
        },
        edgeStart: { ref: edgeRef, className: "shade", style: { display: "none" } },
        edgeEnd: { "aria-hidden": undefined, "data-testid": "end" },
      }}
    >
      <span>Item</span>
    </Scroller>,
  );
  const root = screen.getByTestId("root");
  expect(rootRef.current).toBe(root);
  expect(root.className).toBe("uiify-scroller row");
  expect(root.dataset["snap"]).toBe("proximity");
  expect(root.style.getPropertyValue("--uiify-scroller-bleed-start")).toBe("1rem");
  expect(root.style.getPropertyValue("--uiify-scroller-bleed-end")).toBe("2rem");
  expect(root.style.color).toBe("red");

  const viewport = screen.getByRole("group", { name: "Brands" });
  expect(viewport).toBe(screen.getByTestId("viewport"));
  expect(viewportRef.current).toBe(viewport);
  expect(viewport.id).toBe("custom");
  expect(viewport.tabIndex).toBe(-1);
  expect(viewport.className).toBe("uiify-scroller-viewport gap-3");
  fireEvent.scroll(viewport);
  expect(onScroll).toHaveBeenCalledOnce();

  expect(edgeRef.current?.className).toBe("uiify-scroller-edge shade");
  expect(edgeRef.current?.style.display).toBe("none");
  expect(screen.getByTestId("end").hasAttribute("aria-hidden")).toBe(false);
});
