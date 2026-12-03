import { describe, expect, it } from "vitest";
import { renderToString } from "../test-utils/ssr.js";
import { SkipLink, SkipLinkGroup, SkipLinkTarget } from "./SkipLink.js";

describe("SkipLink", () => {
  it("renders a native fragment link to the default target with the default label", () => {
    expect(renderToString(<SkipLink />)).toBe(
      '<a href="#main-content" class="uiify-skip-link">Skip to content</a>',
    );
  });

  it("takes its text from labels, and children replace it", () => {
    expect(renderToString(<SkipLink labels={{ content: "Aller au contenu" }} />)).toBe(
      '<a href="#main-content" class="uiify-skip-link">Aller au contenu</a>',
    );
    expect(renderToString(<SkipLink href="#site-search">Skip to search</SkipLink>)).toBe(
      '<a href="#site-search" class="uiify-skip-link">Skip to search</a>',
    );
  });

  it("lets the consumer href win and composes the consumer className", () => {
    expect(renderToString(<SkipLink href="#content" className="consumer" />)).toBe(
      '<a href="#content" class="uiify-skip-link consumer">Skip to content</a>',
    );
  });

  it("groups links in a plain div without a role, landmark or list", () => {
    const html = renderToString(
      <SkipLinkGroup>
        <SkipLink />
        <SkipLink href="#site-search">Skip to search</SkipLink>
      </SkipLinkGroup>,
    );
    expect(html).toBe(
      '<div class="uiify-skip-link-group"><a href="#main-content" class="uiify-skip-link">Skip to content</a><a href="#site-search" class="uiify-skip-link">Skip to search</a></div>',
    );
  });
});

describe("SkipLinkTarget", () => {
  it("renders the default id and tabindex=-1 on the chosen element", () => {
    expect(renderToString(<SkipLinkTarget as="main">Body</SkipLinkTarget>)).toBe(
      '<main id="main-content" tabindex="-1" class="uiify-skip-link-target">Body</main>',
    );
    expect(renderToString(<SkipLinkTarget />)).toBe(
      '<div id="main-content" tabindex="-1" class="uiify-skip-link-target"></div>',
    );
  });

  it("lets the consumer id and tabIndex win", () => {
    expect(renderToString(<SkipLinkTarget as="nav" id="site-nav" tabIndex={0} />)).toBe(
      '<nav id="site-nav" tabindex="0" class="uiify-skip-link-target"></nav>',
    );
  });

  it("ships no role, nav or script in a full page", () => {
    const html = renderToString(
      <>
        <SkipLinkGroup>
          <SkipLink />
        </SkipLinkGroup>
        <SkipLink />
        <SkipLinkTarget as="main" />
      </>,
    );
    expect(html).not.toMatch(/role=|<nav|<script|style=/);
  });
});
