import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function uniqueSlug(base: string, admin: ReturnType<typeof getAdminSupabase>): Promise<string> {
  let slug = base;
  let i = 2;
  while (true) {
    const { data } = await admin.from("clinicians").select("id").eq("slug", slug).maybeSingle();
    if (!data) return slug;
    slug = `${base}-${i++}`;
  }
}

export async function POST(req: NextRequest) {
  // Rate limit: 3 clinician profile creations per IP per hour
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const rl = checkRateLimit(`signup:clinician:${ip}`, 3);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again later." },
      { status: 429 }
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const {
    first_name, last_name,
    clinician_type, degree,
    ethnicity, specialties, therapy_types, session_formats,
    fee_currency, fee_amount,
    bio, affiliation,
    countries_served, serve_global,
    availability_days, availability_from, availability_to,
    booking_methods, contact_email, contact_phone, contact_whatsapp,
    photo_url, linkedin_url, youtube_url, tiktok_url,
    plan,
  } = body;

  const fullName = [first_name, last_name].filter(Boolean).join(" ").trim();
  if (!fullName) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const admin = getAdminSupabase();
  const baseSlug = slugify(fullName);
  const slug = await uniqueSlug(baseSlug, admin);

  const { error } = await admin.from("clinicians").insert({
    user_id: user.id,
    slug,
    clinician_type: clinician_type ?? "psychologist",
    degree: degree ?? null,
    ethnicity: ethnicity ?? [],
    specialties: specialties ?? [],
    therapy_types: therapy_types ?? [],
    session_formats: session_formats ?? ["online"],
    fee_currency: fee_currency ?? "NPR",
    fee_amount: fee_amount ? Number(fee_amount) : null,
    bio: bio ?? null,
    affiliation: affiliation ?? null,
    countries_served: countries_served ?? [],
    serve_global: serve_global ?? false,
    availability_days: availability_days ?? [],
    availability_from: availability_from ?? "09:00",
    availability_to: availability_to ?? "17:00",
    booking_methods: booking_methods ?? ["platform"],
    contact_email: contact_email ?? null,
    contact_phone: contact_phone ?? null,
    contact_whatsapp: contact_whatsapp ?? null,
    photo_url: photo_url ?? null,
    linkedin_url: linkedin_url ?? null,
    youtube_url: youtube_url ?? null,
    tiktok_url: tiktok_url ?? null,
    country: serve_global ? "Global" : (countries_served?.[0] ?? "Other"),
    subscription_tier: plan === "featured" ? "featured" : plan === "professional" ? "professional" : "free",
    verification_status: "pending",
    accepting_patients: true,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Update profile account_type to clinician (step 1 creates it as 'patient')
  await admin.from("profiles").update({ account_type: "clinician", full_name: fullName }).eq("id", user.id);

  return NextResponse.json({ ok: true, slug });
}
