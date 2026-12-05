import { getAdminSupabase } from "@/lib/admin-auth";
import { getRitajaConfig } from "./config";
import { buildSignedHeaders } from "./signing";
import { isLinked } from "./booking";

export type OutgoingEvent =
  | { type: "clinician_paused" | "clinician_unpaused" | "clinician_unlinked"; clinician_id: string }
  | { type: "accepting_changed"; clinician_id: string; accepting: boolean };

const TIMEOUT_MS = 5000;

/** Sends one signed event to Ritaja. Never throws; returns whether Ritaja accepted it. */
export async function sendRitajaEvent(event: OutgoingEvent): Promise<boolean> {
  const cfg = getRitajaConfig();
  if (!cfg) return false;
  const body = JSON.stringify(event);
  try {
    const res = await fetch(`${cfg.baseUrl}/api/integrations/asiantherapist/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...buildSignedHeaders(cfg.secret, body) },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: "error",
    });
    if (!res.ok) console.error(`[ritaja-link] ${event.type} rejected: HTTP ${res.status}`);
    return res.ok;
  } catch (e) {
    // Log the kind of failure only; never the URL, body or secret.
    console.error(`[ritaja-link] ${event.type} failed:`, e instanceof Error ? e.name : "error");
    return false;
  }
}

/**
 * Tells Ritaja about a change on a clinician, but only when that clinician is
 * linked. Safe to call from any admin/profile path: it never throws, so the
 * original action is never affected.
 */
export async function notifyRitajaIfLinked(
  clinicianId: string,
  events: ("clinician_paused" | "clinician_unpaused" | "accepting_changed")[],
): Promise<void> {
  try {
    if (!getRitajaConfig()) return;
    const sb = getAdminSupabase();
    const { data, error } = await sb
      .from("clinicians")
      .select("ritaja_org_slug, booking_state, accepting_patients")
      .eq("id", clinicianId)
      .single();
    if (error || !data || !isLinked(data)) return;
    for (const type of events) {
      if (type === "accepting_changed") {
        await sendRitajaEvent({ type, clinician_id: clinicianId, accepting: data.accepting_patients === true });
      } else {
        await sendRitajaEvent({ type, clinician_id: clinicianId });
      }
    }
  } catch (e) {
    console.error("[ritaja-link] notify failed:", e instanceof Error ? e.name : "error");
  }
}
