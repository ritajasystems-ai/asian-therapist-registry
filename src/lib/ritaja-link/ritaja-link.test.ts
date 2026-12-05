// Run with: npm test   (node --test, Node 22.6+ strips the types natively)
import test from "node:test";
import assert from "node:assert/strict";
import { buildSignedHeaders, signMessage, verifySignedRequest } from "./signing.ts";
import { CODE_RE, CODE_TTL_MS, expiryFor, generateCode, hashCode, isCodeRedeemable, type CodeRow } from "./codes.ts";
import {
  buildBookingUrl, isProfileCompleteForBooking, isValidOrgSlug, shouldShowBookButton, shouldShowOwnerNudge,
} from "./booking.ts";
import { parseConfig } from "./config.ts";

const SECRET = "x".repeat(32);
const NOW = 1_800_000_000;

function headersOf(h: Record<string, string>) {
  return { get: (n: string) => h[Object.keys(h).find((k) => k.toLowerCase() === n.toLowerCase()) ?? ""] ?? null };
}
function memoryStore() {
  const seen = new Set<string>();
  return async (id: string) => (seen.has(id) ? false : (seen.add(id), true));
}
const body = JSON.stringify({ type: "ready", clinician_id: "abc" });

test("signing: good signature verifies", async () => {
  const h = buildSignedHeaders(SECRET, body, NOW);
  const r = await verifySignedRequest({ secret: SECRET, headers: headersOf(h), rawBody: body, nowSeconds: NOW, recordMessageId: memoryStore() });
  assert.equal(r.ok, true);
});

test("signing: signature matches the contract formula", () => {
  const id = "11111111-2222-4333-8444-555555555555";
  assert.match(signMessage(SECRET, NOW, id, body), /^[0-9a-f]{64}$/);
  assert.equal(signMessage(SECRET, NOW, id, body), signMessage(SECRET, String(NOW), id, body));
});

test("signing: bad signature, tampered body, wrong secret and missing headers are refused", async () => {
  const h = buildSignedHeaders(SECRET, body, NOW);
  const run = (headers: Record<string, string>, raw = body, secret = SECRET) =>
    verifySignedRequest({ secret, headers: headersOf(headers), rawBody: raw, nowSeconds: NOW, recordMessageId: memoryStore() });
  assert.deepEqual(await run({ ...h, "X-Link-Signature": "0".repeat(64) }), { ok: false, reason: "bad_signature" });
  assert.deepEqual(await run(h, body + " "), { ok: false, reason: "bad_signature" });
  assert.deepEqual(await run(h, body, "y".repeat(32)), { ok: false, reason: "bad_signature" });
  assert.deepEqual(await run({ ...h, "X-Link-Signature": "short" }), { ok: false, reason: "bad_signature" });
  const { "X-Link-Signature": _drop, ...noSig } = h;
  assert.deepEqual(await run(noSig), { ok: false, reason: "missing_header" });
  assert.deepEqual(await run({ ...h, "X-Link-Message-Id": "not-a-uuid" }), { ok: false, reason: "bad_message_id" });
});

test("signing: stale or future timestamps outside 300 s are refused, 300 s is accepted", async () => {
  const run = (ts: number) => {
    const h = buildSignedHeaders(SECRET, body, ts);
    return verifySignedRequest({ secret: SECRET, headers: headersOf(h), rawBody: body, nowSeconds: NOW, recordMessageId: memoryStore() });
  };
  assert.deepEqual(await run(NOW - 301), { ok: false, reason: "stale" });
  assert.deepEqual(await run(NOW + 301), { ok: false, reason: "stale" });
  assert.equal((await run(NOW - 300)).ok, true);
});

test("signing: a replayed message id is refused, and bad signatures never reach the store", async () => {
  const store = memoryStore();
  const h = buildSignedHeaders(SECRET, body, NOW);
  const opts = { secret: SECRET, headers: headersOf(h), rawBody: body, nowSeconds: NOW, recordMessageId: store };
  assert.equal((await verifySignedRequest(opts)).ok, true);
  assert.deepEqual(await verifySignedRequest(opts), { ok: false, reason: "replayed" });

  let calls = 0;
  const forged = { ...h, "X-Link-Signature": "a".repeat(64) };
  await verifySignedRequest({ ...opts, headers: headersOf(forged), recordMessageId: async () => (calls++, true) });
  assert.equal(calls, 0);
});

test("codes: random, URL-safe, matches the contract charset, only the hash is derived", () => {
  const a = generateCode();
  const b = generateCode();
  assert.notEqual(a, b);
  assert.match(a, CODE_RE);
  assert.equal(hashCode(a).length, 64);
  assert.notEqual(hashCode(a), a);
});

