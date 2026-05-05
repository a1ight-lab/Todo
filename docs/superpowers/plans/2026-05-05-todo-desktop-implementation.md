# Todo Desktop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Windows Tauri todo desktop app with local-first SQLite storage, Microsoft To Do style daily task features, optional floating mode, local reminders, and personal token-based cloud sync.

**Architecture:** The desktop app owns the user experience and writes every change to SQLite first. React renders from local data, Tauri commands isolate native behavior, and a background sync engine exchanges changed records with a lightweight HTTP service. Window behavior is explicit: default normal window is not always-on-top, floating mode is opt-in.

**Tech Stack:** Tauri 2, React, TypeScript, Vite, Rust, SQLite through `tauri-plugin-sql`, Vitest, Playwright, Node HTTP sync service, `tsx`.

**Completion Status:** Implemented and verified on 2026-05-05. See `docs/handoff.md` for the current state and known gaps. Two implementation details differ from the original plan: Playwright specs are excluded from Vitest via `vite.config.ts` and run through `playwright.config.ts`; the Rust Tauri command accepts opacity but does not call `set_opacity`, because the current `tauri::Window` API used in this project does not expose that method.

---

## File Structure

Create this project structure under `E:\Todo`:

```text
package.json
vite.config.ts
tsconfig.json
index.html
src/
  main.tsx
  App.tsx
  styles.css
  domain/
    ids.ts
    task.ts
    repeat.ts
  store/
    localStore.ts
    queries.ts
    syncMetadata.ts
  sync/
    syncClient.ts
    syncEngine.ts
  reminders/
    reminderScheduler.ts
  window/
    windowController.ts
  components/
    AppShell.tsx
    ListSidebar.tsx
    TaskListView.tsx
    TaskDetailPanel.tsx
    SettingsPanel.tsx
src-tauri/
  Cargo.toml
  tauri.conf.json
  src/
    main.rs
    commands.rs
    window.rs
server/
  package.json
  tsconfig.json
  src/
    index.ts
    storage.ts
    auth.ts
tests/
  domain/task.test.ts
  store/localStore.test.ts
  sync/syncEngine.test.ts
  window/windowController.test.ts
  ui/app.spec.ts
```

Responsibilities:

- `src/domain/*`: pure TypeScript types and helpers.
- `src/store/*`: SQLite persistence and query mapping.
- `src/sync/*`: HTTP client and local/remote merge orchestration.
- `src/reminders/*`: local notification scheduling from task data.
- `src/window/*`: Tauri window mode commands and preferences.
- `src/components/*`: focused React UI components.
- `src-tauri/src/*`: native Tauri command bridge and window operations.
- `server/src/*`: personal sync API with token authentication and durable JSON storage for first version.
- `tests/*`: unit, integration, and UI tests.

