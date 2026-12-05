import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { isValidOrgSlug, clean } from "@/lib/ritaja-link/booking";
import { readSignedJson } from "@/lib/ritaja-link/inbound";
import { sendLinkedEmail, sendUnlinkedEmail } from "@/lib/ritaja-link/emails";

export const dynamic = "force-dynamic";

const TYPES = ["linked", "ready", "hidden", "unlinked"] as const;
type EventType = (typeof TYPES)[number];

/** Ritaja -> AT, signed. Contract section 5. */
export async function POST(req: NextRequest) {
  const parsed = await readSignedJson(req);
  if (!parsed.ok) return parsed.response;
  const { type, clinician_id, org_slug, reason } = parsed.body as Record<string, unknown>;

  if (typeof type !== "string" || !(TYPES as readonly string[]).includes(type)) {
    return NextResponse.json({ error: "bad_type" }, { status: 400 });
  }
  if (typeof clinician_id !== "string" || clinician_id.length === 0 || clinician_id.length > 80) {
    return NextResponse.json({ error: "bad_clinician" }, { status: 400 });
  }
  const kind = type as EventType;
  if (kind === "linked" && !isValidOrgSlug(org_slug)) {
    return NextResponse.json({ error: "bad_slug" }, { status: 400 });
  }

  const sb = getAdminSupabase();
  const { data: c } = await sb
    .from("clinicians")
    .select("id, full_name, email, ritaja_org_slug, booking_state")
    .eq("id", clinician_id)
    .maybeSingle();
  if (!c) return NextResponse.json({ error: "unknown_clinician" }, { status: 404 });

  if (kind === "linked") {
    const keepState = c.booking_state === "ready" || c.booking_state === "hidden";
    await sb
      .from("clinicians")
      .update({
        ritaja_org_slug: org_slug as string,
        ritaja_linked_at: new Date().toISOString(),
        booking_state: keepState ? c.booking_state : "pending",
      })
      .eq("id", c.id);
    if (c.email) {
      try {
        await sendLinkedEmail(c.email, c.full_name);
      } catch (e) {
        console.error("[ritaja-link] linked email failed:", e instanceof Error ? e.name : "error");
      }
    }
  } else if (kind === "ready" || kind === "hidden") {
    // A link is only trusted once a slug is stored. If the "linked" message was lost,
    // adopt a valid slug sent with this event, but only for a clinician who started setup.
    const slug = isValidOrgSlug(c.ritaja_org_slug)
      ? c.ritaja_org_slug
      : c.booking_state === "pending" && isValidOrgSlug(org_slug)
        ? org_slug
        : null;
    if (!slug) return NextResponse.json({ error: "not_linked" }, { status: 409 });
    await sb
      .from("clinicians")
      .update({
        ritaja_org_slug: slug,
        booking_state: kind,
        booking_hidden_reason: kind === "hidden" ? clean(reason, 200) : null,
        ...(isValidOrgSlug(c.ritaja_org_slug) ? {} : { ritaja_linked_at: new Date().toISOString() }),
      })
      .eq("id", c.id);
  } else {
    await sb
      .from("clinicians")
      .update({
        ritaja_org_slug: null,
        booking_state: "unlinked",
        booking_hidden_reason: null,
        ritaja_linked_at: null,
      })
      .eq("id", c.id);
    if (c.email) {
      try {
        await sendUnlinkedEmail(c.email, c.full_name);
      } catch (e) {
        console.error("[ritaja-link] unlinked email failed:", e instanceof Error ? e.name : "error");
      }
    }
  }

  return NextResponse.json({ ok: true });
}
