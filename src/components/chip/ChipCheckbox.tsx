// A toggle chip over the shared native checkbox; see Chip.tsx for the research attribution.
import type { ReactElement } from "react";
import { NativeCheckControl } from "../internal/native-check-control/NativeCheckControl.js";
import type { NativeCheckControlIdentity } from "../internal/native-check-control/types.js";
import type { ChipCheckboxProps } from "./types.js";

const IDENTITY: NativeCheckControlIdentity = { label: "uiify-chip", control: "uiify-chip-control" };

/** A native checkbox in a chip-shaped label: it toggles and submits without JavaScript. */
export function ChipCheckbox({
  size,
  variant,
  slotProps,
  ...props
}: ChipCheckboxProps): ReactElement {
  return (
    <NativeCheckControl
      {...props}
      identity={IDENTITY}
      slotProps={{
        ...slotProps,
        label: {
          ...(size !== undefined ? { "data-size": size } : {}),
          ...(variant !== undefined && variant !== "default" ? { "data-variant": variant } : {}),
          ...slotProps?.label,
        },
      }}
    />
  );
}
ChipCheckbox.displayName = "ChipCheckbox";
