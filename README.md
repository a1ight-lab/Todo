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

## Current Environment Note

The initial scaffold was created in an environment where `npm` and Rust `cargo` were not installed. After installing Node.js/npm and Rust, run the commands above to generate lockfiles and verify the app.
