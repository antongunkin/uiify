import { defineRecipe } from "../define.js";

export const datePicker = defineRecipe("date-picker", {
  base: {
    root: "block w-full min-w-48 max-w-field box-border py-0 px-control-x border border-input rounded-control bg-card text-foreground transition-colors focus-visible:border-primary focus-visible:outline-none data-[invalid]:border-destructive user-invalid:border-destructive data-[invalid]:focus-visible:border-destructive disabled:opacity-50 disabled:cursor-not-allowed",
  },
});
