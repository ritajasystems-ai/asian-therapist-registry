import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const sb = getAdminSupabase();

  // Get the clinician's user_id and email before deleting
  const { data: c } = await sb.from("clinicians").select("user_id, email").eq("id", id).single();
  if (!c) return NextResponse.redirect(new URL("/admin/clinicians", req.url));

  // Delete clinician row (cascades to related tables)
  await sb.from("clinicians").delete().eq("id", id);

  // Delete the Supabase auth user
  if (c.user_id) {
    const authAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    await authAdmin.auth.admin.deleteUser(c.user_id);
  }

  return NextResponse.redirect(new URL("/admin/clinicians", req.url));
}
