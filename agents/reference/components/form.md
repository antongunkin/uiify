<!-- Generated from the package source. Do not edit by hand. -->
# form

- Import: `@gunkin/uiify/components/form`
- Tier 0 (RSC — zero client JavaScript); state source none; native element `form`
- Without JavaScript: full
- Types file: `dist/components/form.d.ts`

## Related knowledge

- Recipe: [form](../../../skills/uiify/references/elements/form.md)

## Exports

- Runtime: `Form`
- Types: `FormOwnProps`, `FormProps`, `FormState`, `FormToolProps`, `ValidationBehavior`

## Values

- `ValidationBehavior`: `"native" | "aria"`

## Props and shapes

### FormState

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `validationBehavior` | `ValidationBehavior` | no |  |

### FormToolProps

WebMCP's declarative form attributes, in their HTML spelling (as `command`/`commandfor` are). The browser turns the form into a tool for AI agents and reads the parameters from its fields: names, types, options, `required`, and each field's `<label>` as the description.

| Member | Type | Required | Description |
| --- | --- | --- | --- |
| `toolname` | `string` | yes | Makes the form a WebMCP tool with this name, for example `create_invoice`. |
| `tooldescription` | `string` | yes | What the tool does, for the agent that chooses it. The browser drops a tool without one. |
| `toolautosubmit` | `boolean` | no | Submits the form when an agent calls the tool; without it the person presses the submit button. |

## Other types

- `FormOwnProps`: `FormState & (FormToolProps | { readonly [Key in keyof FormToolProps]?: undefined })` — A form is a tool with a name and a description, or it has none of the tool attributes.
- `FormProps<TAs>`: `RenderableProps<TAs, FormOwnProps, FormState, HTMLFormElement>`
