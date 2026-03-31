import crypto from "node:crypto";

// In-memory session store: token -> userEmail
const sessions = new Map<string, string>();

export function createSession(userEmail: string): string {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, userEmail);
  return token;
}

export function getSessionUser(token: string): string | undefined {
  return sessions.get(token);
}

export function deleteSession(token: string): void {
  sessions.delete(token);
}
