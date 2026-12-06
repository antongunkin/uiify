// Implementation informed by studying: React Aria ColorField, Ark UI/zag-js ColorPicker, Mantine ColorInput, react-colorful HexColorInput, Ant Design ColorPicker — behavior notes only; all code independently written, see NOTICE.
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
} from "react";
import { useEventCallback, useMergedRefs } from "@gunkin/uiify/hooks";
import { cn } from "../../core/class-names.js";
import { composeEventHandlers } from "@gunkin/uiify/core/compose-event-handlers";
import { isComposingKeyEvent } from "@gunkin/uiify/core/ime";
import { mergeRepeatedSlotProps } from "../../core/slot-props.js";
import type { SlotProps } from "../../core/slot-props.js";
import { Field, FieldDescription, FieldError, FieldLabel } from "../field/index.js";
import type { ColorPickerLabels, ColorPickerProps } from "./types.js";
import { isInvalidColor, isSafeColorText, isValidColor } from "./valid-color.js";

export const DEFAULT_COLOR_PICKER_LABELS: ColorPickerLabels = {
  picker: "color picker",
  invalid: "Enter a CSS color, such as #2563eb or oklch(0.55 0.2 30)",
};

function joinIds(...ids: Array<string | undefined>): string | undefined {
  return ids.filter(Boolean).join(" ") || undefined;
}

/** What the engine makes of `color` for a native color field with the same `alpha`/`colorspace`. */
function convertForNative(native: HTMLInputElement, color: string): string {
  const probe = native.cloneNode() as HTMLInputElement;
  probe.value = color;
  return probe.value;
}

