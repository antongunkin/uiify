import { act, fireEvent, render, screen } from "@testing-library/react";
import { type ComponentProps, createRef } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// jsdom does not implement the Popover API at all (no showPopover/hidePopover,
// and `.matches(":popover-open")` always reports false) — stub it the same
// way components/enhance/invoker-fallback.test.ts does for the same reason,
// so the wiring (does showPopover get called when the content opens?) is
// actually observable instead of silently swallowed by the try/catch that
// protects against a disconnected node in real browsers.
const showPopover = vi.fn();
const hidePopover = vi.fn();

beforeAll(() => {
  for (const [name, value] of [
    ["showPopover", showPopover],
    ["hidePopover", hidePopover],
  ] as const) {
    Object.defineProperty(HTMLElement.prototype, name, { configurable: true, value });
  }
});

async function loadClientTooltip() {
  return import("./Tooltip.js");
}

describe("Tooltip", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    showPopover.mockClear();
    hidePopover.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("forwards native props, classes, styles, and refs through its public DOM parts", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();

    render(
      <ClientTooltipProvider>
        <ClientTooltip>
          <ClientTooltipTrigger
            className="custom-trigger"
            data-testid="tooltip-trigger"
            style={{ color: "red" }}
            ref={triggerRef}
          >
            Help
          </ClientTooltipTrigger>
          <ClientTooltipContent
            className="custom-content"
            data-testid="tooltip-content"
            style={{ color: "blue" }}
            ref={contentRef}
          >
            Hint
          </ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );

    const trigger = screen.getByTestId("tooltip-trigger");
    const content = screen.getByTestId("tooltip-content");
    expect(trigger.className).toContain("uiify-button custom-trigger");
    expect(trigger.style.color).toBe("red");
    expect(triggerRef.current).toBe(trigger);
    expect(content.className).toContain("custom-content");
    expect(content.style.color).toBe("blue");
    expect(contentRef.current).toBe(content);
  });

  it("opens after delayDuration on hover and immediately on focus", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();

    render(
      <ClientTooltipProvider delayDuration={300}>
        <ClientTooltip>
          <ClientTooltipTrigger>Help</ClientTooltipTrigger>
          <ClientTooltipContent>Hint</ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Help" });
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("data-state")).toBe("closed");

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("data-state")).toBe("open");
    expect(trigger.getAttribute("aria-describedby")).toBe(
      screen.getByRole("tooltip", { hidden: true }).id,
    );

    fireEvent.blur(trigger);
    fireEvent.focus(trigger);
    expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("data-state")).toBe("open");
  });

  it("opens the second tooltip immediately within skipDelayDuration", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();

    render(
      <ClientTooltipProvider delayDuration={300} skipDelayDuration={300}>
        <ClientTooltip>
          <ClientTooltipTrigger>First</ClientTooltipTrigger>
          <ClientTooltipContent>First hint</ClientTooltipContent>
        </ClientTooltip>
        <ClientTooltip>
          <ClientTooltipTrigger>Second</ClientTooltipTrigger>
          <ClientTooltipContent>Second hint</ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );

    fireEvent.pointerEnter(screen.getByRole("button", { name: "First" }), {
      pointerType: "mouse",
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    act(() => {
      fireEvent.pointerLeave(screen.getByRole("button", { name: "First" }), {
        pointerType: "mouse",
      });
    });
    act(() => {
      vi.advanceTimersByTime(100);
    });

    act(() => {
      fireEvent.pointerEnter(screen.getByRole("button", { name: "Second" }), {
        pointerType: "mouse",
      });
    });
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(screen.getByText("Second hint").getAttribute("data-state")).toBe("open");
  });

  it("keeps the tooltip open while moving from trigger to content", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();

    render(
      <ClientTooltipProvider delayDuration={0}>
        <ClientTooltip>
          <ClientTooltipTrigger>Help</ClientTooltipTrigger>
          <ClientTooltipContent>Hint</ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Help" });
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    act(() => {
      vi.advanceTimersByTime(0);
    });

    const tooltip = screen.getByRole("tooltip", { hidden: true });
    fireEvent.pointerLeave(trigger, { pointerType: "mouse" });
    act(() => {
      fireEvent.pointerEnter(tooltip, { pointerType: "mouse" });
    });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(tooltip.getAttribute("data-state")).toBe("open");
  });

  it("closes after the grace period when the pointer leaves the trigger and never enters the content", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();

    render(
      <ClientTooltipProvider delayDuration={0}>
        <ClientTooltip>
          <ClientTooltipTrigger>Help</ClientTooltipTrigger>
          <ClientTooltipContent>Hint</ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Help" });
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    act(() => {
      vi.advanceTimersByTime(0);
    });

    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip.getAttribute("data-state")).toBe("open");
    fireEvent.pointerLeave(trigger, { pointerType: "mouse" });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(tooltip.getAttribute("data-state")).toBe("closed");
  });

  it("closes on Escape and does not expose a tab stop on content", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();

    render(
      <ClientTooltipProvider delayDuration={0}>
        <ClientTooltip defaultOpen>
          <ClientTooltipTrigger>Help</ClientTooltipTrigger>
          <ClientTooltipContent>Hint</ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );

    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip.getAttribute("tabindex")).toBeNull();

    fireEvent.keyDown(screen.getByRole("button", { name: "Help" }), { key: "Escape" });
    expect(tooltip.getAttribute("data-state")).toBe("closed");
  });

  it("invokes a consumer trigger handler exactly once", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();

    const onPointerEnter = vi.fn();
    render(
      <ClientTooltipProvider delayDuration={0}>
        <ClientTooltip>
          <ClientTooltipTrigger onPointerEnter={onPointerEnter}>Help</ClientTooltipTrigger>
          <ClientTooltipContent>Hint</ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );

    fireEvent.pointerEnter(screen.getByRole("button", { name: "Help" }), {
      pointerType: "mouse",
    });
    expect(onPointerEnter).toHaveBeenCalledTimes(1);
  });

  it("calls showPopover when the content opens", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();

    render(
      <ClientTooltipProvider delayDuration={0}>
        <ClientTooltip>
          <ClientTooltipTrigger>Help</ClientTooltipTrigger>
          <ClientTooltipContent>Hint</ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );

    expect(showPopover).not.toHaveBeenCalled();
    fireEvent.pointerEnter(screen.getByRole("button", { name: "Help" }), {
      pointerType: "mouse",
    });
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(showPopover).toHaveBeenCalledTimes(1);
  });

  it("carries popover='manual' on the content regardless of open state", async () => {
    const {
      Tooltip: ClientTooltip,
      TooltipContent: ClientTooltipContent,
      TooltipProvider: ClientTooltipProvider,
      TooltipTrigger: ClientTooltipTrigger,
    } = await loadClientTooltip();

    render(
      <ClientTooltipProvider>
        <ClientTooltip>
          <ClientTooltipTrigger>Help</ClientTooltipTrigger>
          <ClientTooltipContent>Hint</ClientTooltipContent>
        </ClientTooltip>
      </ClientTooltipProvider>,
    );
    expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("popover")).toBe("manual");
  });

  describe("client variant (Tooltip.tsx) props ownership", () => {
    it("lets the consumer override TooltipTrigger data-anchor", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip>
            <ClientTooltipTrigger data-anchor="consumer-anchor">Help</ClientTooltipTrigger>
            <ClientTooltipContent>Hint</ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      const trigger = screen.getByRole("button", { name: "Help" });
      expect(trigger.getAttribute("data-anchor")).toBeTruthy();
      expect(trigger.getAttribute("data-anchor")).toBe("consumer-anchor");
    });

    it("lets the consumer override TooltipTrigger ARIA and type", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip defaultOpen>
            <ClientTooltipTrigger type="submit" aria-describedby="consumer-describedby">
              Help
            </ClientTooltipTrigger>
            <ClientTooltipContent>Hint</ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      const trigger = screen.getByRole("button", { name: "Help" });
      expect(trigger.getAttribute("type")).toBe("submit");
      expect(trigger.getAttribute("aria-describedby")).toBe("consumer-describedby");
    });

    it("lets a consumer onPointerEnter veto the open intent on the trigger (policy #5)", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider delayDuration={0}>
          <ClientTooltip>
            <ClientTooltipTrigger onPointerEnter={(event) => event.preventDefault()}>
              Help
            </ClientTooltipTrigger>
            <ClientTooltipContent>Hint</ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      fireEvent.pointerEnter(screen.getByRole("button", { name: "Help" }), {
        pointerType: "mouse",
      });
      act(() => {
        vi.advanceTimersByTime(0);
      });
      expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("data-state")).toBe(
        "closed",
      );
    });

    it("lets a consumer onFocus veto the open intent on the trigger (policy #5)", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip>
            <ClientTooltipTrigger onFocus={(event) => event.preventDefault()}>
              Help
            </ClientTooltipTrigger>
            <ClientTooltipContent>Hint</ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      fireEvent.focus(screen.getByRole("button", { name: "Help" }));
      expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("data-state")).toBe(
        "closed",
      );
    });

    it("lets a consumer onKeyDown veto Escape-close on the trigger (policy #5)", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip defaultOpen>
            <ClientTooltipTrigger onKeyDown={(event) => event.preventDefault()}>
              Help
            </ClientTooltipTrigger>
            <ClientTooltipContent>Hint</ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      fireEvent.keyDown(screen.getByRole("button", { name: "Help" }), { key: "Escape" });
      expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("data-state")).toBe("open");
    });

    it("lets the consumer override TooltipContent positioning", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip defaultOpen>
            <ClientTooltipTrigger>Help</ClientTooltipTrigger>
            <ClientTooltipContent
              align="end"
              side="top"
              data-align="consumer-align"
              data-side="consumer-side"
              data-anchor="consumer-anchor"
              data-positioning="consumer-positioning"
            >
              Hint
            </ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      const tooltip = screen.getByRole("tooltip", { hidden: true });
      expect(tooltip.getAttribute("data-align")).toBe("consumer-align");
      expect(tooltip.getAttribute("data-side")).toBe("consumer-side");
      expect(tooltip.getAttribute("data-positioning")).toBe("consumer-positioning");
      expect(tooltip.getAttribute("data-anchor")).toBe("consumer-anchor");
    });

    it("lets the consumer override TooltipContent popover, role and state", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip>
            <ClientTooltipTrigger>Help</ClientTooltipTrigger>
            <ClientTooltipContent popover="auto" role="note" data-state="consumer-state">
              Hint
            </ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      const tooltip = screen.getByRole("note", { hidden: true });
      expect(tooltip.getAttribute("popover")).toBe("auto");
      expect(tooltip.getAttribute("role")).toBe("note");
      expect(tooltip.getAttribute("data-state")).toBe("consumer-state");
    });

    it("lets a consumer onPointerLeave veto the close intent on the content (policy #5)", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip defaultOpen>
            <ClientTooltipTrigger>Help</ClientTooltipTrigger>
            <ClientTooltipContent onPointerLeave={(event) => event.preventDefault()}>
              Hint
            </ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      fireEvent.pointerLeave(screen.getByRole("tooltip", { hidden: true }), {
        pointerType: "mouse",
      });
      expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("data-state")).toBe("open");
    });

    it("prefers a consumer-supplied non-empty id on TooltipContent over the generated one", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip defaultOpen>
            <ClientTooltipTrigger>Help</ClientTooltipTrigger>
            <ClientTooltipContent id="consumer-tooltip-id">Hint</ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      expect(screen.getByRole("tooltip", { hidden: true }).id).toBe("consumer-tooltip-id");
    });

    it("preserves an empty consumer TooltipContent id", async () => {
      const {
        Tooltip: ClientTooltip,
        TooltipContent: ClientTooltipContent,
        TooltipProvider: ClientTooltipProvider,
        TooltipTrigger: ClientTooltipTrigger,
      } = await loadClientTooltip();
      render(
        <ClientTooltipProvider>
          <ClientTooltip defaultOpen>
            <ClientTooltipTrigger>Help</ClientTooltipTrigger>
            <ClientTooltipContent id="">Hint</ClientTooltipContent>
          </ClientTooltip>
        </ClientTooltipProvider>,
      );
      const tooltip = screen.getByRole("tooltip", { hidden: true });
      expect(tooltip.id).toBe("");
    });
  });

  it("hands its Button skin to a render callback, which an element with its own look drops", async () => {
    const { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } = await loadClientTooltip();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={(props) => <button {...(props as ComponentProps<"button">)}>Plain</button>}
          />
          <TooltipContent>Plain tip</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            className="own-row"
            render={({ className: _button, ...props }) => (
              <button {...(props as ComponentProps<"button">)} className="sidebar-row">
                Row
              </button>
            )}
          />
          <TooltipContent>Row tip</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    expect(screen.getByRole("button", { name: "Plain" }).classList.contains("uiify-button")).toBe(
      true,
    );
    const row = screen.getByRole("button", { name: "Row" });
    expect(row.className).toBe("sidebar-row");
    // Behaviour still comes through the props: hover opens the tip.
    fireEvent.pointerEnter(row, { pointerType: "mouse" });
    await act(async () => {
      vi.runAllTimers();
    });
    expect(row.getAttribute("aria-describedby")).toBeTruthy();
  });
});
