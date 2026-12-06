import type { AriaSnapshot } from "./resizable-gesture.js";
import { ariaValues, valueText } from "./resizable-layout.js";
import type { ResizableLabels } from "./types.js";

/** Attributes the consumer set themselves stay untouched. */
export type ConsumerAria = Readonly<Record<string, unknown>>;

/** `aria-value*` are never React props: the client writes them imperatively. */
export function writeAria(
  handle: HTMLElement,
  snapshot: AriaSnapshot,
  labels: ResizableLabels,
  locale: string,
  consumer: ConsumerAria,
): void {
  const values = ariaValues(
    { px: snapshot.primaryPx, min: snapshot.min, max: snapshot.max },
    snapshot.unit,
    snapshot.groupPx,
  );
  const set = (name: string, value: string) => {
    if (consumer[name] === undefined) handle.setAttribute(name, value);
  };
  set("aria-valuenow", String(values.now));
  set("aria-valuemin", String(values.min));
  set("aria-valuemax", String(values.max));
  set("aria-valuetext", valueText(labels, snapshot.unit, values.now, locale));
}
