import { describe, expect, it, vi } from "vitest";
import { createTask } from "../../src/domain/task";
import { createReminderScheduler } from "../../src/reminders/reminderScheduler";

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
