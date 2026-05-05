import { createServer } from "node:http";
import { requireToken } from "./auth.js";
import { JsonSyncStorage, SyncRecord } from "./storage.js";

const port = Number(process.env.PORT ?? 8787);
const token = process.env.SYNC_TOKEN ?? "dev-personal-token";
const storage = new JsonSyncStorage(process.env.SYNC_FILE ?? ".data/sync-records.json");

const server = createServer(async (request, response) => {
  if (!requireToken(request, token)) {
    response.writeHead(401, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: "unauthorized" }));
    return;
  }

  if (request.method === "GET" && request.url === "/changes") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ records: await storage.readAll() }));
    return;
  }

  if (request.method === "POST" && request.url === "/changes") {
    const body = await readJsonBody(request);
    const records = Array.isArray(body.records) ? (body.records as SyncRecord[]) : [];
    const merged = await storage.upsert(records);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ records: merged }));
    return;
  }

  response.writeHead(404, { "content-type": "application/json" });
  response.end(JSON.stringify({ error: "not_found" }));
});

server.listen(port, () => {
  console.log(`sync service listening on http://localhost:${port}`);
});

async function readJsonBody(request: NodeJS.ReadableStream): Promise<{ records?: unknown }> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf-8")) as { records?: unknown };
}
