import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { notifyRitajaIfLinked } from "@/lib/ritaja-link/client";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminEmail = await requireAdmin();
  const { id } = await params;
  const sb = getAdminSupabase();

  const { data: c } = await sb.from("clinicians").select("id").eq("id", id).single();
  if (!c) return NextResponse.redirect(new URL("/admin/clinicians", req.url));

  // Soft delete: hide from every listing (public via RLS, admin via deleted_at
  // filters) without touching the auth account, so this can be undone from the
  // Deleted tab. Permanently removing the account is a separate, rarer action.
  await sb.from("clinicians").update({ deleted_at: new Date().toISOString() }).eq("id", id);

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "clinician_deleted",
    target_id: id,
    payload: {},
  });

  await notifyRitajaIfLinked(id, ["clinician_paused"]);

  return NextResponse.redirect(new URL("/admin/clinicians", req.url));
}
