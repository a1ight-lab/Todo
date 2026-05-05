import { describe, expect, it, vi } from "vitest";
import { createWindowController } from "../../src/window/windowController";

describe("window controller", () => {
  it("keeps normal mode non-topmost", async () => {
    const invoke = vi.fn().mockResolvedValue(undefined);
    const controller = createWindowController(invoke);

    await controller.applyMode({ floating: false, alwaysOnTop: true, opacity: 0.8, hideOnBlur: true });

    expect(invoke).toHaveBeenCalledWith("set_window_mode", {
      mode: { floating: false, alwaysOnTop: false, opacity: 1, hideOnBlur: false }
    });
  });

  it("allows always-on-top only in floating mode", async () => {
    const invoke = vi.fn().mockResolvedValue(undefined);
    const controller = createWindowController(invoke);

    await controller.applyMode({ floating: true, alwaysOnTop: true, opacity: 0.7, hideOnBlur: true });

    expect(invoke).toHaveBeenCalledWith("set_window_mode", {
      mode: { floating: true, alwaysOnTop: true, opacity: 0.7, hideOnBlur: true }
    });
  });
});
