import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getDb, hashValue, nowIso, randomToken } from "@/lib/db";
import type { AdminSession } from "@/lib/types";

export const ADMIN_COOKIE_NAME = "freshmart_admin_session";

function sessionLifetimeSeconds(): number {
  const hours = Number(process.env.ADMIN_SESSION_HOURS || 12);
  const safe = Number.isFinite(hours) && hours > 0 ? Math.min(hours, 72) : 12;
  return Math.round(safe * 60 * 60);
}

export function adminIdentity(): string {
  const identity = process.env.ADMIN_IDENTITY?.trim();
  return identity ? identity.slice(0, 80) : "Administrator";
}

export function verifyAdminPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    throw new Error("ADMIN_PASSWORD is not configured");
  }
  const left = Buffer.from(hashValue(expected), "hex");
  const right = Buffer.from(hashValue(password), "hex");
  return timingSafeEqual(left, right);
}

export async function createAdminSession(): Promise<{
  token: string;
  maxAge: number;
}> {
  const token = randomToken(32);
  const maxAge = sessionLifetimeSeconds();
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + maxAge * 1000).toISOString();
  getDb()
    .prepare(
      `INSERT INTO admin_sessions (token_hash, admin_identity, created_at, expires_at)
       VALUES (?, ?, ?, ?)`,
    )
    .run(hashValue(token), adminIdentity(), createdAt, expiresAt);
  return { token, maxAge };
}

export async function destroyAdminSession(): Promise<void> {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  if (token) {
    getDb()
      .prepare("DELETE FROM admin_sessions WHERE token_hash = ?")
      .run(hashValue(token));
  }
  cookies().delete(ADMIN_COOKIE_NAME);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  const tokenHash = hashValue(token);
  const db = getDb();
  const row = db
    .prepare(
      `SELECT token_hash, admin_identity, created_at, expires_at
       FROM admin_sessions WHERE token_hash = ?`,
    )
    .get(tokenHash) as
    | {
        token_hash: string;
        admin_identity: string;
        created_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }

  return {
    tokenHash: row.token_hash,
    adminIdentity: row.admin_identity,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}
