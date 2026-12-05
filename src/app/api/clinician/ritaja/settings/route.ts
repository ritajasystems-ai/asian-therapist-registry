import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { getSignupSessionUser } from "@/lib/signup-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRitajaConfig } from "@/lib/ritaja-link/config";
import { isLinked } from "@/lib/ritaja-link/booking";
import { sendRitajaEvent } from "@/lib/ritaja-link/client";
import { isSameOrigin } from "@/lib/ritaja-link/same-origin";

export const dynamic = "force-dynamic";

/** Clinician-only controls: show/hide switch, "Not for me", and Disconnect. */
export async function POST(req: NextRequest) {
  if (!getRitajaConfig()) return NextResponse.json({ error: "not_available" }, { status: 503 });
  if (!isSameOrigin(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const user = await getSignupSessionUser(req);
  if (!user?.id) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!checkRateLimit(`ritaja-settings:${user.id}`, 30, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const action = typeof body?.action === "string" ? body.action : "";

  const sb = getAdminSupabase();
  const { data: c } = await sb
    .from("clinicians")
    .select("id, user_id, ritaja_org_slug, booking_state")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!c || c.user_id !== user.id) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  if (action === "dismiss") {
    await sb.from("clinicians").update({ booking_dismissed_at: new Date().toISOString() }).eq("id", c.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "show") {
    if (typeof body.value !== "boolean") return NextResponse.json({ error: "bad_value" }, { status: 400 });
    if (!isLinked(c)) return NextResponse.json({ error: "not_linked" }, { status: 409 });
    await sb.from("clinicians").update({ booking_show: body.value }).eq("id", c.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "disconnect") {
    if (!isLinked(c) && c.booking_state !== "pending") return NextResponse.json({ error: "not_linked" }, { status: 409 });
    // Tell Ritaja first; a failure must not leave the clinician stuck, so we clear locally regardless.
    await sendRitajaEvent({ type: "clinician_unlinked", clinician_id: c.id });
    await sb
      .from("clinicians")
      .update({
        ritaja_org_slug: null,
        booking_state: "unlinked",
        booking_hidden_reason: null,
        ritaja_linked_at: null,
      })
      .eq("id", c.id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "bad_action" }, { status: 400 });
}
