import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

const ALLOWED_KEYS = ["cloudflare_enabled"] as const;
type AllowedKey = (typeof ALLOWED_KEYS)[number];

export async function GET() {
  await requireAdmin();
  const admin = getAdminSupabase();
  const { data } = await admin
    .from("platform_settings")
    .select("setting_key, value")
    .in("setting_key", ALLOWED_KEYS as unknown as string[]);

  const settings: Record<string, string> = {};
  for (const row of data ?? []) settings[row.setting_key] = row.value;
  if (!("cloudflare_enabled" in settings)) settings["cloudflare_enabled"] = "false";
  return NextResponse.json({ settings });
}

export async function POST(req: NextRequest) {
  await requireAdmin();
  const body = await req.json().catch(() => ({}));
  const { key, value } = body as { key: string; value: string };

  if (!ALLOWED_KEYS.includes(key as AllowedKey)) {
    return NextResponse.json({ error: "Unknown setting key" }, { status: 400 });
  }

  const admin = getAdminSupabase();
  const { error } = await admin.from("platform_settings").upsert(
    { setting_key: key, value: String(value), updated_at: new Date().toISOString() },
    { onConflict: "setting_key" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