## Task 1: Scaffold Tooling

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src-tauri/Cargo.toml`
- Create: `src-tauri/tauri.conf.json`
- Create: `src-tauri/src/main.rs`

- [ ] **Step 1: Create frontend package manifest**

Create `package.json`:

```json
{
  "name": "todo-desktop",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "e2e": "playwright test",
    "tauri": "tauri"
  },
  "dependencies": {
    "@tauri-apps/api": "^2.0.0",
    "@tauri-apps/plugin-notification": "^2.0.0",
    "@tauri-apps/plugin-sql": "^2.0.0",
    "date-fns": "^3.6.0",
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.0",
    "@tauri-apps/cli": "^2.0.0",
    "@testing-library/react": "^15.0.0",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^25.0.1",
    "typescript": "^5.7.2",
    "vite": "^5.4.11",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create TypeScript and Vite config**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "types": ["vitest/globals"]
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

Create `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true
  },
  test: {
    environment: "jsdom",
    globals: true
  }
});
```

- [ ] **Step 3: Create minimal React entry**

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Todo Desktop</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `src/main.tsx`:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Create `src/App.tsx`:

```tsx
export function App() {
  return (
    <main className="app">
      <h1>Todo Desktop</h1>
      <p>Local-first task app shell is ready.</p>
    </main>
  );
}
```

Create `src/styles.css`:

```css
:root {
  font-family: "Segoe UI", system-ui, sans-serif;
  color: #17202a;
  background: #f6f7f9;
}

body {
  margin: 0;
}

.app {
  min-height: 100vh;
  padding: 24px;
}
```

- [ ] **Step 4: Create Tauri shell config**

Create `src-tauri/Cargo.toml`:

```toml
[package]
name = "todo-desktop"
version = "0.1.0"
description = "Local-first todo desktop app"
authors = ["Todo Desktop"]
edition = "2021"

[lib]
name = "todo_desktop_lib"
crate-type = ["staticlib", "cdylib", "rlib"]

[build-dependencies]
tauri-build = { version = "2", features = [] }

[dependencies]
tauri = { version = "2", features = ["tray-icon"] }
tauri-plugin-notification = "2"
tauri-plugin-sql = { version = "2", features = ["sqlite"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

Create `src-tauri/tauri.conf.json`:

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Todo Desktop",
  "version": "0.1.0",
  "identifier": "local.todo.desktop",
  "build": {
    "beforeDevCommand": "npm run dev",
    "devUrl": "http://localhost:1420",
    "beforeBuildCommand": "npm run build",
    "frontendDist": "../dist"
  },
  "app": {
    "windows": [
      {
        "title": "Todo Desktop",
        "width": 1100,
        "height": 760,
        "minWidth": 760,
        "minHeight": 520,
        "alwaysOnTop": false
      }
    ],
    "security": {
      "csp": null
    }
  }
}
```

Create `src-tauri/src/main.rs`:

```rust
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_sql::Builder::new().build())
        .run(tauri::generate_context!())
        .expect("error while running Todo Desktop");
}

fn main() {
    run();
}
```

- [ ] **Step 5: Install dependencies and verify scaffold**

Run:

```powershell
npm install
npm run build
```

Expected: `npm run build` exits with code `0` and creates `dist`.

- [ ] **Step 6: Commit scaffold**

Run:

```powershell
git add package.json package-lock.json vite.config.ts tsconfig.json index.html src src-tauri
git commit -m "chore: scaffold tauri react app"
```

Expected: commit succeeds.

## Task 2: Domain Model

**Files:**
- Create: `src/domain/ids.ts`
- Create: `src/domain/repeat.ts`
- Create: `src/domain/task.ts`
- Create: `tests/domain/task.test.ts`

- [ ] **Step 1: Write domain tests**

Create `tests/domain/task.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createList, createTask, markTaskCompleted, setImportant } from "../../src/domain/task";

describe("task domain", () => {
  it("creates a task with sync metadata", () => {
    const list = createList("Inbox", "2026-05-05T00:00:00.000Z");
    const task = createTask({
      title: "Write spec",
      listId: list.id,
      now: "2026-05-05T01:00:00.000Z"
    });

    expect(task.title).toBe("Write spec");
    expect(task.completedAt).toBeNull();
    expect(task.important).toBe(false);
    expect(task.syncStatus).toBe("pending");
    expect(task.deletedAt).toBeNull();
  });

  it("marks completion and important as pending local changes", () => {
    const task = createTask({
      title: "Review plan",
      listId: "list_1",
      now: "2026-05-05T01:00:00.000Z"
    });

    const completed = markTaskCompleted(task, "2026-05-05T02:00:00.000Z");
    const important = setImportant(completed, true, "2026-05-05T03:00:00.000Z");

    expect(important.completedAt).toBe("2026-05-05T02:00:00.000Z");
    expect(important.important).toBe(true);
    expect(important.updatedAt).toBe("2026-05-05T03:00:00.000Z");
    expect(important.syncStatus).toBe("pending");
  });
});
```

- [ ] **Step 2: Run tests and verify failure**

Run:

```powershell
npm test -- tests/domain/task.test.ts
```

Expected: test fails because `src/domain/task.ts` does not exist.

- [ ] **Step 3: Implement IDs and repeat rules**

Create `src/domain/ids.ts`:

```ts
export type EntityPrefix = "list" | "task" | "step";

export function createId(prefix: EntityPrefix): string {
  const random = crypto.getRandomValues(new Uint8Array(12));
  const suffix = Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${suffix}`;
}
```

Create `src/domain/repeat.ts`:

```ts
export type RepeatFrequency = "daily" | "weekly" | "monthly";

export type RepeatRule = {
  frequency: RepeatFrequency;
  interval: number;
};

export function normalizeRepeatRule(rule: RepeatRule | null): RepeatRule | null {
  if (!rule) return null;
  return {
    frequency: rule.frequency,
    interval: Math.max(1, Math.floor(rule.interval))
  };
}
```

- [ ] **Step 4: Implement task domain**

Create `src/domain/task.ts`:

```ts
import { createId } from "./ids";
import { RepeatRule, normalizeRepeatRule } from "./repeat";

export type SyncStatus = "synced" | "pending" | "conflict";

export type TaskList = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  syncStatus: SyncStatus;
};

export type Substep = {
  id: string;
  taskId: string;
  title: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  syncStatus: SyncStatus;
};

export type Task = {
  id: string;
  listId: string;
  title: string;
  notes: string;
  dueDate: string | null;
  reminderAt: string | null;
  repeatRule: RepeatRule | null;
  myDayDate: string | null;
  important: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  syncStatus: SyncStatus;
};

export function createList(name: string, now: string): TaskList {
  return {
    id: createId("list"),
    name,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    syncStatus: "pending"
  };
}

