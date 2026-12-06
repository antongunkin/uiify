# A feature with several designs

A feature is a folder, `<dir>/<feature>/`. Its designs take the same slots from one contract, so switching designs never
changes the page. A screen with one design stays one file: do not turn it into a feature unless asked.

- `contract.ts`: `export type PaywallSlots = { title: string; plans: readonly ReactElement[]; faq?: ReactNode };`, a plain object type (no `&`, `extends` or `interface`). A slot the designs put inside a text part (`Heading`, `Text`, `EmptyTitle`, `Button`…) is `string`: the design picks the part. Any other slot is `ReactNode`, rendered bare or in a layout part; a repeated slot is `readonly ReactElement[]`. No state flags.
- `designs/<name>.tsx`: `export default function Compact({ title, plans, faq }: PaywallSlots)`. Destructure and render every slot, optional ones too; no `...rest`, no props type of its own.
- Wrap an optional slot only under a condition: `{faq && <Card>{faq}</Card>}`; a bare wrapper renders empty without it.
- Render a repeated slot directly in its container: `<Stack gap="md">{plans}</Stack>`. If each row needs a wrapper, write `key={plan.key ?? index}`, never `key={plan.key}`.
- `sample.tsx`: one object per state, `export const full = { ... } satisfies PaywallSlots;`.
- `designs/index.ts` lists every design: `export const designs = { compact, split } satisfies Record<string, FC<PaywallSlots>>;`. Only the preview imports it.
- `active.ts` picks the product's design: `import design from "./designs/compact"; const active: FC<PaywallSlots> = design; export default active;`. Switch designs by changing that import only; never import `./designs` there, it puts every design into the bundle.
- Every design of a feature posts its forms to the same `action` and `method`.
- To show the designs, read `preview.md` next to this file (`preview-vite.md` for Vite).
- Never delete a design that is not connected; the person decides.
- The project's `tsconfig` needs `strict` and `noUnusedParameters`; without them `tsc` misses a slot that a design
  takes but does not render.
