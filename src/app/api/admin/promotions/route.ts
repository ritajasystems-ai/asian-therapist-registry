import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export async function GET() {
  await requireAdmin();
  const admin = getAdminSupabase();
  const { data } = await admin
    .from("platform_settings")
    .select("free_premium_enabled, free_premium_until, free_premium_label, updated_at, updated_by")
    .eq("id", 1)
    .single();
  return NextResponse.json({ settings: data ?? null });
}

export async function POST(req: NextRequest) {
  const email = await requireAdmin();
  const body = await req.json().catch(() => ({}));
  const { free_premium_enabled, free_premium_until, free_premium_label } = body as Record<string, unknown>;

  const admin = getAdminSupabase();
  const { error } = await admin
    .from("platform_settings")
    .upsert({
      id: 1,
      free_premium_enabled: Boolean(free_premium_enabled),
      free_premium_until: free_premium_until ?? null,
      free_premium_label: free_premium_label ?? null,
      updated_at: new Date().toISOString(),
      updated_by: email,
    });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
