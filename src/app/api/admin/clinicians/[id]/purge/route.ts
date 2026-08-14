import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { createClient } from "@supabase/supabase-js";

// Permanent removal — only reachable from the Deleted tab, on a row that's
// already soft-deleted. This is the irreversible action; soft delete is not.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminEmail = await requireAdmin();
  const { id } = await params;
  const sb = getAdminSupabase();

  const { data: c } = await sb.from("clinicians").select("user_id, deleted_at").eq("id", id).single();
  if (!c || !c.deleted_at) {
    // Refuse to purge anything that isn't already soft-deleted — purge must
    // never be the first and only action taken against a clinician.
    return NextResponse.redirect(new URL("/admin/clinicians/deleted", req.url));
  }

  await sb.from("clinicians").delete().eq("id", id);

  if (c.user_id) {
    const authAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    await authAdmin.auth.admin.deleteUser(c.user_id);
  }

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "clinician_purged",
    target_id: id,
    payload: {},
  });

  return NextResponse.redirect(new URL("/admin/clinicians/deleted", req.url));
}