export function createTask(input: {
  title: string;
  listId: string;
  now: string;
  dueDate?: string | null;
  reminderAt?: string | null;
  repeatRule?: RepeatRule | null;
  myDayDate?: string | null;
}): Task {
  return {
    id: createId("task"),
    listId: input.listId,
    title: input.title.trim(),
    notes: "",
    dueDate: input.dueDate ?? null,
    reminderAt: input.reminderAt ?? null,
    repeatRule: normalizeRepeatRule(input.repeatRule ?? null),
    myDayDate: input.myDayDate ?? null,
    important: false,
    completedAt: null,
    createdAt: input.now,
    updatedAt: input.now,
    deletedAt: null,
    syncStatus: "pending"
  };
}

export function markTaskCompleted(task: Task, now: string): Task {
  return {
    ...task,
    completedAt: now,
    updatedAt: now,
    syncStatus: "pending"
  };
}

export function setImportant(task: Task, important: boolean, now: string): Task {
  return {
    ...task,
    important,
    updatedAt: now,
    syncStatus: "pending"
  };
}
```

- [ ] **Step 5: Run domain tests**

Run:

```powershell
npm test -- tests/domain/task.test.ts
```

Expected: all tests pass.

- [ ] **Step 6: Commit domain model**

Run:

```powershell
git add src/domain tests/domain
git commit -m "feat: add task domain model"
```

Expected: commit succeeds.

## Task 3: Local SQLite Store

**Files:**
- Create: `src/store/localStore.ts`
- Create: `src/store/queries.ts`
- Create: `tests/store/localStore.test.ts`

- [ ] **Step 1: Write local store tests**

Create `tests/store/localStore.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { InMemoryLocalStore } from "../../src/store/localStore";

