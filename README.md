# Todo Desktop

Windows desktop todo app built with Tauri, React, SQLite, local reminders, optional floating mode, and personal sync.

## Development

Install frontend dependencies:

```powershell
cd /d E:\Todo
npm install
```

Install sync service dependencies:

```powershell
cd /d E:\Todo\server
npm install
```

Run the sync service:

```powershell
cd /d E:\Todo\server
$env:SYNC_TOKEN="dev-personal-token"
npm run dev
```

Run the desktop app:

```powershell
cd /d E:\Todo
npm run tauri dev
```

Run tests:

```powershell
cd /d E:\Todo
npm test
npm run build
npm run e2e
cd /d E:\Todo\server
npm run build
cd /d E:\Todo
cmd /c '"C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\Common7\Tools\VsDevCmd.bat" -arch=x64 && cargo check --manifest-path src-tauri/Cargo.toml'
```

## Windows Rust Notes

Tauri uses the Windows MSVC toolchain. If `cargo check` cannot find `link.exe`, install Visual Studio Build Tools with the C++ workload, then run Rust commands from a Visual Studio Developer Command Prompt or load `VsDevCmd.bat` first.

## Current State

As of 2026-05-05, the app is a runnable scaffold. The UI uses `InMemoryLocalStore`, so tasks are not persisted after restart yet. The sync service exposes token-protected `GET /changes` and `POST /changes` backed by `server/.data/sync-records.json`. The next implementation step is replacing the in-memory store with SQLite-backed persistence through `tauri-plugin-sql`.
