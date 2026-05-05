# Todo Desktop Handoff

Date: 2026-05-05

## Completed

- Created a Tauri 2 + React + TypeScript desktop app scaffold.
- Added task/list/substep domain types and tests.
- Added an in-memory local store contract and SQL schema strings.
- Added the main desktop UI shell: sidebar, task list, detail panel, settings panel.
- Added window mode policy: normal mode is never always-on-top; floating mode may opt into always-on-top.
- Added reminder scheduling policy and tests.
- Added a personal sync service in `server/` with token auth and JSON storage.
- Added sync client and last-write-wins merge helper.
- Installed Node.js/npm, Rust, and Visual Studio Build Tools C++ workload on the machine.
- Added lockfiles, Playwright config, and Tauri icon required for local verification.

## Verified

The following commands passed on 2026-05-05:

```powershell
npm test
npm run build
npm run e2e
cd /d E:\Todo\server
npm run build
cd /d E:\Todo
cmd /c '"C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\Common7\Tools\VsDevCmd.bat" -arch=x64 && cargo check --manifest-path src-tauri/Cargo.toml'
```

## Known Gaps

- The app is not using SQLite persistence yet; `InMemoryLocalStore` loses tasks after restart.
- `TaskDetailPanel` is static copy and does not edit selected task fields yet.
- Settings UI is not connected to `WindowController`.
- Sync client is not wired into the desktop UI.
- Rust window command does not apply opacity natively. It accepts the setting, but only size and always-on-top are applied.
- The sync service is suitable for personal development use, not public multi-user hosting.
- `npm install` reported 5 moderate audit findings on 2026-05-05. Do not run `npm audit fix --force` blindly; review dependency impact before changing versions.

## Recommended Next Step

Implement SQLite-backed persistence behind the existing `LocalStore` interface, then switch `AppShell` from `InMemoryLocalStore` to the persistent store.
