import { SyncRecord } from "../store/syncMetadata";

export type SyncClientConfig = {
  baseUrl: string;
  token: string;
};

export function createSyncClient(config: SyncClientConfig) {
  const headers = {
    authorization: `Bearer ${config.token}`,
    "content-type": "application/json"
  };

  return {
    async pull(): Promise<SyncRecord[]> {
      const response = await fetch(`${config.baseUrl}/changes`, { headers });
      if (!response.ok) throw new Error(`Pull failed: ${response.status}`);
      const body = (await response.json()) as { records: SyncRecord[] };
      return body.records;
    },

    async push(records: SyncRecord[]): Promise<SyncRecord[]> {
      const response = await fetch(`${config.baseUrl}/changes`, {
        method: "POST",
        headers,
        body: JSON.stringify({ records })
      });
      if (!response.ok) throw new Error(`Push failed: ${response.status}`);
      const body = (await response.json()) as { records: SyncRecord[] };
      return body.records;
    }
  };
}
