import { describe, expect, it } from "vitest";

describe("uiify consumer entrypoints", () => {
  it("exposes the documented public subpaths", async () => {
    const [root, hooks, core, components, toggleGroupClient, segmentedControlClient] =
      await Promise.all([
        import("@gunkin/uiify"),
        import("@gunkin/uiify/hooks"),
        import("@gunkin/uiify/core"),
        import("@gunkin/uiify/components/virtual-scroll"),
        import("@gunkin/uiify/components/toggle-group/client"),
        import("@gunkin/uiify/components/segmented-control/client"),
      ]);

    const aspectRatio = await import("@gunkin/uiify/components/aspect-ratio");
    expect(root.AspectRatio).toBe(aspectRatio.AspectRatio);
    const scroller = await import("@gunkin/uiify/components/scroller");
    const scrollerClient = await import("@gunkin/uiify/components/scroller/client");
    expect(root.Scroller).toBe(scroller.Scroller);
    expect(scrollerClient.ScrollerClient).toBeDefined();
    expect(root.Button).toBeDefined();
    expect(root.Toast).toBeDefined();
    expect(root.useToast).toBeDefined();
    expect(hooks).toBeDefined();
    expect(core).toBeDefined();
    expect(components).toBeDefined();
    expect(toggleGroupClient.ToggleGroupClient).toBeDefined();
    expect(segmentedControlClient.SegmentedControlClient).toBeDefined();
  }, 30_000);
});
