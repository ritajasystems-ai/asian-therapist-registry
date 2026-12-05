import { NextRequest, NextResponse } from "next/server";
import { getRitajaConfig } from "./config";
import { MAX_BODY_BYTES, verifySignedRequest } from "./signing";
import { recordMessageId } from "./store";

/**
 * Shared front door for the signed Ritaja -> AsianTherapist endpoints.
 * Returns the parsed JSON body, or a ready-made error response.
 * Nothing about the body or signature is ever logged.
 */
export async function readSignedJson(
  req: NextRequest,
): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; response: NextResponse }> {
  const cfg = getRitajaConfig();
  if (!cfg) return { ok: false, response: NextResponse.json({ error: "not_configured" }, { status: 503 }) };

  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) {
    return { ok: false, response: NextResponse.json({ error: "too_large" }, { status: 413 }) };
  }
  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return { ok: false, response: NextResponse.json({ error: "too_large" }, { status: 413 }) };
  }

  let verified;
  try {
    verified = await verifySignedRequest({
      secret: cfg.secret,
      headers: req.headers,
      rawBody,
      recordMessageId,
    });
  } catch {
    return { ok: false, response: NextResponse.json({ error: "unavailable" }, { status: 503 }) };
  }
  if (!verified.ok) {
    return { ok: false, response: NextResponse.json({ error: "unauthorized" }, { status: 401 }) };
  }

  try {
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("shape");
    return { ok: true, body: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, response: NextResponse.json({ error: "bad_body" }, { status: 400 }) };
  }
}
