# Todo Desktop Runbook

## Prerequisites

- Node.js and npm.
- Rust through rustup.
- Visual Studio Build Tools 2022 with the C++ workload.
- Chromium installed through Playwright for e2e tests.

## Install

```powershell
cd /d E:\Todo
npm install
cd /d E:\Todo\server
npm install
cd /d E:\Todo
npx playwright install chromium
```

## Start Desktop App

```powershell
cd /d E:\Todo
npm run tauri dev
```

If npm reports `ENOENT` for `C:\Users\1\package.json`, the command was run from the wrong directory. Run `cd /d E:\Todo` first.

## Start Sync Service

```powershell
cd /d E:\Todo\server
$env:SYNC_TOKEN="dev-personal-token"
npm run dev
```

Endpoints:

- `GET /changes`
- `POST /changes`

Both require:

```http
Authorization: Bearer <SYNC_TOKEN>
```

## Verify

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

## Troubleshooting

- `npm` cannot find `package.json`: switch to `E:\Todo`.
- `cargo check` cannot find `link.exe`: load `VsDevCmd.bat` or use a Visual Studio Developer Command Prompt.
- Vitest tries to run Playwright specs: `vite.config.ts` must exclude `tests/ui/**`.
- Tauri build complains about `icons/icon.ico`: keep `src-tauri/icons/icon.ico` checked in.
