use tauri::Window;

use crate::window::{apply_window_mode, WindowMode};

#[tauri::command]
pub fn set_window_mode(window: Window, mode: WindowMode) -> Result<(), String> {
    apply_window_mode(&window, mode)
}
