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
    const existing = this.requireTask(taskId);
    const deleted: Task = {
      ...existing,
      deletedAt: this.now(),
      updatedAt: this.now(),
      syncStatus: "pending"
    };
    this.tasks.set(taskId, deleted);
    return deleted;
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
