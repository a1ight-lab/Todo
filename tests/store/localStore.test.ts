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
