import { getAdminSupabase } from "@/lib/admin-auth";
import { expiryFor, hashCode } from "./codes";

/** Message ids are kept 15 minutes (contract); older ones are pruned opportunistically. */
const MESSAGE_ID_KEEP_MS = 15 * 60 * 1000;

/** Returns true the first time an id is seen, false if it was already recorded. */
export async function recordMessageId(id: string): Promise<boolean> {
  const sb = getAdminSupabase();
  const { error } = await sb.from("ritaja_link_message_ids").insert({ id });
  if (error) {
    if (error.code === "23505") return false;
    throw new Error(`replay store unavailable (${error.code ?? "error"})`);
  }
  if (Math.random() < 0.05) {
    const cutoff = new Date(Date.now() - MESSAGE_ID_KEEP_MS).toISOString();
    await sb.from("ritaja_link_message_ids").delete().lt("created_at", cutoff);
  }
  return true;
}

/** Stores a fresh code (hash only) and retires the clinician's older unused codes. */
export async function issueCode(clinicianId: string, code: string, now = new Date()): Promise<boolean> {
  const sb = getAdminSupabase();
  await sb
    .from("ritaja_link_codes")
    .update({ used_at: now.toISOString() })
    .eq("clinician_id", clinicianId)
    .is("used_at", null);
  const { error } = await sb.from("ritaja_link_codes").insert({
    clinician_id: clinicianId,
    code_hash: hashCode(code),
    expires_at: expiryFor(now),
  });
  return !error;
}

/**
 * Atomically consumes a code: one UPDATE that only matches an unused, unexpired
 * row, so two concurrent redeems cannot both succeed. Returns the clinician id.
 */
export async function consumeCode(code: string, now = new Date()): Promise<string | null> {
  const sb = getAdminSupabase();
  const { data, error } = await sb
    .from("ritaja_link_codes")
    .update({ used_at: now.toISOString() })
    .eq("code_hash", hashCode(code))
    .is("used_at", null)
    .gt("expires_at", now.toISOString())
    .select("clinician_id");
  if (error || !data || data.length !== 1) return null;
  return data[0].clinician_id as string;
}