export function ColorPicker(props: ColorPickerProps): ReactElement {
  const {
    alpha = false,
    className,
    colorSpace,
    defaultValue = "#2563eb",
    description,
    disabled = false,
    editable = false,
    id,
    label,
    labels,
    onChange,
    onValueChange,
    ref,
    slotProps,
    style,
    value,
    ...nativeProps
  } = props;
  const ariaInvalid = props["aria-invalid"];
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = `${inputId}-label`;
  const pickerId = `${inputId}-picker`;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const text = { ...DEFAULT_COLOR_PICKER_LABELS, ...labels };
  const textRef = useRef<HTMLInputElement>(null);
  const nativeInputRef = useRef<HTMLInputElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const committed = value ?? uncontrolledValue;
  const [firstCommitted] = useState(committed);
  const [draft, setDraft] = useState(committed);
  const [touched, setTouched] = useState(false);
  const [seenValue, setSeenValue] = useState(value);
  const rootDataProps: Record<string, unknown> = {};
  const nativeInputProps: Record<string, unknown> = {};

  for (const [name, propValue] of Object.entries(nativeProps)) {
    if (name.startsWith("data-")) rootDataProps[name] = propValue;
    else nativeInputProps[name] = propValue;
  }

  // R6: an outside value replaces the draft, unless it only echoes what was just typed.
  if (value !== undefined && value !== seenValue) {
    setSeenValue(value);
    if (value !== draft.trim()) {
      setDraft(value);
      setTouched(false);
    }
  }

  const hasDescription =
    description !== null &&
    description !== undefined &&
    description !== false &&
    description !== "";
  const draftInvalid = editable && isInvalidColor(draft);
  const showError = draftInvalid && touched;
  const consumerInvalid =
    (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== "false") ||
    rootDataProps["data-invalid"] === true ||
    rootDataProps["data-invalid"] === "" ||
    rootDataProps["data-invalid"] === "true";
  const invalid = consumerInvalid || showError;
  const required = Boolean(nativeInputProps.required);
  const readOnly = Boolean(nativeInputProps.readOnly);
  const describedBy = joinIds(
    hasDescription ? descriptionId : undefined,
    showError ? errorId : undefined,
    nativeInputProps["aria-describedby"] as string | undefined,
  );
  const { list, ...textOnlyProps } = nativeInputProps;
  const commonProps = { ...nativeInputProps, "aria-describedby": describedBy, onChange };

  const fieldProps = mergeRepeatedSlotProps<SlotProps<"div">>(
    { ...rootDataProps, className, style },
    slotProps?.field,
  );
  const labelProps = slotProps?.label;
  const surfaceProps = slotProps?.surface;
  // Editable: every native prop, `ref` and `onChange` belong to the text field, the one form control.
  const controlProps = editable
    ? mergeRepeatedSlotProps<SlotProps<"input">>(
        { ...textOnlyProps, "aria-describedby": describedBy, onChange },
        slotProps?.control,
      )
    : (slotProps?.control ?? {});
  const inputProps = mergeRepeatedSlotProps<SlotProps<"input">>(
    editable
      ? {
          list: list as string | undefined,
          "aria-describedby": hasDescription ? descriptionId : undefined,
        }
      : commonProps,
    slotProps?.input,
  );
  const mergedControlRef = useMergedRefs(editable ? ref : undefined, controlProps.ref, textRef);
  const mergedInputRef = useMergedRefs(editable ? undefined : ref, inputProps.ref, nativeInputRef);

  // Native field: only a color the engine can read is assigned (an invalid text would become black).
  const assignNative = (color: string) => {
    if (nativeInputRef.current && color !== "" && isValidColor(color)) {
      nativeInputRef.current.value = color;
    }
  };
  const commit = (next: string) => {
    if (value === undefined) setUncontrolledValue(next);
    onValueChange?.(next);
  };
  // R1: text typed (or adopted); only a valid color or "" is committed.
  const typeText = useEventCallback((typed: string) => {
    setDraft(typed);
    const trimmed = typed.trim();
    if (trimmed !== committed && (trimmed === "" || isValidColor(trimmed))) commit(trimmed);
  });
  // R5: a color picked with the native field.
  const pick = useEventCallback((picked: string) => {
    setDraft(picked);
    setTouched(false);
    commit(picked);
  });
  const adopt = useEventCallback(() => {
    const textField = textRef.current;
    const native = nativeInputRef.current;
    if (!textField || !native) return;
    if (textField.value !== draft) typeText(textField.value);
    else if (native.value !== convertForNative(native, committed)) pick(native.value);
  });
  const resetFields = useEventCallback(() => {
    setDraft(value ?? defaultValue);
    setUncontrolledValue(defaultValue);
    setTouched(false);
    assignNative(value ?? defaultValue);
  });
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposingKeyEvent(event)) return;
    if (event.key === "Enter") setTouched(true);
    else if (event.key === "Escape" && draft !== committed) {
      setDraft(committed);
      setTouched(false);
      event.preventDefault();
    }
  };

  // One pass after commit. R7 first (typed or picked before hydration), once per instance that
  // mounted editable, even under StrictMode. Later the uncontrolled native field is assigned when
  // `committed` changes (and when it is freshly mounted by switching `editable` on).
  const adopted = useRef(!editable);
  const syncedValue = useRef(editable ? committed : undefined);
  useEffect(() => {
    if (!editable) {
      syncedValue.current = undefined;
      return;
    }
    if (!adopted.current) {
      adopted.current = true;
      adopt();
    } else if (syncedValue.current !== committed) assignNative(committed);
    syncedValue.current = committed;
    textRef.current?.setCustomValidity(draftInvalid ? text.invalid : "");
  });

  // R9: a form reset restores the text field's attribute; the native field follows in the next task.
  useEffect(() => {
    const form = editable ? textRef.current?.form : null;
    if (!form) return;
    const onReset = (event: Event) => {
      setTimeout(() => {
        if (!event.defaultPrevented) resetFields();
      }, 0);
    };
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [editable, resetFields]);

  // R10: a stored value the scan rejects paints nothing; the scan gives the same answer on the server.
  const swatch = editable && !isSafeColorText(committed) ? undefined : committed;
  const controlStyle =
    swatch === undefined ? undefined : ({ "--uiify-color-picker-value": swatch } as CSSProperties);
  const openNativePicker = useEventCallback((event: { preventDefault: () => void }) => {
    event.preventDefault();
    nativeInputRef.current?.click();
  });

  return (
    <Field
      data-disabled={disabled ? "" : undefined}
      data-editable={editable ? "" : undefined}
      data-required={required ? "" : undefined}
      invalid={invalid}
      {...fieldProps}
      className={cn("uiify-color-picker", fieldProps.className)}
    >
      <FieldLabel
        disabled={disabled}
        htmlFor={inputId}
        id={labelId}
        required={required}
        {...labelProps}
        className={cn("uiify-color-picker-label", labelProps?.className)}
        onClick={
          editable
            ? labelProps?.onClick
            : composeEventHandlers(labelProps?.onClick, openNativePicker)
        }
      >
        {label}
      </FieldLabel>
      <div
        data-value={committed}
        {...surfaceProps}
        className={cn("uiify-color-picker-surface", surfaceProps?.className)}
        style={{ ...controlStyle, ...surfaceProps?.style }}
      >
        <input
          aria-invalid={invalid || undefined}
          data-disabled={disabled ? "" : undefined}
          data-invalid={invalid ? "" : undefined}
          data-required={required ? "" : undefined}
          disabled={disabled || undefined}
          type="text"
          value={editable ? draft : committed}
          {...(editable
            ? { autoCapitalize: "off", autoComplete: "off", id: inputId, spellCheck: false }
            : {
                "aria-hidden": true,
                readOnly: true,
                required: required || undefined,
                tabIndex: -1,
              })}
          {...controlProps}
          className={cn("uiify-input uiify-color-picker-control", controlProps.className)}
          {...(editable
            ? {
                ref: mergedControlRef,
                onBlur: composeEventHandlers(controlProps.onBlur, () => {
                  setTouched(true);
                  if (!isInvalidColor(draft)) setDraft(committed);
                }),
                onChange: composeEventHandlers(controlProps.onChange, (event) =>
                  typeText(event.currentTarget.value),
                ),
                onInvalid: composeEventHandlers(controlProps.onInvalid, () => setTouched(true)),
                onKeyDown: composeEventHandlers(controlProps.onKeyDown, handleKeyDown),
              }
            : undefined)}
        />
        <input
          key={editable ? "editable" : "plain"}
          type="color"
          {...(editable
            ? {
                "aria-labelledby": `${labelId} ${pickerId}`,
                defaultValue: firstCommitted,
                disabled: disabled || readOnly,
                id: `${inputId}-native`,
              }
            : {
                "aria-invalid": invalid || undefined,
                "aria-label": props["aria-label"],
                "aria-labelledby": props["aria-label"] ? undefined : labelId,
                disabled,
                id: inputId,
                required: required || undefined,
                value: committed,
              })}
          {...(alpha ? { alpha: "" } : {})}
          {...(colorSpace ? { colorspace: colorSpace } : {})}
          {...inputProps}
          className={cn("uiify-color-picker-native-input", inputProps.className)}
          ref={mergedInputRef}
          onChange={composeEventHandlers(inputProps.onChange, (event) =>
            pick(event.currentTarget.value),
          )}
        />
        {editable ? (
          <span hidden id={pickerId}>
            {text.picker}
          </span>
        ) : null}
      </div>
      {hasDescription ? (
        <FieldDescription id={descriptionId} {...slotProps?.description}>
          {description}
        </FieldDescription>
      ) : null}
      {showError ? (
        <FieldError id={errorId} {...slotProps?.error}>
          {text.invalid}
        </FieldError>
      ) : null}
    </Field>
  );
}
ColorPicker.displayName = "ColorPicker";
