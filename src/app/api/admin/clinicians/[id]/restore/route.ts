import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { notifyRitajaIfLinked } from "@/lib/ritaja-link/client";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminEmail = await requireAdmin();
  const { id } = await params;
  const sb = getAdminSupabase();

  await sb.from("clinicians").update({ deleted_at: null }).eq("id", id);

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "clinician_restored",
    target_id: id,
    payload: {},
  });

  // A restored clinician who is still verified becomes visible again; tell Ritaja.
  const { data: restored } = await sb.from("clinicians").select("verification_status").eq("id", id).single();
  if (restored?.verification_status === "verified") {
    await notifyRitajaIfLinked(id, ["clinician_unpaused", "accepting_changed"]);
  }

  return NextResponse.redirect(new URL("/admin/clinicians/deleted", req.url));
}
