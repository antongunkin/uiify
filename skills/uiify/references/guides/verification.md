# Verify the page

Run in this order with the project's tooling. Fix findings, then rerun from the failing step. Add the project's own build and tests, and the static lint at the end.

1. **`tsc`**: the project's typecheck checks part names, props and values against the published types. Fix every error before continuing.
2. **Build and tests**: the project's build and test commands.
3. **html-validate** on the rendered HTML: render the route to a string (for example `renderToReadableStream` from `react-dom/server`, inside `Suspense`), place it in a page with `lang`, `title` and `main`, and run html-validate with the project's configuration. It catches a native `label` `htmlFor` and a missing label.
4. **axe-core** on the same HTML, in jsdom or a Playwright page. Disable `color-contrast` in jsdom, which has no layout; check contrast in a real browser.

A passing run proves valid markup and no detectable axe violations, not good design: review the page with the design guides, and test keyboard use and responsive layout in a browser. Report any check you could not run.

## Optional static lint

Run `node <resolved-skill-directory>/scripts/lint.mjs <project-root>` when the project's existing checks do not cover the relevant JSX attributes. Resolve the script from this skill directory, not the project root.

It runs the static checks compiled from the published laws when this skill was built and prints their names. It does not read `DESIGN.md` or other design files.

It inspects literal attributes of lowercase intrinsic JSX tags and of parts imported from `@gunkin/uiify/components` or `@gunkin/uiify/elements` (for example `Button` or `NumberField.Input`). Other custom components and computed attribute values are not analyzed.

No findings is not proof of accessibility. Missing parsers or execution failures mean unavailable, never a pass. It does not replace the project's own checks.
