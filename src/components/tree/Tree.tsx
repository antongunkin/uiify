"use client";
// Implementation informed by studying: React Aria Tree/useDragAndDrop, Ark UI TreeView, headless-tree, react-arborist, dnd-kit, MUI X Tree View (community).
// All code is independently written — see NOTICE.
import {
  Children,
  createContext,
  createElement,
  isValidElement,
  use,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  CSSProperties,
  ElementType,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  ReactNode,
} from "react";
import { useMergedRefs } from "../../hooks/use-merged-refs.js";
import { cn } from "../../core/class-names.js";
import { composeEventHandlers } from "../../core/compose-event-handlers.js";
import { useDirectionOverride } from "../../core/direction.js";
import { formatLabel } from "../../core/format-label.js";
import { isComposingKeyEvent } from "../../core/ime.js";
import { resolveDirection } from "../../core/text-direction.js";
import { typeaheadCharacter, typeaheadInput, typeaheadMatch } from "../../core/typeahead.js";
import type { TypeaheadBuffer } from "../../core/typeahead.js";
import { VisuallyHidden } from "../../core/visually-hidden.js";
import { NativeDetailsRoot, NativeDetailsSummary } from "../../elements/native-details/index.js";
import type { NativeDetailsSummaryProps } from "../../elements/native-details/index.js";
import {
  dropLevel,
  dropTarget,
  dropZone,
  isNoop,
  isWithin,
  keyboardTarget,
  outermost,
} from "../internal/reorder/reorder-model.js";
import { useHtmlDrag } from "../internal/reorder/use-html-drag.js";
import { focusAfterRemoval, indexTree, rangeKeys, sameKeys, visibleRows } from "./tree-store.js";
import type {
  TreeItemIndicatorProps,
  TreeItemLabelProps,
  TreeItemMetadataProps,
  TreeItemProps,
  TreeLabels,
  TreeMoveDirection,
  TreeMoveTarget,
  TreeNode,
  TreeProps,
  TreeRow,
  TreeRowContextValue,
} from "./types.js";

const DEFAULT_LABELS: TreeLabels = {
  moved: "{name} moved to position {position} of {count} in {parent}",
  movedToRoot: "{name} moved to position {position} of {count}",
  movedMany: "{count} items moved to position {position} in {parent}",
  movedManyToRoot: "{count} items moved to position {position}",
  cannotMove: "{name} can't move further",
  notMovable: "{name} can't be moved",
  instructions: "Press Alt (Option) with an arrow key to move this item.",
  expandLink: "Show pages in {name}",
};

const RowContext = createContext<TreeRowContextValue | null>(null);
/** Local shape so consumers type-checking this source need no `@types/node`. */
declare const process: { env: { NODE_ENV?: string } } | undefined;
/** Development checks only: bundlers replace `process.env.NODE_ENV`; plain ESM has no `process`. */
const DEV = typeof process !== "undefined" && process.env.NODE_ENV !== "production";
const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

/** Controlled or uncontrolled key set; the setter reports every change. */
function useKeySet(
  value: Iterable<string> | undefined,
  initial: Iterable<string> | undefined,
  onChange: ((keys: Set<string>) => void) | undefined,
): [Set<string>, (next: Set<string>) => void] {
  const [own, setOwn] = useState(() => new Set(initial));
  return [
    value === undefined ? own : new Set(value),
    (next) => {
      if (value === undefined) setOwn(next);
      onChange?.(next);
    },
  ];
}

/** Pixel size of `--uiify-tree-indent` (px, em or rem; default 1rem). */
function indentOf(list: HTMLElement): number {
  // banned-read-ok: read once per drag start; the indent turns pointer offsets into depths.
  const raw = getComputedStyle(list).getPropertyValue("--uiify-tree-indent").trim();
  const base = raw.endsWith("px")
    ? 1
    : // banned-read-ok: font size of the indent's unit, read once per drag start.
      parseFloat(getComputedStyle(/\dem$/.test(raw) ? list : document.documentElement).fontSize);
  return (parseFloat(raw) || 1) * base || 16;
}

/**
 * A hierarchy of rows with selection, expansion, typeahead and, with `onMove`, keyboard and
 * mouse reordering. Before hydration it is nested lists with native `details` branches; after
 * hydration a flat `role="tree"` list.
 */
