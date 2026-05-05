# Todo Desktop Agent Guide

## Project Shape

- Windows desktop app scaffold built with Tauri 2, React, TypeScript, Vite, and Rust.
- Personal sync service lives in `server/` and uses a token-protected HTTP API.
- Current desktop UI still uses `InMemoryLocalStore`; SQLite schema strings exist in `src/store/queries.ts`, but SQLite persistence is not wired into the UI yet.
- Window behavior rule: normal mode must remain non-topmost. `src/window/windowController.ts` enforces `alwaysOnTop: false` unless floating mode is enabled.
- Rust native window command is in `src-tauri/src/window.rs`. It applies always-on-top and window size; opacity is accepted as a setting but not applied natively.

## Commands

Run from `E:\Todo` unless noted:

```powershell
npm test
npm run build
npm run e2e
cd /d E:\Todo\server
npm run build
cd /d E:\Todo
cmd /c '"C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\Common7\Tools\VsDevCmd.bat" -arch=x64 && cargo check --manifest-path src-tauri/Cargo.toml'
```

Run the desktop app:

```powershell
cd /d E:\Todo
npm run tauri dev
```

Run the sync service:

```powershell
cd /d E:\Todo\server
$env:SYNC_TOKEN="dev-personal-token"
npm run dev
```

## Environment

- Node.js/npm and Rust are installed on this machine as of 2026-05-05.
- Rust uses the MSVC target. Load `VsDevCmd.bat` or use a Visual Studio Developer Command Prompt before `cargo check` if `link.exe` is not on PATH.
- `SYNC_TOKEN` controls sync service authorization. If unset, `server/src/index.ts` defaults to `dev-personal-token`.
- `PORT` defaults to `8787`.
- `SYNC_FILE` defaults to `server/.data/sync-records.json` when running inside `server/`.

## Next Work

1. Replace `InMemoryLocalStore` with a SQLite-backed store using `tauri-plugin-sql`.
2. Wire `TaskDetailPanel` to real selected-task editing.
3. Connect settings UI to `WindowController`.
4. Connect desktop sync settings to `createSyncClient`.