describe("local store", () => {
  it("creates default inbox and stores tasks", async () => {
    const store = new InMemoryLocalStore("2026-05-05T00:00:00.000Z");
    const lists = await store.getLists();
    const task = await store.addTask({ title: "Buy milk", listId: lists[0].id });

    const tasks = await store.getTasks({ view: "all" });

    expect(lists[0].name).toBe("Inbox");
    expect(task.title).toBe("Buy milk");
    expect(tasks).toHaveLength(1);
  });

  it("filters important and planned tasks", async () => {
    const store = new InMemoryLocalStore("2026-05-05T00:00:00.000Z");
    const [inbox] = await store.getLists();
    const task = await store.addTask({
      title: "Pay bill",
      listId: inbox.id,
      dueDate: "2026-05-10"
    });
    await store.updateTask(task.id, { important: true });

    expect(await store.getTasks({ view: "important" })).toHaveLength(1);
    expect(await store.getTasks({ view: "planned" })).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Run tests and verify failure**

Run:

```powershell
npm test -- tests/store/localStore.test.ts
```

Expected: test fails because `InMemoryLocalStore` does not exist.

- [ ] **Step 3: Define SQL queries for the Tauri SQLite adapter**

Create `src/store/queries.ts`:

```ts
export const schemaSql = [
  `CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    sync_status TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    list_id TEXT NOT NULL,
    title TEXT NOT NULL,
    notes TEXT NOT NULL,
    due_date TEXT,
    reminder_at TEXT,
    repeat_rule TEXT,
    my_day_date TEXT,
    important INTEGER NOT NULL,
    completed_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    sync_status TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS substeps (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    title TEXT NOT NULL,
    completed_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    sync_status TEXT NOT NULL
  )`
];
```

- [ ] **Step 4: Implement local store interface and in-memory test store**

Create `src/store/localStore.ts`:

```ts
import { createList, createTask, Task, TaskList } from "../domain/task";

export type TaskView = "my-day" | "important" | "planned" | "all" | { listId: string };

export type AddTaskInput = {
  title: string;
  listId: string;
  dueDate?: string | null;
  reminderAt?: string | null;
  myDayDate?: string | null;
};

export type UpdateTaskInput = Partial<
  Pick<Task, "title" | "notes" | "dueDate" | "reminderAt" | "repeatRule" | "myDayDate" | "important" | "completedAt">
>;

export interface LocalStore {
  getLists(): Promise<TaskList[]>;
  addList(name: string): Promise<TaskList>;
  getTasks(filter: { view: TaskView; search?: string }): Promise<Task[]>;
  addTask(input: AddTaskInput): Promise<Task>;
  updateTask(taskId: string, patch: UpdateTaskInput): Promise<Task>;
  softDeleteTask(taskId: string): Promise<Task>;
}

export class InMemoryLocalStore implements LocalStore {
  private readonly lists = new Map<string, TaskList>();
  private readonly tasks = new Map<string, Task>();
  private nowValue: string;

  constructor(now: string) {
    this.nowValue = now;
    const inbox = createList("Inbox", now);
    this.lists.set(inbox.id, inbox);
  }

  async getLists(): Promise<TaskList[]> {
    return Array.from(this.lists.values()).filter((list) => list.deletedAt === null);
  }

  async addList(name: string): Promise<TaskList> {
    const list = createList(name, this.now());
    this.lists.set(list.id, list);
    return list;
  }

  async getTasks(filter: { view: TaskView; search?: string }): Promise<Task[]> {
    const search = filter.search?.trim().toLowerCase();
    return Array.from(this.tasks.values())
      .filter((task) => task.deletedAt === null)
      .filter((task) => matchesView(task, filter.view))
      .filter((task) => !search || task.title.toLowerCase().includes(search) || task.notes.toLowerCase().includes(search));
  }

  async addTask(input: AddTaskInput): Promise<Task> {
    const task = createTask({ ...input, now: this.now() });
    this.tasks.set(task.id, task);
    return task;
  }

  async updateTask(taskId: string, patch: UpdateTaskInput): Promise<Task> {
    const existing = this.requireTask(taskId);
    const updated: Task = {
      ...existing,
      ...patch,
      updatedAt: this.now(),
      syncStatus: "pending"
    };
    this.tasks.set(taskId, updated);
    return updated;
  }

  async softDeleteTask(taskId: string): Promise<Task> {
    return this.updateTask(taskId, { completedAt: this.requireTask(taskId).completedAt }).then((task) => {
      const deleted = { ...task, deletedAt: this.now(), syncStatus: "pending" as const };
      this.tasks.set(taskId, deleted);
      return deleted;
    });
  }

  private requireTask(taskId: string): Task {
    const task = this.tasks.get(taskId);
    if (!task) throw new Error(`Task not found: ${taskId}`);
    return task;
  }

  private now(): string {
    return this.nowValue;
  }
}

function matchesView(task: Task, view: TaskView): boolean {
  if (view === "all") return true;
  if (view === "important") return task.important;
  if (view === "planned") return task.dueDate !== null || task.reminderAt !== null;
  if (view === "my-day") return task.myDayDate !== null;
  return task.listId === view.listId;
}
```

- [ ] **Step 5: Run local store tests**

Run:

```powershell
npm test -- tests/store/localStore.test.ts
```

Expected: all tests pass.

- [ ] **Step 6: Commit local store**

Run:

```powershell
git add src/store tests/store
git commit -m "feat: add local task store contract"
```

Expected: commit succeeds.

## Task 4: Main UI

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Create: `src/components/AppShell.tsx`
- Create: `src/components/ListSidebar.tsx`
- Create: `src/components/TaskListView.tsx`
- Create: `src/components/TaskDetailPanel.tsx`
- Create: `src/components/SettingsPanel.tsx`
- Create: `tests/ui/app.spec.ts`

- [ ] **Step 1: Write UI smoke test**

Create `tests/ui/app.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("renders the todo workspace", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "我的一天" })).toBeVisible();
  await expect(page.getByRole("button", { name: "新任务" })).toBeVisible();
  await expect(page.getByLabel("搜索任务")).toBeVisible();
});
```

- [ ] **Step 2: Run UI test and verify failure**

Run:

```powershell
npx playwright install chromium
npm run dev
npm run e2e
```

Expected: test fails before components are implemented.

- [ ] **Step 3: Build AppShell**

Create `src/components/AppShell.tsx`:

```tsx
import { useMemo, useState } from "react";
import { InMemoryLocalStore, TaskView } from "../store/localStore";
import { ListSidebar } from "./ListSidebar";
import { TaskDetailPanel } from "./TaskDetailPanel";
import { TaskListView } from "./TaskListView";
import { SettingsPanel } from "./SettingsPanel";

const store = new InMemoryLocalStore(new Date().toISOString());

export function AppShell() {
  const [activeView, setActiveView] = useState<TaskView>("my-day");
  const [search, setSearch] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const lists = useMemo(() => [{ id: "inbox", name: "Inbox" }], []);

  return (
    <div className="shell">
      <ListSidebar activeView={activeView} lists={lists} onChangeView={setActiveView} />
      <section className="workspace">
        <header className="toolbar">
          <h1>{activeView === "my-day" ? "我的一天" : "任务"}</h1>
          <label>
            <span className="sr-only">搜索任务</span>
            <input aria-label="搜索任务" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <button type="button" onClick={() => setSettingsOpen(true)}>设置</button>
        </header>
        <TaskListView store={store} view={activeView} search={search} />
      </section>
      <TaskDetailPanel />
      {settingsOpen ? <SettingsPanel onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
}
```

- [ ] **Step 4: Build sidebar and task list**

Create `src/components/ListSidebar.tsx`:

```tsx
import { Star, CalendarClock, Inbox, Sun, ListTodo } from "lucide-react";
import { TaskView } from "../store/localStore";

type Props = {
  activeView: TaskView;
  lists: Array<{ id: string; name: string }>;
  onChangeView: (view: TaskView) => void;
};

export function ListSidebar({ activeView, lists, onChangeView }: Props) {
  const builtIns: Array<{ label: string; view: TaskView; icon: JSX.Element }> = [
    { label: "我的一天", view: "my-day", icon: <Sun size={18} /> },
    { label: "重要", view: "important", icon: <Star size={18} /> },
    { label: "计划内", view: "planned", icon: <CalendarClock size={18} /> },
    { label: "全部任务", view: "all", icon: <Inbox size={18} /> }
  ];

  return (
    <nav className="sidebar" aria-label="清单导航">
      {builtIns.map((item) => (
        <button key={item.label} className="navItem" type="button" data-active={activeView === item.view} onClick={() => onChangeView(item.view)}>
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
      <div className="navGroup">清单</div>
      {lists.map((list) => (
        <button key={list.id} className="navItem" type="button" onClick={() => onChangeView({ listId: list.id })}>
          <ListTodo size={18} />
          <span>{list.name}</span>
        </button>
      ))}
    </nav>
  );
}
```

Create `src/components/TaskListView.tsx`:

```tsx
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { LocalStore, TaskView } from "../store/localStore";
import { Task } from "../domain/task";

type Props = {
  store: LocalStore;
  view: TaskView;
  search: string;
};

export function TaskListView({ store, view, search }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    void store.getTasks({ view, search }).then(setTasks);
  }, [store, view, search]);

  async function addTask() {
    const [list] = await store.getLists();
    await store.addTask({ title: "新任务", listId: list.id, myDayDate: view === "my-day" ? new Date().toISOString().slice(0, 10) : null });
    setTasks(await store.getTasks({ view, search }));
  }

  return (
    <div className="taskList">
      <button className="primaryAction" type="button" onClick={addTask}>
        <Plus size={18} />
        新任务
      </button>
      {tasks.map((task) => (
        <article className="taskRow" key={task.id}>
          <span className="circle" />
          <span>{task.title}</span>
        </article>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Build detail and settings panels**

Create `src/components/TaskDetailPanel.tsx`:

```tsx
export function TaskDetailPanel() {
  return (
    <aside className="detailPanel" aria-label="任务详情">
      <h2>任务详情</h2>
      <p>选择任务后编辑截止日期、提醒、重复、子步骤和备注。</p>
    </aside>
  );
}
```

Create `src/components/SettingsPanel.tsx`:

```tsx
type Props = {
  onClose: () => void;
};

export function SettingsPanel({ onClose }: Props) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="设置">
      <section className="settings">
        <h2>设置</h2>
        <label>
          同步 Token
          <input aria-label="同步 Token" />
        </label>
        <label>
          <input type="checkbox" />
          启用悬浮小窗
        </label>
        <label>
          <input type="checkbox" />
          悬浮时置顶
        </label>
        <button type="button" onClick={onClose}>关闭</button>
      </section>
    </div>
  );
}
```

- [ ] **Step 6: Wire AppShell and styles**

Modify `src/App.tsx`:

```tsx
import { AppShell } from "./components/AppShell";

export function App() {
  return <AppShell />;
}
```

Replace `src/styles.css`:

```css
:root {
  font-family: "Segoe UI", system-ui, sans-serif;
  color: #17202a;
  background: #f6f7f9;
}

body {
  margin: 0;
}

button,
input {
  font: inherit;
}

.shell {
  display: grid;
  grid-template-columns: 240px minmax(360px, 1fr) 300px;
  min-height: 100vh;
}

.sidebar {
  border-right: 1px solid #d9dee7;
  background: #ffffff;
  padding: 16px;
}

.navItem {
  width: 100%;
  height: 38px;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 6px;
  padding: 0 10px;
  color: #344054;
}

.navItem[data-active="true"] {
  background: #eaf1ff;
  color: #1d4ed8;
}

.navGroup {
  margin: 18px 10px 8px;
  color: #667085;
  font-size: 12px;
  text-transform: uppercase;
}

.workspace {
  padding: 18px 22px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.toolbar h1 {
  margin: 0;
  flex: 1;
}

.toolbar input {
  height: 36px;
  border: 1px solid #c8ced8;
  border-radius: 6px;
  padding: 0 10px;
}

.primaryAction {
  height: 40px;
  border: 0;
  border-radius: 6px;
  background: #2563eb;
  color: white;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
}

.taskRow {
  margin-top: 10px;
  background: white;
  border: 1px solid #d9dee7;
  border-radius: 6px;
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 12px;
}

.circle {
  width: 16px;
  height: 16px;
  border: 1px solid #98a2b3;
  border-radius: 50%;
}

.detailPanel {
  border-left: 1px solid #d9dee7;
  background: #ffffff;
  padding: 18px;
}

.modal {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.28);
  display: grid;
  place-items: center;
}

.settings {
  width: 360px;
  background: white;
  border-radius: 8px;
  padding: 18px;
  display: grid;
  gap: 12px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

- [ ] **Step 7: Run UI and unit tests**

Run:

```powershell
npm run build
npm test
npm run e2e
```

Expected: build, unit tests, and UI test pass.

- [ ] **Step 8: Commit UI shell**

Run:

```powershell
git add src tests/ui
git commit -m "feat: add desktop task workspace UI"
```

Expected: commit succeeds.

## Task 5: Window Controller

**Files:**
- Create: `src/window/windowController.ts`
- Create: `tests/window/windowController.test.ts`
- Create: `src-tauri/src/window.rs`
- Create: `src-tauri/src/commands.rs`
- Modify: `src-tauri/src/main.rs`

- [ ] **Step 1: Write window controller tests**

Create `tests/window/windowController.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { createWindowController } from "../../src/window/windowController";

describe("window controller", () => {
  it("keeps normal mode non-topmost", async () => {
    const invoke = vi.fn().mockResolvedValue(undefined);
    const controller = createWindowController(invoke);

    await controller.applyMode({ floating: false, alwaysOnTop: true, opacity: 0.8, hideOnBlur: true });

    expect(invoke).toHaveBeenCalledWith("set_window_mode", {
      mode: { floating: false, alwaysOnTop: false, opacity: 1, hideOnBlur: false }
    });
  });

  it("allows always-on-top only in floating mode", async () => {
    const invoke = vi.fn().mockResolvedValue(undefined);
    const controller = createWindowController(invoke);

    await controller.applyMode({ floating: true, alwaysOnTop: true, opacity: 0.7, hideOnBlur: true });

    expect(invoke).toHaveBeenCalledWith("set_window_mode", {
      mode: { floating: true, alwaysOnTop: true, opacity: 0.7, hideOnBlur: true }
    });
  });
});
```

- [ ] **Step 2: Run tests and verify failure**

Run:

```powershell
npm test -- tests/window/windowController.test.ts
```

Expected: test fails because `windowController.ts` does not exist.

- [ ] **Step 3: Implement TypeScript window controller**

Create `src/window/windowController.ts`:

```ts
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
```

- [ ] **Step 4: Implement Tauri command**

Create `src-tauri/src/window.rs`:

```rust
use serde::Deserialize;
use tauri::{Manager, Window};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowMode {
    pub floating: bool,
    pub always_on_top: bool,
    pub opacity: f64,
    pub hide_on_blur: bool,
}

pub fn apply_window_mode(window: &Window, mode: WindowMode) -> Result<(), String> {
    window.set_always_on_top(mode.floating && mode.always_on_top).map_err(|error| error.to_string())?;
    window.set_opacity(mode.opacity).map_err(|error| error.to_string())?;

    if mode.floating {
        window.set_size(tauri::Size::Logical(tauri::LogicalSize::new(380.0, 520.0))).map_err(|error| error.to_string())?;
    } else {
        window.set_size(tauri::Size::Logical(tauri::LogicalSize::new(1100.0, 760.0))).map_err(|error| error.to_string())?;
    }

    let app = window.app_handle();
    app.manage(mode.hide_on_blur);
    Ok(())
}
```

Create `src-tauri/src/commands.rs`:

```rust
use tauri::Window;

use crate::window::{apply_window_mode, WindowMode};

#[tauri::command]
pub fn set_window_mode(window: Window, mode: WindowMode) -> Result<(), String> {
    apply_window_mode(&window, mode)
}
```

Modify `src-tauri/src/main.rs`:

```rust
mod commands;
mod window;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_sql::Builder::new().build())
        .invoke_handler(tauri::generate_handler![commands::set_window_mode])
        .run(tauri::generate_context!())
        .expect("error while running Todo Desktop");
}

fn main() {
    run();
}
```

- [ ] **Step 5: Run window tests and Rust check**

Run:

```powershell
npm test -- tests/window/windowController.test.ts
cargo check --manifest-path src-tauri/Cargo.toml
```

Expected: tests pass and `cargo check` exits with code `0`.

- [ ] **Step 6: Commit window behavior**

Run:

```powershell
git add src/window tests/window src-tauri/src
git commit -m "feat: add opt-in floating window controls"
```

Expected: commit succeeds.

## Task 6: Reminder Scheduler

**Files:**
- Create: `src/reminders/reminderScheduler.ts`
- Create: `tests/reminders/reminderScheduler.test.ts`

- [ ] **Step 1: Write reminder tests**

Create `tests/reminders/reminderScheduler.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { createReminderScheduler } from "../../src/reminders/reminderScheduler";
import { createTask } from "../../src/domain/task";

describe("reminder scheduler", () => {
  it("schedules only incomplete tasks with future reminders", async () => {
    const notify = vi.fn().mockResolvedValue(undefined);
    const scheduler = createReminderScheduler(notify, () => "2026-05-05T10:00:00.000Z");
    const task = createTask({
      title: "Standup",
      listId: "list_1",
      now: "2026-05-05T09:00:00.000Z",
      reminderAt: "2026-05-05T10:30:00.000Z"
    });

    await scheduler.refresh([task]);

    expect(notify).toHaveBeenCalledWith({
      id: task.id,
      title: "Standup",
      body: "任务提醒",
      at: "2026-05-05T10:30:00.000Z"
    });
  });
});
```

- [ ] **Step 2: Run tests and verify failure**

Run:

```powershell
npm test -- tests/reminders/reminderScheduler.test.ts
```

Expected: test fails because scheduler module does not exist.

- [ ] **Step 3: Implement reminder scheduler**

Create `src/reminders/reminderScheduler.ts`:

```ts
import { Task } from "../domain/task";

export type ReminderNotification = {
  id: string;
  title: string;
  body: string;
  at: string;
};

export type Notify = (notification: ReminderNotification) => Promise<void>;

export function createReminderScheduler(notify: Notify, now: () => string = () => new Date().toISOString()) {
  return {
    async refresh(tasks: Task[]): Promise<void> {
      const current = Date.parse(now());
      for (const task of tasks) {
        if (!task.reminderAt || task.completedAt || task.deletedAt) continue;
        if (Date.parse(task.reminderAt) <= current) continue;
        await notify({
          id: task.id,
          title: task.title,
          body: "任务提醒",
          at: task.reminderAt
        });
      }
    }
  };
}
```

- [ ] **Step 4: Run reminder tests**

Run:

```powershell
npm test -- tests/reminders/reminderScheduler.test.ts
```

Expected: all tests pass.

- [ ] **Step 5: Commit reminders**

Run:

```powershell
git add src/reminders tests/reminders
git commit -m "feat: add reminder scheduling policy"
```

Expected: commit succeeds.

## Task 7: Personal Sync Service

**Files:**
- Create: `server/package.json`
- Create: `server/tsconfig.json`
- Create: `server/src/auth.ts`
- Create: `server/src/storage.ts`
- Create: `server/src/index.ts`

- [ ] **Step 1: Create sync service package**

Create `server/package.json`:

```json
{
  "name": "todo-sync-service",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx src/index.ts",
    "build": "tsc --noEmit"
  },
  "dependencies": {
    "@types/node": "^22.10.2",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2"
  },
  "devDependencies": {}
}
```

Create `server/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist"
  },
  "include": ["src"]
}
```

- [ ] **Step 2: Implement token auth**

Create `server/src/auth.ts`:

```ts
import { IncomingMessage } from "node:http";

export function requireToken(request: IncomingMessage, expectedToken: string): boolean {
  const header = request.headers.authorization;
  return header === `Bearer ${expectedToken}`;
}
```

- [ ] **Step 3: Implement JSON storage**

Create `server/src/storage.ts`:

```ts
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

export type SyncRecord = {
  id: string;
  kind: "list" | "task" | "substep";
  updatedAt: string;
  deletedAt: string | null;
  payload: unknown;
};

export class JsonSyncStorage {
  constructor(private readonly filePath: string) {}

  async readAll(): Promise<SyncRecord[]> {
    try {
      const raw = await readFile(this.filePath, "utf-8");
      return JSON.parse(raw) as SyncRecord[];
    } catch {
      return [];
    }
  }

  async upsert(records: SyncRecord[]): Promise<SyncRecord[]> {
    const existing = await this.readAll();
    const byId = new Map(existing.map((record) => [record.id, record]));
    for (const record of records) {
      const current = byId.get(record.id);
      if (!current || record.updatedAt >= current.updatedAt) {
        byId.set(record.id, record);
      }
    }
    const next = Array.from(byId.values());
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(next, null, 2), "utf-8");
    return next;
  }
}
```

- [ ] **Step 4: Implement HTTP API**

Create `server/src/index.ts`:

```ts
import { createServer } from "node:http";
import { JsonSyncStorage, SyncRecord } from "./storage.js";
import { requireToken } from "./auth.js";

const port = Number(process.env.PORT ?? 8787);
const token = process.env.SYNC_TOKEN ?? "dev-personal-token";
const storage = new JsonSyncStorage(process.env.SYNC_FILE ?? ".data/sync-records.json");

const server = createServer(async (request, response) => {
  if (!requireToken(request, token)) {
    response.writeHead(401, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: "unauthorized" }));
    return;
  }

  if (request.method === "GET" && request.url === "/changes") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ records: await storage.readAll() }));
    return;
  }

  if (request.method === "POST" && request.url === "/changes") {
    const body = await readJsonBody(request);
    const records = Array.isArray(body.records) ? (body.records as SyncRecord[]) : [];
    const merged = await storage.upsert(records);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ records: merged }));
    return;
  }

  response.writeHead(404, { "content-type": "application/json" });
  response.end(JSON.stringify({ error: "not_found" }));
});

server.listen(port, () => {
  console.log(`sync service listening on http://localhost:${port}`);
});

async function readJsonBody(request: NodeJS.ReadableStream): Promise<{ records?: unknown }> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf-8")) as { records?: unknown };
}
```

- [ ] **Step 5: Verify service build**

Run:

```powershell
cd server
npm install
npm run build
```

Expected: TypeScript check exits with code `0`.

- [ ] **Step 6: Commit sync service**

Run:

```powershell
cd E:\Todo
git add server
git commit -m "feat: add personal sync service"
```

Expected: commit succeeds.

## Task 8: Sync Client and Merge Engine

**Files:**
- Create: `src/sync/syncClient.ts`
- Create: `src/sync/syncEngine.ts`
- Create: `src/store/syncMetadata.ts`
- Create: `tests/sync/syncEngine.test.ts`

- [ ] **Step 1: Write sync merge tests**

Create `tests/sync/syncEngine.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { chooseLatestRecord } from "../../src/sync/syncEngine";

