import { expect, it } from "vitest";
import type { SkipLinkGroupProps, SkipLinkProps, SkipLinkTargetProps } from "./types.js";

it("types the anchor, group and polymorphic target", () => {
  const link: SkipLinkProps = { href: "#site-search", labels: {}, children: "Skip to search" };
  const translated: SkipLinkProps = { labels: { content: "Aller au contenu" } };
  // @ts-expect-error SkipLink stays a native anchor; it is not polymorphic.
  const polymorphicLink: SkipLinkProps = { as: "button" };
  // @ts-expect-error labels are strings, never ReactNode.
  const nodeLabel: SkipLinkProps = { labels: { content: 1 } };
  const group: SkipLinkGroupProps = { className: "group", id: "skip-links" };
  const main: SkipLinkTargetProps<"main"> = { as: "main", id: "content", tabIndex: 0 };
  const nav: SkipLinkTargetProps<"nav"> = { as: "nav", "aria-label": "Main" };

  expect([link, translated, polymorphicLink, nodeLabel, group, main, nav].length).toBe(7);
});
