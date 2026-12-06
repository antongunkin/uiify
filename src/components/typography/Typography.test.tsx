import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Code, Heading, Text } from "./Typography.js";

describe("public typography parts", () => {
  it("keeps appearance independent from native heading semantics", () => {
    render(
      <>
        <Heading level={1} size="sm">
          Title
        </Heading>
        <Text as="span" size="3xl">
          Detail
        </Text>
      </>,
    );
    expect(screen.getByRole("heading", { level: 1 }).getAttribute("data-size")).toBe("sm");
    expect(screen.getByText("Detail").tagName).toBe("SPAN");
    expect(screen.getByText("Detail").hasAttribute("role")).toBe(false);
  });
  it("defaults to p/h2 and leaves appearance defaults in CSS", () => {
    expect(renderToStaticMarkup(<Text>Text</Text>)).toBe('<p data-ui-text="text">Text</p>');
    expect(renderToStaticMarkup(<Heading>Title</Heading>)).toBe(
      '<h2 data-ui-text="heading">Title</h2>',
    );
  });
  it("lets native as/render and consumer attributes override defaults", () => {
    const ref = { current: null as HTMLHeadingElement | null };
    render(
      <Heading
        as="h4"
        level={1}
        ref={ref}
        data-ui-text={undefined}
        size={{ md: "xl" }}
        data-md-size="2xl"
      >
        Title
      </Heading>,
    );
    expect(ref.current?.tagName).toBe("H4");
    expect(ref.current?.hasAttribute("data-ui-text")).toBe(false);
    expect(ref.current?.getAttribute("data-md-size")).toBe("2xl");
    expect(
      renderToStaticMarkup(
        <Heading level={1} render={(props) => createElement("h3", props, "Title")} />,
      ),
    ).toBe('<h3 data-ui-text="heading">Title</h3>');
  });
});

describe("Code", () => {
  it("renders inline code with ltr direction and no translation by default", () => {
    expect(renderToStaticMarkup(<Code>theme.css</Code>)).toBe(
      '<code dir="ltr" translate="no" class="uiify-code">theme.css</code>',
    );
    expect(Code.displayName).toBe("Code");
  });

  it("composes the class and forwards native props and the ref", () => {
    const ref = { current: null as HTMLElement | null };
    render(
      <Code
        ref={ref}
        className="x"
        style={{ color: "red" }}
        id="path"
        title="Path"
        data-testid="code"
      >
        theme.css
      </Code>,
    );
    const code = screen.getByTestId("code");
    expect(ref.current).toBe(code);
    expect(code.tagName).toBe("CODE");
    expect(code.className).toBe("uiify-code x");
    expect(code.style.color).toBe("red");
    expect(code.id).toBe("path");
    expect(code.title).toBe("Path");
    expect(code.hasAttribute("role")).toBe(false);
  });

  it("keeps its defaults when the element is swapped", () => {
    expect(renderToStaticMarkup(<Code as="samp">3 files written</Code>)).toBe(
      '<samp dir="ltr" translate="no" class="uiify-code">3 files written</samp>',
    );
    expect(
      renderToStaticMarkup(<Code render={(props) => createElement("span", props)}>a</Code>),
    ).toBe('<span dir="ltr" translate="no" class="uiify-code">a</span>');
  });

  it("lets consumer dir and translate replace or remove the defaults", () => {
    expect(renderToStaticMarkup(<Code dir="auto">a</Code>)).toBe(
      '<code dir="auto" translate="no" class="uiify-code">a</code>',
    );
    expect(renderToStaticMarkup(<Code dir={undefined}>a</Code>)).toBe(
      '<code translate="no" class="uiify-code">a</code>',
    );
    expect(renderToStaticMarkup(<Code translate="yes">a</Code>)).toBe(
      '<code dir="ltr" translate="yes" class="uiify-code">a</code>',
    );
    expect(renderToStaticMarkup(<Code translate={undefined}>a</Code>)).toBe(
      '<code dir="ltr" class="uiify-code">a</code>',
    );
  });
});
