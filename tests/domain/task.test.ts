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
