import { describe, expect, it } from "vitest";
import { chooseLatestRecord } from "../../src/sync/syncEngine";

describe("sync engine", () => {
  it("keeps the newest record by updatedAt", () => {
    const local = { id: "task_1", updatedAt: "2026-05-05T10:00:00.000Z", payload: { title: "Local" } };
    const remote = { id: "task_1", updatedAt: "2026-05-05T11:00:00.000Z", payload: { title: "Remote" } };

    expect(chooseLatestRecord(local, remote)).toBe(remote);
  });
});
