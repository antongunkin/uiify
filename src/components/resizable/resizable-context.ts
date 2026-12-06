"use client";

import { createPartContext } from "@gunkin/uiify/core";
import type { ResizableGroupContextValue } from "./types.js";

export const [ResizableGroupProvider, useResizableGroupContext] =
  createPartContext<ResizableGroupContextValue>("Resizable", "PanelGroup");
