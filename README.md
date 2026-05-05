# Todo Desktop

Windows desktop todo app built with Tauri, React, SQLite, local reminders, optional floating mode, and personal sync.

## Development

Install frontend dependencies:

```powershell
npm install
```

Install sync service dependencies:

```powershell
cd server
npm install
```

Run the sync service:

```powershell
cd server
$env:SYNC_TOKEN="dev-personal-token"
npm run dev
```

Run the desktop app:

```powershell
cd E:\Todo
npm run tauri dev
```

Run tests:

```powershell
npm test
npm run build
cd server
npm run build
```

## Windows Rust Notes

Tauri uses the Windows MSVC toolchain. If `cargo check` cannot find `link.exe`, install Visual Studio Build Tools with the C++ workload, then run Rust commands from a Visual Studio Developer Command Prompt or load `VsDevCmd.bat` first.
