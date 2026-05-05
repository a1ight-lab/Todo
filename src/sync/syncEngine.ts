export type TimestampedRecord = {
  id: string;
  updatedAt: string;
  payload: unknown;
};

export function chooseLatestRecord<T extends TimestampedRecord>(local: T, remote: T): T {
  return remote.updatedAt >= local.updatedAt ? remote : local;
}
