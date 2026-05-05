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
