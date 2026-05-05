export type SyncRecord = {
  id: string;
  kind: "list" | "task" | "substep";
  updatedAt: string;
  deletedAt: string | null;
  payload: unknown;
};
