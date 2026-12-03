import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { Scroller } from "./index.js";

function parse(html: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = html;
  return host.firstElementChild as HTMLElement;
}

describe("Scroller markup", () => {
  it("renders the edges around a viewport holding every child, with no hidden content", () => {
    const html = renderToStaticMarkup(
      <Scroller>
        <a href="#one">One</a>
        <a href="#two">Two</a>
      </Scroller>,
    );
    const root = parse(html);
    expect(root.className).toBe("uiify-scroller");
    expect([...root.children].map((child) => child.className)).toEqual([
      "uiify-scroller-edge",
      "uiify-scroller-viewport",
      "uiify-scroller-edge",
    ]);
    const [start, viewport, end] = [...root.children] as HTMLElement[];
    expect(start!.dataset["edge"]).toBe("start");
    expect(end!.dataset["edge"]).toBe("end");
    expect(start!.getAttribute("aria-hidden")).toBe("true");
    expect(end!.getAttribute("aria-hidden")).toBe("true");
    expect(viewport!.querySelectorAll("a")).toHaveLength(2);
    expect(html).not.toMatch(/\shidden[\s=>]/);
    expect(html).not.toContain("<button");
  });

  it("leaves an unnamed viewport without role, name, tab stop or id", () => {
    const viewport = parse(renderToStaticMarkup(<Scroller>Row</Scroller>)).children[1]!;
    for (const attribute of ["role", "aria-label", "aria-labelledby", "tabindex", "id"])
      expect(viewport.hasAttribute(attribute), attribute).toBe(false);
  });

  it("routes a name to the viewport and makes it a focusable region", () => {
    render(
      <>
        <h2 id="title">Compare models</h2>
        <Scroller aria-labelledby="title" data-testid="root">
          <table>
            <tbody>
              <tr>
                <td>Cell</td>
              </tr>
            </tbody>
          </table>
        </Scroller>
        <Scroller aria-label="Brands">Static</Scroller>
      </>,
    );
    const compare = screen.getByRole("region", { name: "Compare models" });
    expect(compare.className).toBe("uiify-scroller-viewport");
    expect(compare.tabIndex).toBe(0);
    expect(screen.getByTestId("root").hasAttribute("aria-labelledby")).toBe(false);
    expect(screen.getByRole("region", { name: "Brands" }).tabIndex).toBe(0);
  });

  it("derives the viewport id from the root id", () => {
    const root = parse(renderToStaticMarkup(<Scroller id="chips">Row</Scroller>));
    expect(root.id).toBe("chips");
    expect(root.children[1]!.id).toBe("chips--viewport");
  });

  it("writes bleed values per side and both sides from a string", () => {
    const both = parse(renderToStaticMarkup(<Scroller bleed="calc(var(--spacing) * 4)" />));
    expect(both.style.getPropertyValue("--uiify-scroller-bleed-start")).toBe(
      "calc(var(--spacing) * 4)",
    );
    expect(both.style.getPropertyValue("--uiify-scroller-bleed-end")).toBe(
      "calc(var(--spacing) * 4)",
    );
    const end = parse(renderToStaticMarkup(<Scroller bleed={{ end: "1rem" }} />));
    expect(end.style.getPropertyValue("--uiify-scroller-bleed-start")).toBe("");
    expect(end.style.getPropertyValue("--uiify-scroller-bleed-end")).toBe("1rem");
    expect(parse(renderToStaticMarkup(<Scroller />)).hasAttribute("style")).toBe(false);
  });

  it("emits data-snap only when snapping", () => {
    expect(parse(renderToStaticMarkup(<Scroller />)).hasAttribute("data-snap")).toBe(false);
    expect(parse(renderToStaticMarkup(<Scroller snap="mandatory" />)).dataset["snap"]).toBe(
      "mandatory",
    );
    expect(parse(renderToStaticMarkup(<Scroller snap="proximity" />)).dataset["snap"]).toBe(
      "proximity",
    );
  });
});
