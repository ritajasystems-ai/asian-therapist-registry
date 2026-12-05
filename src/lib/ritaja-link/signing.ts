// HMAC signing for the AsianTherapist <-> Ritaja Practice link (contract v1, section 2).
// Pure functions only (node:crypto), so they can be unit tested with `node --test`.
import { createHmac, timingSafeEqual } from "node:crypto";

export const HEADER_TIMESTAMP = "x-link-timestamp";
export const HEADER_MESSAGE_ID = "x-link-message-id";
export const HEADER_SIGNATURE = "x-link-signature";

/** Maximum clock difference accepted, in seconds. */
export const MAX_SKEW_SECONDS = 300;
/** Largest request body accepted from Ritaja, in bytes. */
export const MAX_BODY_BYTES = 4096;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SIG_RE = /^[0-9a-f]{64}$/;
const TS_RE = /^[0-9]{1,12}$/;

export function signMessage(secret: string, timestamp: string | number, messageId: string, rawBody: string): string {
  return createHmac("sha256", secret).update(`${timestamp}.${messageId}.${rawBody}`, "utf8").digest("hex");
}

export type SignedHeaders = {
  "X-Link-Timestamp": string;
  "X-Link-Message-Id": string;
  "X-Link-Signature": string;
};

export function buildSignedHeaders(
  secret: string,
  rawBody: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  messageId: string = globalThis.crypto.randomUUID(),
): SignedHeaders {
  const ts = String(nowSeconds);
  return {
    "X-Link-Timestamp": ts,
    "X-Link-Message-Id": messageId,
    "X-Link-Signature": signMessage(secret, ts, messageId, rawBody),
  };
}

export type VerifyFailure = "missing_header" | "bad_message_id" | "stale" | "bad_signature" | "replayed";
export type VerifyResult = { ok: true; messageId: string } | { ok: false; reason: VerifyFailure };

type HeaderGetter = { get(name: string): string | null };

/**
 * Verifies a signed request. Order follows the contract: headers, window,
 * signature (constant time), and only then the replay store, so that unsigned
 * junk can never fill it.
 *
 * `recordMessageId` must return true the first time an id is seen and false if
 * it was already recorded.
 */
export async function verifySignedRequest(opts: {
  secret: string;
  headers: HeaderGetter;
  rawBody: string;
  nowSeconds?: number;
  recordMessageId: (id: string) => Promise<boolean>;
}): Promise<VerifyResult> {
  const ts = opts.headers.get(HEADER_TIMESTAMP);
  const id = opts.headers.get(HEADER_MESSAGE_ID);
  const sig = opts.headers.get(HEADER_SIGNATURE);
  if (!ts || !id || !sig) return { ok: false, reason: "missing_header" };
  if (!UUID_RE.test(id)) return { ok: false, reason: "bad_message_id" };
  if (!TS_RE.test(ts)) return { ok: false, reason: "stale" };

  const now = opts.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(ts)) > MAX_SKEW_SECONDS) return { ok: false, reason: "stale" };

  const given = sig.trim();
  if (!SIG_RE.test(given)) return { ok: false, reason: "bad_signature" };
  const expected = signMessage(opts.secret, ts, id, opts.rawBody);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(given, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, reason: "bad_signature" };

  const fresh = await opts.recordMessageId(id.toLowerCase());
  if (!fresh) return { ok: false, reason: "replayed" };
  return { ok: true, messageId: id };
}
