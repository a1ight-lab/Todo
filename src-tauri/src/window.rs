use serde::Deserialize;
use tauri::Window;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowMode {
    pub floating: bool,
    pub always_on_top: bool,
    pub opacity: f64,
    pub hide_on_blur: bool,
}

pub fn apply_window_mode(window: &Window, mode: WindowMode) -> Result<(), String> {
    window
        .set_always_on_top(mode.floating && mode.always_on_top)
        .map_err(|error| error.to_string())?;
    window
        .set_opacity(mode.opacity)
        .map_err(|error| error.to_string())?;

    if mode.floating {
        window
            .set_size(tauri::Size::Logical(tauri::LogicalSize::new(380.0, 520.0)))
            .map_err(|error| error.to_string())?;
    } else {
        window
            .set_size(tauri::Size::Logical(tauri::LogicalSize::new(1100.0, 760.0)))
            .map_err(|error| error.to_string())?;
    }

    let _hide_on_blur = mode.hide_on_blur;
    Ok(())
}