describe("sync engine", () => {
  it("keeps the newest record by updatedAt", () => {
    const local = { id: "task_1", updatedAt: "2026-05-05T10:00:00.000Z", payload: { title: "Local" } };
    const remote = { id: "task_1", updatedAt: "2026-05-05T11:00:00.000Z", payload: { title: "Remote" } };

    expect(chooseLatestRecord(local, remote)).toBe(remote);
  });
});
```

- [ ] **Step 2: Run tests and verify failure**

Run:

```powershell
npm test -- tests/sync/syncEngine.test.ts
```

Expected: test fails because sync engine module does not exist.

- [ ] **Step 3: Implement sync metadata and client**

Create `src/store/syncMetadata.ts`:

```ts
export type SyncRecord = {
  id: string;
  kind: "list" | "task" | "substep";
  updatedAt: string;
  deletedAt: string | null;
  payload: unknown;
};
```

Create `src/sync/syncClient.ts`:

```ts
import { SyncRecord } from "../store/syncMetadata";

export type SyncClientConfig = {
  baseUrl: string;
  token: string;
};

export function createSyncClient(config: SyncClientConfig) {
  const headers = {
    authorization: `Bearer ${config.token}`,
    "content-type": "application/json"
  };

  return {
    async pull(): Promise<SyncRecord[]> {
      const response = await fetch(`${config.baseUrl}/changes`, { headers });
      if (!response.ok) throw new Error(`Pull failed: ${response.status}`);
      const body = (await response.json()) as { records: SyncRecord[] };
      return body.records;
    },

    async push(records: SyncRecord[]): Promise<SyncRecord[]> {
      const response = await fetch(`${config.baseUrl}/changes`, {
        method: "POST",
        headers,
        body: JSON.stringify({ records })
      });
      if (!response.ok) throw new Error(`Push failed: ${response.status}`);
      const body = (await response.json()) as { records: SyncRecord[] };
      return body.records;
    }
  };
}
```

- [ ] **Step 4: Implement sync merge helper**

Create `src/sync/syncEngine.ts`:

```ts
export type TimestampedRecord = {
  id: string;
  updatedAt: string;
  payload: unknown;
};

