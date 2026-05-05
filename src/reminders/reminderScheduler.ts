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
