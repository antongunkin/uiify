import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { Form } from "./Form.js";

describe("Form", () => {
  it("uses native validation by default", () => {
    render(<Form data-testid="form" />);
    const form = screen.getByTestId("form") as HTMLFormElement;
    expect(form.noValidate).toBe(false);
    expect(form.getAttribute("data-validation-behavior")).toBe("native");
    expect(form.classList.contains("uiify-form")).toBe(true);
    expect(form.hasAttribute("data-uiify-form")).toBe(false);
  });

  it("sets noValidate when validationBehavior is aria", () => {
    render(
      <Form validationBehavior="aria" data-testid="form">
        <button type="submit">Submit</button>
      </Form>,
    );

    const form = screen.getByTestId("form") as HTMLFormElement;
    expect(form.noValidate).toBe(true);
    expect(form.getAttribute("data-validation-behavior")).toBe("aria");
  });

  it("owns noValidate and data-validation-behavior when aria; consumer cannot override them", () => {
    render(
      <Form
        validationBehavior="aria"
        noValidate={false}
        data-validation-behavior="native"
        data-testid="form"
      />,
    );
    const form = screen.getByTestId("form") as HTMLFormElement;
    expect(form.noValidate).toBe(true);
    expect(form.getAttribute("data-validation-behavior")).toBe("aria");
  });

  it("renders no tool attributes unless asked", () => {
    const markup = renderToStaticMarkup(<Form />);
    expect(markup).not.toContain("tool");
  });

  it("marks the form as a WebMCP tool with native attributes", () => {
    const markup = renderToStaticMarkup(
      <Form toolname="create_invoice" tooldescription="Create an invoice." action="/invoices" />,
    );
    expect(markup).toContain('toolname="create_invoice"');
    expect(markup).toContain('tooldescription="Create an invoice."');
    expect(markup).not.toContain("toolautosubmit");
  });

  it("writes toolautosubmit as a present attribute, and omits it when false", () => {
    const tool = { toolname: "search", tooldescription: "Search the catalog." } as const;
    expect(renderToStaticMarkup(<Form {...tool} toolautosubmit />)).toContain('toolautosubmit=""');
    expect(renderToStaticMarkup(<Form {...tool} toolautosubmit={false} />)).not.toContain(
      "toolautosubmit",
    );
  });

  it("requires a description with a tool name", () => {
    // @ts-expect-error a tool needs both attributes: the browser drops a tool that has one
    const nameOnly = <Form toolname="search" />;
    // @ts-expect-error toolautosubmit means nothing on a form that is not a tool
    const submitOnly = <Form toolautosubmit />;
    expect([nameOnly, submitOnly]).toHaveLength(2);
  });

  it("renders consistent SSR markup", () => {
    const markup = renderToStaticMarkup(
      <Form validationBehavior="aria">
        <input name="email" aria-label="Email" />
      </Form>,
    );
    expect(markup).toContain('data-validation-behavior="aria"');
  });
});