test("codes: single use and 30 minute expiry (same predicate as the database update)", () => {
  const now = new Date("2026-12-05T10:00:00.000Z");
  const row: CodeRow = { code_hash: hashCode("c"), clinician_id: "id", expires_at: expiryFor(now), used_at: null };
  assert.equal(new Date(row.expires_at).getTime() - now.getTime(), CODE_TTL_MS);
  // in-memory stand-in for the atomic UPDATE ... WHERE used_at IS NULL AND expires_at > now
  const consume = (r: CodeRow, at: Date) => (isCodeRedeemable(r, at) ? ((r.used_at = at.toISOString()), true) : false);
  assert.equal(consume(row, new Date(now.getTime() + 60_000)), true);
  assert.equal(consume(row, new Date(now.getTime() + 61_000)), false); // second use
  const late: CodeRow = { ...row, used_at: null };
  assert.equal(consume(late, new Date(now.getTime() + CODE_TTL_MS)), false); // expired exactly at 30 min
  assert.equal(consume({ ...row, used_at: null }, new Date(now.getTime() + CODE_TTL_MS - 1)), true);
});

test("slug validation and booking URL", () => {
  for (const ok of ["a", "dr-sharma", "clinic-123", "a".repeat(63)]) assert.equal(isValidOrgSlug(ok), true, ok);
  for (const bad of ["", "A", "a b", "a/b", "../x", "a.b", "a_b", "a".repeat(64), "a?x=1", null, 5, undefined]) {
    assert.equal(isValidOrgSlug(bad), false, String(bad));
  }
  assert.equal(buildBookingUrl("https://ritaja.example", "dr-sharma"), "https://ritaja.example/portal/dr-sharma/book?ref=asiantherapist");
  assert.equal(buildBookingUrl("https://ritaja.example/", "dr-sharma"), "https://ritaja.example/portal/dr-sharma/book?ref=asiantherapist");
  assert.equal(buildBookingUrl("https://ritaja.example", "bad slug"), null);
  assert.equal(buildBookingUrl(null, "dr-sharma"), null);
});

test("config fails closed", () => {
  assert.equal(parseConfig(undefined, SECRET), null);
  assert.equal(parseConfig("https://r.example", undefined), null);
  assert.equal(parseConfig("https://r.example", "short"), null);
  assert.equal(parseConfig("http://r.example", SECRET), null);
  assert.equal(parseConfig("not a url", SECRET), null);
  assert.deepEqual(parseConfig("https://r.example/", SECRET), { baseUrl: "https://r.example", secret: SECRET });
  assert.deepEqual(parseConfig("http://localhost:3000", SECRET), { baseUrl: "http://localhost:3000", secret: SECRET });
});

const live = {
  ritaja_org_slug: "dr-sharma", booking_state: "ready", booking_show: true,
  accepting_patients: true, verification_status: "verified", deleted_at: null,
};

test("Book button visibility rule", () => {
  assert.equal(shouldShowBookButton(live, true), true);
  assert.equal(shouldShowBookButton(live, false), false);
  assert.equal(shouldShowBookButton({ ...live, booking_state: "hidden" }, true), false);
  assert.equal(shouldShowBookButton({ ...live, booking_state: "pending" }, true), false);
  assert.equal(shouldShowBookButton({ ...live, booking_state: "unlinked" }, true), false);
  assert.equal(shouldShowBookButton({ ...live, booking_show: false }, true), false);
  assert.equal(shouldShowBookButton({ ...live, accepting_patients: false }, true), false);
  assert.equal(shouldShowBookButton({ ...live, verification_status: "paused" }, true), false);
  assert.equal(shouldShowBookButton({ ...live, deleted_at: "2026-12-01" }, true), false);
  assert.equal(shouldShowBookButton({ ...live, ritaja_org_slug: "Bad Slug" }, true), false);
  assert.equal(shouldShowBookButton({ ...live, ritaja_org_slug: null }, true), false);
});

test("profile completeness and owner nudge", () => {
  const complete = { bio: "Hello", languages: ["English"], session_fees: [{ type: "Individual", fee: 50, currency: "USD", duration_min: 50 }] };
  assert.equal(isProfileCompleteForBooking(complete), true);
  assert.equal(isProfileCompleteForBooking({ ...complete, bio: "  " }), false);
  assert.equal(isProfileCompleteForBooking({ ...complete, languages: [] }), false);
  assert.equal(isProfileCompleteForBooking({ ...complete, session_fees: [] }), false);
  assert.equal(isProfileCompleteForBooking({ ...complete, session_fees: [{ fee: 0 }] }), false);
  assert.equal(isProfileCompleteForBooking({ ...complete, session_fees: [], fee_amount: 40 }), true);

  const own = { ...complete, verification_status: "verified", booking_state: "none", ritaja_org_slug: null };
  assert.equal(shouldShowOwnerNudge(own, true), true);
  assert.equal(shouldShowOwnerNudge(own, false), false);
  assert.equal(shouldShowOwnerNudge({ ...own, verification_status: "pending" }, true), false);
  assert.equal(shouldShowOwnerNudge({ ...own, booking_dismissed_at: "2026-12-01" }, true), false);
  assert.equal(shouldShowOwnerNudge({ ...own, ritaja_org_slug: "dr-sharma", booking_state: "ready" }, true), false);
  assert.equal(shouldShowOwnerNudge({ ...own, booking_state: "unlinked" }, true), true);
});
