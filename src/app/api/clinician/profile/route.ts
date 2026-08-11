import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const admin = getAdminSupabase();
  const { data: clinician, error } = await admin
    .from("clinicians")
    .select("clinician_type, bio, affiliation, ethnicity, specialties, therapy_types, session_formats, countries_served, serve_global, fee_currency, fee_amount, session_fees, years_experience, availability_days, availability_from, availability_to, booking_methods, contact_email, contact_phone, contact_whatsapp, photo_url, linkedin_url, youtube_url, tiktok_url")
    .eq("email", user.email)
    .single();

  if (error || !clinician) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  return NextResponse.json({ clinician });
}

export async function PATCH(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const allowed = [
    "bio", "affiliation", "ethnicity", "specialties", "therapy_types",
    "session_formats", "countries_served", "serve_global", "fee_currency", "fee_amount",
    "session_fees", "years_experience",
    "availability_days", "availability_from", "availability_to", "booking_methods",
    "contact_email", "contact_phone", "contact_whatsapp",
    "photo_url", "linkedin_url", "youtube_url", "tiktok_url",
  ];
  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) update[key] = body[key];
  }

  const admin = getAdminSupabase();
  const { error } = await admin
    .from("clinicians")
    .update(update)
    .eq("email", user.email);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
