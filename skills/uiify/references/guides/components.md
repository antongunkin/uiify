# Write the page as components

`dist/` and `agents/` paths are relative to the package root.

1. For each selected component read `agents/reference/components/<folder>.md` once (use the component folder from the Index). It lists the exports, props, allowed values, enclosing roots and the types file. Use nothing it lacks. Layout parts (`Box`, `Section`, `Stack`, `Grid`, `GridItem`) are in `agents/reference/components/layout.md`; native elements are in `agents/reference/elements/`. Read the recipe from the Index too. Do not load the full catalog.
2. Write ordinary JSX into the project's own files, importing each part from `@gunkin/uiify/components/<name>`. A namespace export (such as `Dialog`) is not itself a JSX component: use its `.Root` or the explicit root export the reference lists. Props are plain TypeScript; data and `.map` stay in the file. The recipe's JSX shows structure and ids; it is not code to paste.
3. Add what a reference cannot hold: state and event handlers (a client component only where needed, Tier 2), real data, `slot-<name>` ids only when the project uses them, and the route files.
4. Verify as `references/guides/verification.md` says.

Label every control: a `FieldLabel` with `htmlFor` and the control's `id`, inside a `Field`; give a `FieldDescription` or `FieldError` an `id` and list it in the control's `aria-describedby`. No component part takes `as`. Interactivity is native only: `href`, form `method` and `action`, invoker `commandfor` and `command` (for example `DialogTrigger`); `popoverTarget` is not available on parts.

Use a part, not a raw-tag lookalike of `Button`, `Input`, `Checkbox` or `AlertDialog`. Keep native elements when no part fits or the page demonstrates native semantics; keep `fieldset`, `dl` and forms.
