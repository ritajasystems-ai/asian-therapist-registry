import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminSupabase } from "@/lib/admin-auth";

// Platform-level feature flags stored in the `platform_settings` table.
// Table DDL (run once in Supabase SQL Editor):
//   create table if not exists platform_settings (
//     key text primary key,
//     value text not null,
//     updated_at timestamptz default now()
//   );

const ALLOWED_KEYS = ["cloudflare_enabled"] as const;
type AllowedKey = (typeof ALLOWED_KEYS)[number];

async function getSetting(key: AllowedKey): Promise<string | null> {
  const admin = getAdminSupabase();
  const { data } = await admin
    .from("platform_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  return data?.value ?? null;
}

export async function GET() {
  await requireAdmin();
  const admin = getAdminSupabase();
  const { data } = await admin
    .from("platform_settings")
    .select("key, value")
    .in("key", ALLOWED_KEYS as unknown as string[]);

  const settings: Record<string, string> = {};
  for (const row of data ?? []) settings[row.key] = row.value;
  // Fill defaults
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
    { key, value: String(value), updated_at: new Date().toISOString() },
    { onConflict: "key" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