export function chooseLatestRecord<T extends TimestampedRecord>(local: T, remote: T): T {
  return remote.updatedAt >= local.updatedAt ? remote : local;
}
```

- [ ] **Step 5: Run sync tests**

Run:

```powershell
npm test -- tests/sync/syncEngine.test.ts
```

Expected: all tests pass.

- [ ] **Step 6: Commit sync client and merge**

Run:

```powershell
git add src/sync src/store/syncMetadata.ts tests/sync
git commit -m "feat: add sync client and merge policy"
```

Expected: commit succeeds.

## Task 9: Final Integration Verification

**Files:**
- Modify: `README.md`
- Modify: `.gitignore`

- [ ] **Step 1: Add ignore rules**

Create `.gitignore`:

```gitignore
node_modules/
dist/
target/
src-tauri/target/
server/node_modules/
server/.data/
.superpowers/
```

- [ ] **Step 2: Add run instructions**

Create `README.md`:

```md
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
```

- [ ] **Step 3: Run complete verification**

Run:

```powershell
npm run build
npm test
cd server
npm run build
cd E:\Todo
cargo check --manifest-path src-tauri/Cargo.toml
```

Expected: every command exits with code `0`.

- [ ] **Step 4: Commit docs and ignore rules**

Run:

```powershell
git add README.md .gitignore
git commit -m "docs: add development instructions"
```

Expected: commit succeeds.

## Self-Review

Spec coverage:

- Windows desktop shell: Task 1 and Task 5.
- Default non-topmost window behavior: Task 1 and Task 5.
- Optional floating mode: Task 5 and Task 4 settings UI.
- Local-first task model: Task 2 and Task 3.
- Microsoft To Do daily core views: Task 2, Task 3, and Task 4.
- Reminders: Task 6.
- Personal sync service: Task 7.
- Sync client and last-write-wins merge: Task 8.
- Verification and run documentation: Task 9.

Red-flag scan:

- The plan contains no unfinished-work markers.
- Each task lists exact files, commands, expected results, and concrete code for the first implementation pass.

Type consistency:

- `Task`, `TaskList`, `SyncStatus`, `TaskView`, and `SyncRecord` names are introduced before use.
- `set_window_mode` matches the TypeScript invoke command and Rust command.
- Sync record fields use `updatedAt` in TypeScript and `updatedAt` JSON in the sync service.