export function Tree<T extends TreeNode>(props: TreeProps<T>): ReactElement {
  const {
    items,
    children: renderItem,
    selectionMode = "single",
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    expandedKeys,
    defaultExpandedKeys,
    onExpandedChange,
    disabledKeys,
    onAction,
    onMove,
    canMove,
    labels: labelOverrides,
    locale = "en-US",
    actionsRef,
    dir: localDir,
    className,
    ref,
    onKeyDown,
    onClick,
    onDoubleClick,
    onFocus,
    onBlur,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
    ...listProps
  } = props;
  const dir = useDirectionOverride(localDir);
  const hydrated = useSyncExternalStore(subscribe, onClient, onServer);
  const baseId = useId();
  const instructionsId = `${baseId}-instructions`;
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const index = useMemo(() => indexTree(items, DEV), [items]);
  const [selected, setSelected] = useKeySet(selectedKeys, defaultSelectedKeys, onSelectionChange);
  const [expanded, setExpanded] = useKeySet(expandedKeys, defaultExpandedKeys, onExpandedChange);
  const disabled = new Set(disabledKeys);
  const rows = hydrated ? visibleRows(index, expanded) : [];
  const enabled = (row: TreeRow | undefined) => !!row && !disabled.has(row.key);

  const listRef = useRef<HTMLUListElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const mergedRef = useMergedRefs(listRef, ref);
  /** Last focused row: the tree's Tab stop. */
  const focusKey = useRef<string | null>(null);
  const focusWithin = useRef(false);
  const anchor = useRef<string | null>(null);
  const typeahead = useRef<TypeaheadBuffer | undefined>(undefined);
  /** Focus request for the next commit; `climb` falls back to the nearest visible ancestor. */
  const request = useRef<{ key: string; climb?: boolean } | null>(null);
  /** The moved row to keep focused after the consumer's update. */
  const restore = useRef<string | null>(null);
  const previousIndex = useRef(index);
  const timers = useRef({ clear: 0, expand: 0 });
  const live = useRef({ toggle: (_key: string, _open?: boolean) => {} });
  const [, rerender] = useReducer((count: number) => count + 1, 0);

  const tabStop = (
    rows.find((row) => row.key === focusKey.current && enabled(row)) ??
    rows.find((row) => selected.has(row.key) && enabled(row)) ??
    rows.find(enabled)
  )?.key;

  const rowOf = (target: EventTarget | null): HTMLElement | null => {
    let element = target instanceof Element ? target : null;
    while (element && element.parentElement !== listRef.current) element = element.parentElement;
    return element as HTMLElement | null;
  };
  const rowAt = (element: Element | null) =>
    element
      ? rows[Array.prototype.indexOf.call(listRef.current?.children ?? [], element)]
      : undefined;
  const elementOf = (key: string) =>
    listRef.current?.children[rows.findIndex((row) => row.key === key)] as HTMLElement | undefined;
  const stateOf = (key: string, node: TreeNode, level: number, open: boolean) => ({
    level,
    expanded: open,
    selected: selected.has(key),
    disabled: disabled.has(key),
    hasChildren: node.children !== undefined,
  });
  /** A row may move unless disabled or its `TreeItem` says `movable={false}` (read from props). */
  const movableOf = (key: string) => {
    const entry = index.entries.get(key);
    if (!entry || disabled.has(key)) return false;
    const element: unknown = renderItem(
      entry.node as T,
      stateOf(key, entry.node, entry.level, expanded.has(key)),
    );
    return !(isValidElement<{ movable?: boolean }>(element) && element.props.movable === false);
  };
  const textOf = (key: string | null) =>
    (key === null ? undefined : index.entries.get(key)?.node.textValue) ?? "";

  const toggle = (key: string, open = !expanded.has(key)) => {
    if (disabled.has(key) || !index.entries.get(key)?.node.children || expanded.has(key) === open) {
      return;
    }
    const next = new Set(expanded);
    if (open) next.add(key);
    else next.delete(key);
    setExpanded(next);
  };

  const choose = (key: string, how: "replace" | "toggle" | "range") => {
    if (selectionMode === "none" || disabled.has(key)) return;
    const multiple = selectionMode === "multiple";
    let next: Set<string>;
    if (how === "range" && multiple) {
      next = new Set(rangeKeys(rows, anchor.current ?? key, key, disabled));
    } else {
      anchor.current = key;
      next = new Set(how === "toggle" && multiple ? selected : []);
      if (how === "toggle" && multiple && selected.has(key)) next.delete(key);
      else next.add(key);
    }
    if (!sameKeys(next, selected)) setSelected(next);
  };

  const announce = (text: string) => {
    const region = statusRef.current;
    if (!region) return;
    region.textContent = "";
    clearTimeout(timers.current.clear);
    requestAnimationFrame(() => {
      region.textContent = text;
    });
    timers.current.clear = window.setTimeout(() => {
      region.textContent = "";
    }, 7000);
  };

  const commit = (keys: readonly string[], target: TreeMoveTarget, refocus: string | null) => {
    if (!onMove || onMove(keys, target) === false) return false;
    const { parentKey } = target;
    const siblings = index.childrenOf(parentKey) ?? [];
    const many = keys.length > 1;
    const root = parentKey === null;
    announce(
      formatLabel(
        many
          ? root
            ? labels.movedManyToRoot
            : labels.movedMany
          : root
            ? labels.movedToRoot
            : labels.moved,
        {
          name: textOf(keys[0] ?? null),
          position: target.index + 1,
          count: many
            ? keys.length
            : siblings.filter((key) => !keys.includes(key)).length + keys.length,
          parent: textOf(parentKey),
        },
        locale,
      ),
    );
    restore.current = refocus;
    rerender();
    return true;
  };

  const move = (key: string, direction: TreeMoveDirection): boolean => {
    if (!onMove || !index.entries.has(key) || disabled.has(key)) return false;
    const name = { name: textOf(key) };
    if (!movableOf(key)) {
      announce(formatLabel(labels.notMovable, name, locale));
      return false;
    }
    const target = keyboardTarget(index, key, direction);
    if (!target || canMove?.([key], target) === false) {
      announce(formatLabel(labels.cannotMove, name, locale));
      return false;
    }
    if (!commit([key], target, focusWithin.current ? key : null)) return false;
    if (direction === "indent" && target.parentKey !== null) toggle(target.parentKey, true);
    return true;
  };

  useImperativeHandle(actionsRef, () => ({
    focus(key) {
      request.current = { key };
      rerender();
    },
    move,
  }));

  useLayoutEffect(() => {
    live.current.toggle = toggle;
  });

  const unnamed = !listProps["aria-label"] && !listProps["aria-labelledby"];
  useEffect(() => {
    // oxlint-disable-next-line no-console -- development-only authoring hint
    if (DEV && unnamed) console.warn("Tree: name the tree with aria-label or aria-labelledby.");
  }, [unnamed]);

  // Hydration swap: read the native state once, before the client markup replaces it.
  useLayoutEffect(() => {
    if (hydrated) return;
    const list = listRef.current;
    if (!list) return;
    const keyIn = (element: Element | null) =>
      element?.closest("li")?.querySelector<HTMLElement>("[data-key]")?.dataset["key"];
    const open = new Set<string>();
    for (const details of list.querySelectorAll("details[open]")) {
      const key = keyIn(details);
      if (key !== undefined) open.add(key);
    }
    const active = document.activeElement;
    const key = active && list.contains(active) ? keyIn(active) : undefined;
    if (key !== undefined) {
      request.current = { key, climb: true };
      focusKey.current = key;
      focusWithin.current = true;
    }
    // Expanded keys that are leaves or unknown render no `details`: they are not a user toggle.
    const branches = new Set([...expanded].filter((key) => index.entries.get(key)?.node.children));
    if (!sameKeys(open, branches)) setExpanded(open);
    // Runs only for the server markup; later renders are client markup.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // Focus after a commit: an explicit request, else the moved row, else the delete rule.
  useLayoutEffect(() => {
    const previous = previousIndex.current;
    previousIndex.current = index;
    if (!hydrated) return;
    // Focus moves rewrite tab stops without a render: bring the DOM back to this render's stop.
    syncTabStops(tabStop);
    const wanted = request.current ?? (restore.current ? { key: restore.current } : null);
    request.current = null;
    restore.current = null;
    let key: string | null | undefined = wanted?.key;
    const lost = focusKey.current;
    if (
      key === undefined &&
      focusWithin.current &&
      lost !== null &&
      previous !== index &&
      !index.entries.has(lost)
    ) {
      key = focusAfterRemoval(previous, lost, index);
    }
    let element = typeof key === "string" ? elementOf(key) : undefined;
    while (!element && wanted?.climb && typeof key === "string") {
      key = index.parentOf(key);
      element = typeof key === "string" ? elementOf(key) : undefined;
    }
    if (element && document.activeElement !== element) {
      element.focus(wanted?.climb ? { preventScroll: true } : undefined);
    }
  });

  const handleFocus = (event: FocusEvent<HTMLUListElement>) => {
    focusWithin.current = true;
    const row = rowOf(event.target);
    const current = rowAt(row);
    // A disabled row focused by the pointer never becomes the Tab stop.
    if (!hydrated || !row || row !== event.target || !enabled(current)) return;
    focusKey.current = current!.key;
    syncTabStops(current!.key);
  };

  const handleBlur = (event: FocusEvent<HTMLUListElement>) => {
    const next = event.relatedTarget;
    if (next ? !event.currentTarget.contains(next) : (event.target as Node).isConnected) {
      focusWithin.current = false;
    }
  };

  /** Exactly one row, the given one, is the Tab stop. */
  const syncTabStops = (stop: string | undefined) => {
    const elements = listRef.current?.children;
    rows.forEach((row, position) => {
      const element = elements?.[position] as HTMLElement | undefined;
      if (element) element.tabIndex = row.key === stop ? 0 : -1;
    });
  };

  const focusRow = (row: TreeRow | undefined) => {
    if (row) elementOf(row.key)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const element = event.target as HTMLElement;
    const current = rowAt(element);
    // Only the row itself: keys typed into a control inside a row are not the tree's.
    if (!hydrated || !current || isComposingKeyEvent(event)) return;
    const { key } = current;
    const at = rows.indexOf(current);
    const multiple = selectionMode === "multiple";
    const rtl = resolveDirection(element, dir) === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    const go = (target: TreeRow | undefined) => {
      if (!target) return;
      if (event.shiftKey && multiple) {
        if (anchor.current === null) anchor.current = key;
        choose(target.key, "range");
      }
      focusRow(target);
    };

    if (event.altKey && onMove && event.key.startsWith("Arrow")) {
      event.preventDefault();
      move(
        key,
        event.key === "ArrowUp"
          ? "up"
          : event.key === "ArrowDown"
            ? "down"
            : event.key === forward
              ? "indent"
              : "outdent",
      );
      return;
    }

    const buffer =
      event.key === "*"
        ? undefined
        : typeaheadInput(typeahead.current, typeaheadCharacter(event), Date.now());
    if (buffer) {
      typeahead.current = buffer;
      const candidates = rows.filter(enabled);
      const found = typeaheadMatch(
        candidates.map((row) => row.node.textValue),
        buffer.text,
        candidates.indexOf(current),
        locale,
      );
      focusRow(candidates[found]);
      event.preventDefault();
      return;
    }

    const isDisabled = disabled.has(key);
    switch (event.key) {
      case "ArrowDown":
        go(rows.slice(at + 1).find(enabled));
        break;
      case "ArrowUp":
        go(rows.slice(0, at).filter(enabled).at(-1));
        break;
      case "Home":
        go(rows.find(enabled));
        break;
      case "End":
        go(rows.filter(enabled).at(-1));
        break;
      case forward:
        if (!current.expanded) toggle(key, true);
        else if ((rows[at + 1]?.level ?? 0) > current.level)
          go(rows.slice(at + 1, at + 2).find(enabled));
        break;
      case backward:
        if (current.expanded && !isDisabled) toggle(key, false);
        else go(rows.find((row) => row.key === current.parentKey && enabled(row)));
        break;
      case "*": {
        const next = new Set(expanded);
        for (const sibling of index.childrenOf(current.parentKey) ?? []) {
          if (index.entries.get(sibling)?.node.children && !disabled.has(sibling))
            next.add(sibling);
        }
        if (next.size !== expanded.size) setExpanded(next);
        break;
      }
      case "Enter": {
        if (isDisabled) break;
        const link = element.querySelector<HTMLElement>("a[href]");
        if (link) link.click();
        else if (onAction) onAction(key);
        else if (current.node.children) toggle(key);
        else choose(key, "replace");
        break;
      }
      case " ":
        if (selectionMode === "none") toggle(key);
        else choose(key, "toggle");
        break;
      default:
        if (multiple && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") {
          const all = new Set(rows.filter(enabled).map((row) => row.key));
          if (!sameKeys(all, selected)) setSelected(all);
          break;
        }
        return;
    }
    event.preventDefault();
  };

  const handleClick = (event: MouseEvent<HTMLUListElement>) => {
    const row = rowOf(event.target);
    const current = rowAt(row);
    if (!hydrated || !row || !current) return;
    const target = event.target as Element;
    if (disabled.has(current.key)) {
      // A disabled link row does not navigate.
      if (target.closest("a[href]")) event.preventDefault();
      return;
    }
    if (target.closest(".uiify-tree-item-indicator")) toggle(current.key);
    else if (selectionMode === "none") {
      if (!target.closest("a[href]")) toggle(current.key);
    } else {
      choose(
        current.key,
        event.shiftKey ? "range" : event.ctrlKey || event.metaKey ? "toggle" : "replace",
      );
    }
    if (document.activeElement !== row) row.focus();
  };

  const handleDoubleClick = (event: MouseEvent<HTMLUListElement>) => {
    const current = rowAt(rowOf(event.target));
    const target = event.target as Element;
    if (
      !hydrated ||
      !current ||
      disabled.has(current.key) ||
      target.closest("a[href], .uiify-tree-item-indicator")
    ) {
      return;
    }
    if (onAction) onAction(current.key);
    else if (selectionMode !== "none") toggle(current.key);
  };

  const drag = useRef<{
    keys: readonly string[];
    indent: number;
    decision?: { id: string; target: TreeMoveTarget | null; mark: HTMLElement };
  } | null>(null);
  const unmark = () => {
    const decision = drag.current?.decision;
    clearTimeout(timers.current.expand);
    if (!decision) return;
    decision.mark.removeAttribute("data-drop-position");
    decision.mark.style.removeProperty("--uiify-tree-drop-level");
    delete drag.current?.decision;
  };
  const dragHandlers = useHtmlDrag({
    itemOf: rowOf,
    start(row, event) {
      const current = rowAt(row);
      if (!hydrated || !onMove || !current || !movableOf(current.key)) return false;
      const keys = selected.has(current.key)
        ? outermost(
            index,
            index.order.filter((key) => selected.has(key) && movableOf(key)),
          )
        : [current.key];
      event.dataTransfer.setData("text/plain", keys.map(textOf).join("\n"));
      // Dragged rows and their visible descendants.
      for (const row of rows) {
        if (keys.some((key) => isWithin(index, row.key, key))) {
          elementOf(row.key)?.setAttribute("data-dragging", "");
        }
      }
      drag.current = { keys, indent: indentOf(event.currentTarget) };
      return true;
    },
    over(row, event) {
      const state = drag.current;
      const current = rowAt(row);
      if (!state || !current) return false;
      // banned-read-ok: the row under the pointer is the drop-zone input of this dragover event.
      const rect = row.getBoundingClientRect();
      const at = rows.indexOf(current);
      const next = rows[at + 1];
      const moving = state.keys.some((key) => isWithin(index, current.key, key));
      const zone = dropZone(
        (event.clientY - rect.top) / rect.height,
        !!current.node.children && !moving,
      );
      let reference = current;
      let mark = row;
      let position = zone;
      let level = current.level;
      if (zone === "after" && current.expanded && next && next.level > current.level) {
        // "After an expanded branch" is "before its first child".
        reference = next;
        mark = row.nextElementSibling as HTMLElement;
        position = "before";
        level = next.level;
      } else if (zone === "after") {
        const rtl = resolveDirection(row, dir) === "rtl";
        level = dropLevel(
          rtl ? rect.right - event.clientX : event.clientX - rect.left,
          state.indent,
          next?.level ?? 1,
          current.level,
        );
      }
      const id = `${reference.key}\n${position}\n${level}`;
      if (state.decision?.id !== id) {
        unmark();
        const raw = dropTarget(index, state.keys, reference.key, position, reference.level - level);
        // No mark over a moved row (or inside one) and none for a drop that changes nothing.
        const target =
          raw &&
          !state.keys.some((key) => isWithin(index, reference.key, key)) &&
          !isNoop(index, state.keys, raw) &&
          canMove?.(state.keys, raw) !== false
            ? raw
            : null;
        state.decision = { id, target, mark };
        if (target) {
          mark.setAttribute("data-drop-position", position);
          if (level !== reference.level) {
            mark.style.setProperty("--uiify-tree-drop-level", String(level));
          }
          if (position === "inside" && !current.expanded) {
            timers.current.expand = window.setTimeout(
              () => live.current.toggle(current.key, true),
              800,
            );
          }
        }
      }
      return !!state.decision?.target;
    },
    leave: unmark,
    drop() {
      const state = drag.current;
      const target = state?.decision?.target;
      const focused = focusKey.current;
      if (!state || !target) return;
      commit(
        state.keys,
        target,
        focusWithin.current && focused !== null && state.keys.includes(focused) ? focused : null,
      );
    },
    end() {
      unmark();
      for (const element of listRef.current?.querySelectorAll("[data-dragging]") ?? []) {
        element.removeAttribute("data-dragging");
      }
      drag.current = null;
    },
  });

  const rowValue = (
    key: string,
    node: TreeNode,
    level: number,
    open: boolean,
    position: number,
  ): TreeRowContextValue => ({
    key,
    node,
    native: !hydrated,
    level,
    hasChildren: node.children !== undefined,
    expanded: open,
    selected: selected.has(key),
    selectable: selectionMode !== "none" && !disabled.has(key),
    disabled: disabled.has(key),
    posInSet: 0,
    setSize: 0,
    tabStop: key === tabStop,
    reorder: !!onMove,
    labelId: `${baseId}-${position}-label`,
    metadataId: `${baseId}-${position}-metadata`,
    instructionsId,
    nested: null,
    labels,
  });
  const renderRow = (value: TreeRowContextValue) => (
    <RowContext key={value.key} value={value}>
      {renderItem(value.node as T, stateOf(value.key, value.node, value.level, value.expanded))}
    </RowContext>
  );
  const renderNative = (keys: readonly string[]): ReactNode =>
    keys.map((key) => {
      const entry = index.entries.get(key);
      if (!entry) return null;
      return renderRow({
        ...rowValue(key, entry.node, entry.level, expanded.has(key), 0),
        nested: entry.node.children ? renderNative(index.childrenOf(key) ?? []) : null,
      });
    });

  const list = (
    <ul
      {...(hydrated
        ? { role: "tree", "aria-multiselectable": selectionMode === "multiple" || undefined }
        : {})}
      {...listProps}
      {...(dir ? { dir } : {})}
      className={cn("uiify-tree", className)}
      ref={mergedRef}
      onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
      onClick={composeEventHandlers(onClick, handleClick)}
      onDoubleClick={composeEventHandlers(onDoubleClick, handleDoubleClick)}
      onFocus={composeEventHandlers(onFocus, handleFocus)}
      onBlur={composeEventHandlers(onBlur, handleBlur)}
      onDragStart={composeEventHandlers(onDragStart, dragHandlers.onDragStart)}
      onDragOver={composeEventHandlers(onDragOver, dragHandlers.onDragOver)}
      onDragLeave={composeEventHandlers(onDragLeave, dragHandlers.onDragLeave)}
      onDrop={composeEventHandlers(onDrop, dragHandlers.onDrop)}
      onDragEnd={composeEventHandlers(onDragEnd, dragHandlers.onDragEnd)}
    >
      {hydrated
        ? rows.map((row, position) =>
            renderRow({
              ...rowValue(row.key, row.node, row.level, row.expanded, position),
              posInSet: row.posInSet,
              setSize: row.setSize,
            }),
          )
        : renderNative(index.childrenOf(null) ?? [])}
    </ul>
  );

  if (!onMove) return list;
  return (
    <>
      {list}
      <VisuallyHidden
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="uiify-tree-status"
        ref={statusRef}
      />
      <span hidden id={instructionsId}>
        {labels.instructions}
      </span>
    </>
  );
}
Tree.displayName = "Tree";

/** One row: must be what the `Tree` render function returns, with `id={item.id}`. */
export function TreeItem(props: TreeItemProps): ReactElement | null {
  const row = use(RowContext);
  const { id: _id, href, movable = true, children, className, style, ref, ...itemProps } = props;
  if (!row) return null;
  const { key, level, hasChildren, expanded, disabled } = row;
  const content = (
    <RowContext value={href === undefined ? row : { ...row, href }}>{children}</RowContext>
  );
  const marks = {
    "data-key": key,
    "data-selected": row.selected ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
  };
  const levelStyle = { "--uiify-tree-level": level } as CSSProperties;
  const rowClass = cn("uiify-tree-item", className);

  if (row.native) {
    const own = { ...marks, ...itemProps, className: rowClass, style, ref };
    const details = (summary: ReactNode) => (
      <NativeDetailsRoot defaultOpen={expanded} disabled={disabled} suppressHydrationWarning>
        {summary}
        <ul className="uiify-tree-group">{row.nested}</ul>
      </NativeDetailsRoot>
    );
    return (
      <li data-level={level} style={levelStyle}>
        {!hasChildren || href !== undefined ? createElement("div", own, content) : null}
        {hasChildren
          ? details(
              href === undefined ? (
                <NativeDetailsSummary disabled={disabled} {...(own as NativeDetailsSummaryProps)}>
                  {content}
                </NativeDetailsSummary>
              ) : (
                <NativeDetailsSummary
                  disabled={disabled}
                  aria-label={formatLabel(row.labels.expandLink, { name: row.node.textValue })}
                  className="uiify-tree-item-indicator"
                />
              ),
            )
          : null}
      </li>
    );
  }

  const draggable = row.reorder && movable && !disabled;
  const hasMetadata = Children.toArray(children).some(
    (child) => isValidElement(child) && child.type === TreeItemMetadata,
  );
  const describedBy = cn(draggable && row.instructionsId, hasMetadata && row.metadataId);
  return createElement(
    "li",
    {
      role: "treeitem",
      "aria-level": level,
      "aria-setsize": row.setSize,
      "aria-posinset": row.posInSet,
      "aria-expanded": hasChildren ? expanded : undefined,
      "aria-selected": row.selectable ? row.selected : undefined,
      "aria-disabled": disabled || undefined,
      "aria-labelledby": row.labelId,
      "aria-describedby": describedBy,
      tabIndex: row.tabStop ? 0 : -1,
      draggable: draggable || undefined,
      "data-level": level,
      "data-state": hasChildren ? (expanded ? "open" : "closed") : undefined,
      ...marks,
      ...itemProps,
      className: rowClass,
      style: { ...levelStyle, ...style },
      ref,
    },
    content,
  );
}
TreeItem.displayName = "TreeItem";

/** Chevron box (`aria-hidden`); a click toggles the branch without selecting. */
export function TreeItemIndicator(props: TreeItemIndicatorProps): ReactElement | null {
  const row = use(RowContext);
  // Before hydration a link branch toggles with the summary beside its link: this box stays empty.
  const empty = row?.native && row.hasChildren && row.href !== undefined;
  return (
    <span
      aria-hidden="true"
      {...props}
      {...(empty ? { children: null } : {})}
      className={cn("uiify-tree-item-indicator", props.className)}
    />
  );
}
TreeItemIndicator.displayName = "TreeItemIndicator";

/** The row's name: a `span`, or an `a href` on a link row (`as` takes a router `Link`). */
export function TreeItemLabel<TAs extends ElementType = "span">(
  props: TreeItemLabelProps<TAs>,
): ReactElement {
  const { as, ...labelProps } = props as TreeItemLabelProps<"span">;
  const row = use(RowContext);
  const href = row?.href;
  return createElement(as ?? (href === undefined ? "span" : "a"), {
    id: row && !row.native ? row.labelId : undefined,
    ...(href === undefined ? {} : { href }),
    // After hydration the row takes focus and drags; its link does neither.
    ...(href !== undefined && row && !row.native ? { tabIndex: -1, draggable: false } : {}),
    ...labelProps,
    className: cn("uiify-tree-item-label", labelProps.className),
  });
}
TreeItemLabel.displayName = "TreeItemLabel";

/** Secondary text: describes the row, not part of its name. */
export function TreeItemMetadata(props: TreeItemMetadataProps): ReactElement {
  const row = use(RowContext);
  return (
    <span
      id={row && !row.native ? row.metadataId : undefined}
      {...props}
      className={cn("uiify-tree-item-metadata", props.className)}
    />
  );
}
TreeItemMetadata.displayName = "TreeItemMetadata";
