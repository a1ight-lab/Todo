import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Task } from "../domain/task";
import { LocalStore, TaskView } from "../store/localStore";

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
    await store.addTask({
      title: "新任务",
      listId: list.id,
      myDayDate: view === "my-day" ? new Date().toISOString().slice(0, 10) : null
    });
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
