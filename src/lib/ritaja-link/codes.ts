// One-time link codes: random, stored only as SHA-256 hash, single use, 30 minute expiry.
import { createHash, randomBytes } from "node:crypto";

export const CODE_TTL_MS = 30 * 60 * 1000;
/** Contract: 16-256 chars of A-Za-z0-9._~- */
export const CODE_RE = /^[A-Za-z0-9._~-]{16,256}$/;

export function generateCode(): string {
  return randomBytes(32).toString("base64url"); // 43 chars, URL-safe
}

export function hashCode(code: string): string {
  return createHash("sha256").update(code, "utf8").digest("hex");
}

export type CodeRow = { code_hash: string; clinician_id: string; expires_at: string; used_at: string | null };

/** Same predicate the database applies in the atomic update. */
export function isCodeRedeemable(row: CodeRow, now: Date): boolean {
  return row.used_at === null && new Date(row.expires_at).getTime() > now.getTime();
}

export function expiryFor(now: Date): string {
  return new Date(now.getTime() + CODE_TTL_MS).toISOString();
}
