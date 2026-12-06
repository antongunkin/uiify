// Implementation informed by studying: React Aria Tree/useDragAndDrop, Ark UI TreeView, headless-tree, react-arborist, dnd-kit, MUI X Tree View (community).
// All code is independently written — see NOTICE.

/** Typed text kept between keystrokes and the time of the last one (ms). */
export interface TypeaheadBuffer {
  readonly text: string;
  readonly time: number;
}

/** The parts of a `KeyboardEvent` the matcher reads (DOM and React events both fit). */
export interface TypeaheadKeyEvent {
  readonly key: string;
  readonly code?: string;
  readonly altKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  getModifierState?(key: "AltGraph"): boolean;
}

/** How long typed characters stay in the buffer, in milliseconds. */
export const TYPEAHEAD_TIMEOUT = 500;

/**
 * The character a key adds to a typeahead buffer, or `""` when the key is not typeahead input:
 * named keys (`key.length !== 1`), Ctrl/Meta chords unless AltGraph is down, and Alt chords whose
 * `key` is the plain character of the physical key (so Alt+letter shortcuts stay free while
 * Option/AltGr-composed characters such as `å` are typed).
 */
export function typeaheadCharacter(event: TypeaheadKeyEvent): string {
  const { key } = event;
  if (key.length !== 1) return "";
  if ((event.ctrlKey || event.metaKey) && !event.getModifierState?.("AltGraph")) return "";
  if (event.altKey) {
    const base = /^(?:Key|Digit)(.)$/.exec(event.code ?? "")?.[1]?.toLowerCase();
    if (!base || key.toLowerCase() === base) return "";
  }
  return key;
}

/**
 * Appends `character` to the buffer, starting over after `timeout`. Returns `undefined` when the
 * key starts nothing: an empty character, or a Space with no text typed (Space then keeps its own
 * meaning, such as selecting).
 */
export function typeaheadInput(
  buffer: TypeaheadBuffer | undefined,
  character: string,
  now: number,
  timeout = TYPEAHEAD_TIMEOUT,
): TypeaheadBuffer | undefined {
  const text = buffer && now - buffer.time < timeout ? buffer.text : "";
  if (!character || (character === " " && !text)) return undefined;
  return { text: text + character, time: now };
}

const fold = (text: string, locale?: string) => text.normalize("NFKC").toLocaleLowerCase(locale);

/**
 * Index of the first text that starts with `query` (NFKC + locale lower case), searching from the
 * item after `current` and wrapping; `-1` when none matches. A query of one repeated character
 * cycles through the items starting with it; a longer query keeps the current item when it still
 * matches.
 */
export function typeaheadMatch(
  texts: readonly string[],
  query: string,
  current: number,
  locale?: string,
): number {
  const folded = fold(query, locale);
  const first = [...folded][0] ?? "";
  const repeated = [...folded].every((character) => character === first);
  const search = repeated ? first : folded;
  const start = repeated ? current + 1 : Math.max(current, 0);
  for (let offset = 0; offset < texts.length; offset += 1) {
    const index = (start + offset) % texts.length;
    if (fold(texts[index] ?? "", locale).startsWith(search)) return index;
  }
  return -1;
}
