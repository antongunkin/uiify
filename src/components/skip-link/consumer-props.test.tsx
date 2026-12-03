import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it } from "vitest";
import { renderToStaticMarkup } from "../test-utils/ssr.js";
import { SkipLink, SkipLinkGroup, SkipLinkTarget } from "./SkipLink.js";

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

it("preserves default skip-link DOM", () => {
  expect(
    outline(
      renderToStaticMarkup(
        <>
          <SkipLinkGroup>
            <SkipLink />
            <SkipLink href="#search">Search</SkipLink>
          </SkipLinkGroup>
          <SkipLinkTarget as="main" />
        </>,
      ),
    ),
  ).toMatchSnapshot();
});

it("lets native consumer props replace defaults and compose classes, styles and refs", () => {
  const linkRef = createRef<HTMLAnchorElement>();
  const groupRef = createRef<HTMLDivElement>();
  const targetRef = createRef<HTMLElement>();
  render(
    <>
      <SkipLinkGroup
        ref={groupRef}
        className="group"
        data-testid="group"
        aria-label="Skip links"
        style={{ zIndex: 60 }}
      >
        <SkipLink ref={linkRef} href={undefined} className="link" data-testid="link" />
      </SkipLinkGroup>
      <SkipLinkTarget
        ref={targetRef}
        as="section"
        id={undefined}
        tabIndex={undefined}
        className="target"
        data-testid="target"
        aria-label="Content"
      />
    </>,
  );

  const link = screen.getByTestId("link");
  expect(link.hasAttribute("href")).toBe(false);
  expect(link.className).toBe("uiify-skip-link link");
  expect(linkRef.current).toBe(link);

  const group = screen.getByTestId("group");
  expect(group.className).toBe("uiify-skip-link-group group");
  expect(group.getAttribute("aria-label")).toBe("Skip links");
  expect(group.style.zIndex).toBe("60");
  expect(groupRef.current).toBe(group);

  const target = screen.getByTestId("target");
  expect(target.tagName).toBe("SECTION");
  expect(target.hasAttribute("id")).toBe(false);
  expect(target.hasAttribute("tabindex")).toBe(false);
  expect(target.className).toBe("uiify-skip-link-target target");
  expect(targetRef.current).toBe(target);
});

it("forwards the target's props through a render callback", () => {
  render(
    <SkipLinkTarget
      className="target"
      render={(props) => <article {...props} data-testid="article" />}
    />,
  );
  const article = screen.getByTestId("article");
  expect(article.id).toBe("main-content");
  expect(article.getAttribute("tabindex")).toBe("-1");
  expect(article.className).toBe("uiify-skip-link-target target");
});
