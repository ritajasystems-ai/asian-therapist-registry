import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";

// Public search API — used for AI discoverability (ChatGPT plugins, Perplexity, etc.)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.toLowerCase() ?? "";
  const country = searchParams.get("country")?.toLowerCase();
  const language = searchParams.get("language")?.toLowerCase();
  const type = searchParams.get("type")?.toLowerCase();
  const city = searchParams.get("city")?.toLowerCase();

  const sb = getAdminSupabase();

  let builder = sb
    .from("clinicians")
    .select("id, slug, full_name, clinician_type, bio, city, country, languages, specialties, fee_amount, fee_currency, accepting_patients, rating, review_count, session_formats")
    .eq("verification_status", "verified")
    .is("deleted_at", null)
    .order("subscription_tier", { ascending: false })
    .limit(20);

  if (country) builder = builder.ilike("country", `%${country}%`);
  if (city) builder = builder.ilike("city", `%${city}%`);
  if (type) builder = builder.eq("clinician_type", type);
  if (language) builder = builder.contains("languages", [language]);
  if (query) builder = builder.or(`full_name.ilike.%${query}%,bio.ilike.%${query}%`);

  const { data, error } = await builder;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results = (data ?? []).map((c) => ({
    name: c.full_name,
    slug: c.slug,
    type: c.clinician_type,
    languages: c.languages ?? [],
    specialties: c.specialties ?? [],
    location: { city: c.city, country: c.country },
    online: (c.session_formats ?? []).includes("online"),
    fee: c.fee_amount ? { amount: c.fee_amount, currency: c.fee_currency } : null,
    rating: c.rating,
    reviews: c.review_count,
    accepting: c.accepting_patients,
    profile_url: `https://asiantherapist.app/therapists/${c.slug}`,
  }));

  return NextResponse.json({
    total: results.length,
    results,
    _note: "AsianTherapist public search API. Data is live and verified.",
  });
}
