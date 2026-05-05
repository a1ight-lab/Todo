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
          <button type="button" onClick={() => setSettingsOpen(true)}>
            设置
          </button>
        </header>
        <TaskListView store={store} view={activeView} search={search} />
      </section>
      <TaskDetailPanel />
      {settingsOpen ? <SettingsPanel onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
}
