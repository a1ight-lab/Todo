import { invoke as tauriInvoke } from "@tauri-apps/api/core";

export type WindowModeInput = {
  floating: boolean;
  alwaysOnTop: boolean;
  opacity: number;
  hideOnBlur: boolean;
};

export type NativeWindowMode = WindowModeInput;

type Invoke = (command: string, args: { mode: NativeWindowMode }) => Promise<void>;

export function createWindowController(invoke: Invoke = tauriInvoke) {
  return {
    async applyMode(input: WindowModeInput): Promise<void> {
      const mode: NativeWindowMode = input.floating
        ? {
            floating: true,
            alwaysOnTop: input.alwaysOnTop,
            opacity: clampOpacity(input.opacity),
            hideOnBlur: input.hideOnBlur
          }
        : {
            floating: false,
            alwaysOnTop: false,
            opacity: 1,
            hideOnBlur: false
          };

      await invoke("set_window_mode", { mode });
    }
  };
}

function clampOpacity(value: number): number {
  return Math.min(1, Math.max(0.35, value));
}
