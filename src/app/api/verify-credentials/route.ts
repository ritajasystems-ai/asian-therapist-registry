import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { license_number, issuing_council } = body as Record<string, string>;
  if (!license_number?.trim() || !issuing_council?.trim()) {
    return NextResponse.json({ error: "license_number and issuing_council are required" }, { status: 400 });
  }

  const admin = getAdminSupabase();
  const { error } = await admin
    .from("clinicians")
    .update({
      license_number: license_number.trim(),
      license_council: issuing_council.trim(),
      verification_status: "pending",
    })
    .eq("email", user.email);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
