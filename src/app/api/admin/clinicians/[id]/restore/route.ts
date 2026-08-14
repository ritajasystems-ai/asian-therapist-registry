import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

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

  return NextResponse.redirect(new URL("/admin/clinicians/deleted", req.url));
}
