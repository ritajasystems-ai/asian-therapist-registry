import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSignupSessionUser } from "@/lib/signup-auth";
import { profilePhotoValidationError } from "@/lib/clinician-avatar";
import { cleanCity, cleanLanguages } from "@/lib/clinician-languages";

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
  const user = await getSignupSessionUser(req);
  if (!user?.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Rate limit authenticated profile submissions (3 per user per hour)
  const rl = checkRateLimit(`signup:clinician:${user.id}`, 3);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again later." },
      { status: 429 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  const body = await req.json().catch(() => ({}));
  const {
    title, first_name, middle_name, last_name,
    clinician_type, degree,
    ethnicity, specialties, therapy_types, session_formats,
    fee_currency, fee_amount,
    bio, affiliation,
    countries_served, serve_global,
    availability_days, availability_from, availability_to,
    booking_methods, contact_email, contact_phone, contact_whatsapp,
    photo_url, linkedin_url, youtube_url, tiktok_url,
    plan, promo_code,
  } = body;

  const fullName = [title, first_name, middle_name, last_name].filter(Boolean).join(" ").trim();
  if (!first_name || !String(first_name).trim()) {
    return NextResponse.json({ error: "First name is required" }, { status: 400 });
  }
  if (!last_name || !String(last_name).trim()) {
    return NextResponse.json({ error: "Last name is required" }, { status: 400 });
  }
  if (!degree || !String(degree).trim()) {
    return NextResponse.json({ error: "Degree / qualification is required" }, { status: 400 });
  }
  const languages = cleanLanguages(body.languages);
  if (languages.length === 0) {
    return NextResponse.json({ error: "Languages: at least one is required" }, { status: 400 });
  }
  if (fee_amount === null || fee_amount === undefined || Number(fee_amount) <= 0) {
    return NextResponse.json({ error: "Session fee: please enter your fee amount" }, { status: 400 });
  }
  if (!bio || !String(bio).trim()) {
    return NextResponse.json({ error: "Short bio is required" }, { status: 400 });
  }
  if (!Array.isArray(specialties) || specialties.length === 0) {
    return NextResponse.json({ error: "Specialties: at least one is required" }, { status: 400 });
  }
  if (!serve_global && (!Array.isArray(countries_served) || countries_served.length === 0)) {
    return NextResponse.json({ error: "Countries / regions you serve: at least one is required, or mark as fully online" }, { status: 400 });
  }
  const photoErr = profilePhotoValidationError(typeof photo_url === "string" ? photo_url : null);
  if (photoErr) return NextResponse.json({ error: photoErr }, { status: 400 });

  const admin = getAdminSupabase();
  const baseSlug = slugify(fullName);
  const slug = await uniqueSlug(baseSlug, admin);

  // Validate promo code (if provided) before creating the profile
  let appliedPromo: { id: string; grants_tier: string; grant_days: number } | null = null;
  const normalizedCode = typeof promo_code === "string" ? promo_code.trim().toUpperCase() : "";
  if (normalizedCode) {
    const { data: promo } = await admin
      .from("promo_codes")
      .select("id, grants_tier, grant_days, active, max_redemptions, redemption_count, expires_at")
      .eq("code", normalizedCode)
      .maybeSingle();
    if (!promo) {
      return NextResponse.json({ error: "Invalid promo code." }, { status: 400 });
    }
    if (!promo.active) {
      return NextResponse.json({ error: "This promo code is no longer active." }, { status: 400 });
    }
    if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
      return NextResponse.json({ error: "This promo code has expired." }, { status: 400 });
    }
    if (promo.max_redemptions != null && promo.redemption_count >= promo.max_redemptions) {
      return NextResponse.json({ error: "This promo code has reached its redemption limit." }, { status: 400 });
    }
    appliedPromo = { id: promo.id, grants_tier: promo.grants_tier, grant_days: promo.grant_days };
  }

  const promoUntil = appliedPromo
    ? new Date(Date.now() + appliedPromo.grant_days * 24 * 60 * 60 * 1000).toISOString()
    : null;

  const { data: inserted, error } = await admin.from("clinicians").insert({
    user_id: user.id,
    slug,
    full_name: fullName,
    email: user.email,
    clinician_type: clinician_type ?? "psychologist",
    degree: degree ?? null,
    ethnicity: ethnicity ?? [],
    languages,
    city: cleanCity(body.city),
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
    subscription_tier: appliedPromo
      ? appliedPromo.grants_tier
      : plan === "featured" ? "featured" : plan === "professional" ? "professional" : "free",
    promo_granted_until: promoUntil,
    promo_code_used: appliedPromo ? normalizedCode : null,
    verification_status: "pending",
    accepting_patients: true,
    signup_ip: ip !== "unknown" ? ip : null,
    signup_country: req.headers.get("x-vercel-ip-country") ?? null,
  }).select("id").single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const initialTier = appliedPromo
    ? appliedPromo.grants_tier
    : plan === "featured" ? "featured" : plan === "professional" ? "professional" : "free";
  const TIER_PRICE_NPR: Record<string, number> = { free: 0, professional: 999, featured: 2499 };
  if (inserted?.id) {
    await admin.from("subscriptions").insert({
      clinician_id: inserted.id,
      tier: initialTier,
      currency: "NPR",
      amount: TIER_PRICE_NPR[initialTier] ?? null,
      active: true,
    });
  }

  // Update profile account_type to clinician (step 1 creates it as 'patient')
  await admin.from("profiles").update({ account_type: "clinician", full_name: fullName }).eq("id", user.id);

  if (appliedPromo && inserted?.id) {
    await admin.from("promo_code_redemptions").insert({
      promo_code_id: appliedPromo.id,
      clinician_id: inserted.id,
      granted_tier: appliedPromo.grants_tier,
      granted_until: promoUntil,
    });
    await admin.rpc("increment_promo_redemption_count", { p_promo_id: appliedPromo.id });
  }

  return NextResponse.json({ ok: true, slug });
}
