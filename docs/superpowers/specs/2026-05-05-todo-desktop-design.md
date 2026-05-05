# Todo Desktop Design

Date: 2026-05-05

## Goal

Build a Windows desktop todo application with daily-use functionality comparable to Microsoft To Do, while avoiding the main window behavior problem the user identified: the app must not stay above web pages or other applications by default.

The first version is a personal desktop app with local-first storage and personal cloud sync. It is not a public multi-user SaaS product.

## Product Scope

The app supports:

- Multiple lists.
- Built-in views: My Day, Important, Planned, and All Tasks.
- Task create, read, update, delete, and completion.
- Important flag.
- Due date.
- Reminder time.
- Repeating tasks.
- Substeps.
- Notes.
- Basic search.
- Offline local usage.
- Personal cloud sync across the user's devices.
- Local notification reminders.
- Settings for sync token, window behavior, and reminder preferences.

The app does not support in the first version:

- Public registration, login, or password recovery.
- Shared lists or collaboration.
- File attachments.
- AI suggestions.
- Mobile apps.
- Full calendar view.
- Manual conflict-resolution UI.

## Window Behavior

The default app window is a normal desktop window with `alwaysOnTop = false`. Web browsers and other applications can cover it normally.

The app also provides an optional floating window mode. Floating mode is never enabled by default. When the user enables it, the app can use a smaller window layout and expose these settings:

- Always on top: on or off.
- Auto-hide on focus loss: on or off.
- Opacity preference. The first compiled scaffold keeps this setting in the TypeScript window controller, but the Rust Tauri command does not apply native opacity because the current `tauri::Window` API used here does not expose `set_opacity`.

This keeps the default experience from repeating the Microsoft To Do issue while still supporting users who want a lightweight persistent task view.

## Technology Approach

Use:

- Tauri for the Windows desktop shell and system integration.
- React and TypeScript for the UI.
- SQLite for local-first persistence.
- A lightweight HTTP sync service for personal cloud sync.

Tauri is preferred over Electron because the app should stay lightweight while still having strong control over window behavior, tray behavior, shortcuts, and native notifications.

## Architecture

The desktop app is the primary client. It stores all task data locally first, so task operations continue to work while offline.

The local database stores tasks, lists, substeps, and sync metadata. Records use fields such as `updated_at`, `deleted_at`, and `sync_status` so the sync engine can detect changes and propagate deletes.

The sync service exposes a small HTTP API. The first version uses a personal sync token or fixed personal credential in local configuration instead of a full account system. The server stores task and list change records for the user's devices.

Sync uses last-write-wins conflict resolution based on update time. Deletes are soft deletes through `deleted_at`, allowing other devices to receive deletion events before old records are eventually purged.

Reminders are scheduled locally on each device. Reminder definitions are synced, but notification delivery is handled by each desktop client.

## Desktop Modules

### AppShell

Owns the primary layout: top bar, sidebar navigation, task list area, detail panel, search entry, and settings entry.

### ListSidebar

Shows built-in views and user-created lists:

- My Day.
- Important.
- Planned.
- All Tasks.
- Custom lists.

### TaskListView

Shows tasks for the active view or list. Supports adding tasks, completing tasks, deleting tasks, sorting, and filtering.

### TaskDetailPanel

Edits task details:

- Title.
- Due date.
- Reminder.
- Repeat rule.
- Substeps.
- Notes.
- List assignment.
- Important flag.

### ReminderScheduler

Reads pending reminders from SQLite, registers local notifications, and updates the reminder schedule after task changes.

### WindowController

Wraps Tauri window APIs for:

- Normal window mode.
- Floating mode.
- Always-on-top setting.
- Focus-loss hiding.
- Opacity preference at the UI/controller level; native opacity application remains a follow-up unless a supported Tauri/window-vibrancy path is added.
- Tray restore behavior.

### LocalStore

Provides typed access to SQLite. It handles persistence and local queries but does not contain UI state or sync policy.

### SyncEngine

Runs in the background. It detects local changes, uploads them to the sync service, pulls remote changes, merges them into SQLite, and updates sync status.

## Data Flow

1. The user changes a task in the React UI.
2. The UI calls a local command to write the change to SQLite.
3. After SQLite succeeds, the UI updates from local data.
4. `SyncEngine` detects the changed record and attempts upload.
5. The sync service returns accepted state and any remote changes.
6. `SyncEngine` merges remote changes into SQLite.
7. The UI refreshes from local data subscriptions or reload queries.
8. `ReminderScheduler` recalculates notifications for changed reminder data.

Network sync failures never block local task editing. They are reflected as sync status in the UI and retried later.

## Error Handling

Database failures show a clear local error and are logged for troubleshooting.

Network failures keep the app usable offline. The sync engine retries later and exposes a visible sync status.

Sync conflicts are automatically resolved with last-write-wins in the first version. The app does not interrupt the user with conflict prompts.

Reminder scheduling failures are logged and shown in settings or task detail when relevant.

## Testing Strategy

Window behavior tests:

- The default window is not always-on-top.
- A newly opened browser or other app can cover the default window.
- Floating mode only stays above other windows when the user enables always-on-top.
- Focus-loss hiding works only when enabled.

Persistence tests:

- Lists, tasks, substeps, notes, due dates, reminders, repeat rules, important flags, and soft deletes persist correctly in SQLite.
- Restarting the app restores local data.

Sync tests:

- The app works offline.
- Local changes made offline upload after network recovery.
- Remote changes from another device merge locally.
- Concurrent edits to the same record resolve by latest `updated_at`.
- Soft deletes propagate across devices.

Reminder tests:

- Reminders are restored after app restart.
- Completing or deleting a task cancels its reminder.
- Updating a reminder reschedules the notification.

UI tests:

- Task detail editing updates the visible task.
- My Day, Important, Planned, All Tasks, and custom list filters return correct tasks.
- Search returns matching tasks across lists.
- Settings persist sync and window behavior preferences.

## First Implementation Boundary

The first implementation should prioritize:

1. Project scaffolding for Tauri, React, TypeScript, and SQLite.
2. Local data model and core CRUD.
3. Main task UI and detail editing.
4. Window behavior controls.
5. Reminder scheduling.
6. Personal sync service and sync engine.
7. Tests for persistence, sync, reminders, and window behavior.

Public accounts, collaboration, attachments, AI features, mobile clients, and advanced conflict UI remain out of scope.
