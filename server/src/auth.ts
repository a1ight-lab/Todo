import { IncomingMessage } from "node:http";

export function requireToken(request: IncomingMessage, expectedToken: string): boolean {
  const header = request.headers.authorization;
  return header === `Bearer ${expectedToken}`;
}
