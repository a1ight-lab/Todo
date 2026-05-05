import { mkdir, readFile, writeFile } from "node:fs/promises";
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
