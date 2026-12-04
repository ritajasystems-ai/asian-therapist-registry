import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { tryGetAdminSupabase } from "@/lib/admin-auth";

// language slug → display label
const LANGUAGE_MAP: Record<string, string> = {
  nepali: "Nepali",
  hindi: "Hindi",
  mandarin: "Mandarin",
  cantonese: "Cantonese",
  bengali: "Bengali",
  urdu: "Urdu",
  punjabi: "Punjabi",
  tamil: "Tamil",
  telugu: "Telugu",
  marathi: "Marathi",
  korean: "Korean",
  japanese: "Japanese",
  tagalog: "Tagalog",
  vietnamese: "Vietnamese",
  thai: "Thai",
  malay: "Malay",
  indonesian: "Indonesian",
  sinhalese: "Sinhala",
  burmese: "Burmese",
  farsi: "Farsi",
  khmer: "Khmer",
};

// city slug → display label + country
const CITY_MAP: Record<string, { city: string; country: string }> = {
  london: { city: "London", country: "UK" },
  sydney: { city: "Sydney", country: "Australia" },
  melbourne: { city: "Melbourne", country: "Australia" },
  toronto: { city: "Toronto", country: "Canada" },
  vancouver: { city: "Vancouver", country: "Canada" },
  "new-york": { city: "New York", country: "USA" },
  "new-york-city": { city: "New York City", country: "USA" },
  dubai: { city: "Dubai", country: "UAE" },
  singapore: { city: "Singapore", country: "Singapore" },
  "kuala-lumpur": { city: "Kuala Lumpur", country: "Malaysia" },
  "hong-kong": { city: "Hong Kong", country: "Hong Kong" },
  kathmandu: { city: "Kathmandu", country: "Nepal" },
  delhi: { city: "Delhi", country: "India" },
  mumbai: { city: "Mumbai", country: "India" },
  dhaka: { city: "Dhaka", country: "Bangladesh" },
  lahore: { city: "Lahore", country: "Pakistan" },
  karachi: { city: "Karachi", country: "Pakistan" },
  colombo: { city: "Colombo", country: "Sri Lanka" },
  manchester: { city: "Manchester", country: "UK" },
  birmingham: { city: "Birmingham", country: "UK" },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ language: string; city: string }>;
}): Promise<Metadata> {
  const { language, city } = await params;
  const lang = LANGUAGE_MAP[language];
  const loc = CITY_MAP[city];
  if (!lang || !loc) return { title: "AsianTherapist" };
  return {
    title: `${lang}-speaking therapists in ${loc.city} | AsianTherapist`,
    description: `Find verified ${lang}-speaking psychologists and psychiatrists in ${loc.city}, ${loc.country}. Browse profiles, read reviews, and book online or in-person sessions.`,
  };
}

export default async function LanguageCityPage({
  params,
}: {
  params: Promise<{ language: string; city: string }>;
}) {
  const { language, city } = await params;
  const lang = LANGUAGE_MAP[language];
  const loc = CITY_MAP[city];

  if (!lang || !loc) notFound();

  // Fetch clinicians who list this language and serve this country/city
  const admin = tryGetAdminSupabase();
  if (!admin) return <div style={{ padding: 40, textAlign: "center" }}>Loading...</div>;
  const { data: clinicians } = await admin
    .from("clinicians")
    .select("full_name, slug, clinician_type, specialties, session_formats, fee_amount, fee_currency, bio, photo_url, subscription_tier, verification_status, languages_spoken, countries_served, city")
    .contains("languages_spoken", [lang])
    .or(`countries_served.cs.{"${loc.country}"},serve_global.eq.true`)
    .eq("verification_status", "verified")
    .is("deleted_at", null)
    .eq("accepting_patients", true)
    .order("subscription_tier", { ascending: false })
    .limit(20);

  const results = clinicians ?? [];

  const schemaJson = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": `${lang}-speaking therapists in ${loc.city}`,
    "itemListElement": results.slice(0, 10).map((c, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "item": {
        "@type": "Physician",
        "name": c.full_name,
        "url": `https://asiantherapist.app/therapists/${c.slug}`,
        "medicalSpecialty": c.clinician_type,
        "availableService": { "@type": "MedicalTherapy", "name": "Psychotherapy" },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }}
      />
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px 80px" }}>
        <nav style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 24 }}>
          <Link href="/therapists" style={{ color: "var(--accent-fg)" }}>Directory</Link>
          {" / "}
          <span>{lang}-speaking / {loc.city}</span>
        </nav>

        <h1
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 30,
            fontWeight: 400,
            color: "var(--accent-fg)",
            margin: "0 0 12px",
            lineHeight: 1.3,
          }}
        >
          {lang}-speaking therapists in {loc.city}
        </h1>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", maxWidth: 600, lineHeight: 1.7, margin: "0 0 36px" }}>
          Browse verified {lang}-speaking psychologists and psychiatrists available in {loc.city}, {loc.country}.
          All clinicians are manually reviewed. Filter by speciality and session format on the{" "}
          <Link href="/search" style={{ color: "var(--accent-fg)" }}>search page</Link>.
        </p>

        {results.length === 0 ? (
          <div
            style={{
              borderRadius: 16,
              border: "1px solid var(--border)",
              padding: "48px 32px",
              textAlign: "center",
              background: "var(--ground)",
            }}
          >
            <p style={{ fontSize: 15, color: "var(--text-secondary)", marginBottom: 16 }}>
              No verified {lang}-speaking therapists are listed for {loc.city} yet.
            </p>
            <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 24 }}>
              Are you a {lang}-speaking therapist working in {loc.city}?
            </p>
            <Link
              href="/signup/clinician"
              style={{
                display: "inline-block",
                background: "#E8A04A",
                color: "#0F2E38",
                padding: "10px 24px",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              List your practice →
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {results.map((c) => {
              const isPremium = c.subscription_tier === "professional" || c.subscription_tier === "featured";
              const initials = c.full_name.split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase();
              return (
                <Link
                  key={c.slug}
                  href={`/therapists/${c.slug}`}
                  style={{ textDecoration: "none" }}
                >
                  <div
                    style={{
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: 16,
                      padding: "20px 24px",
                      display: "flex",
                      gap: 20,
                      alignItems: "flex-start",
                      transition: "border-color 0.15s",
                    }}
                  >
                    {isPremium && c.photo_url ? (
                      <img
                        src={c.photo_url}
                        alt={c.full_name}
                        style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: "50%",
                          background: "#E6F2F5",
                          color: "#1B4F5C",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "Georgia, serif",
                          fontSize: 18,
                          flexShrink: 0,
                        }}
                      >
                        {initials}
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontFamily: "Georgia, serif", fontSize: 17, color: "var(--accent-fg)", fontWeight: 400 }}>
                          {c.full_name}
                        </span>
                        {c.verification_status === "verified" && (
                          <span style={{ fontSize: 11, background: "#F0FFF4", color: "#276749", border: "1px solid #C6F6D5", borderRadius: 6, padding: "1px 7px" }}>
                            Verified
                          </span>
                        )}
                        {isPremium && (
                          <span style={{ fontSize: 11, background: "#FFF8F0", color: "#C05621", border: "1px solid #FDE8C8", borderRadius: 6, padding: "1px 7px" }}>
                            Featured
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 3 }}>
                        {c.clinician_type?.charAt(0).toUpperCase() + c.clinician_type?.slice(1) || "Clinician"}
                      </div>
                      {c.bio && (
                        <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "8px 0 0", lineHeight: 1.6, maxWidth: 580 }}>
                          {c.bio.slice(0, 180)}{c.bio.length > 180 ? "…" : ""}
                        </p>
                      )}
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
                        {(c.specialties ?? []).slice(0, 3).map((s: string) => (
                          <span key={s} style={{ fontSize: 11, background: "var(--teal-50)", color: "var(--accent-fg)", borderRadius: 6, padding: "2px 8px" }}>{s}</span>
                        ))}
                        {(c.session_formats ?? []).includes("online") && (
                          <span style={{ fontSize: 11, background: "var(--ground)", color: "var(--text-muted)", borderRadius: 6, padding: "2px 8px" }}>Online</span>
                        )}
                      </div>
                    </div>
                    {c.fee_amount && (
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{ fontFamily: "Georgia, serif", fontSize: 16, color: "var(--accent-fg)" }}>
                          {c.fee_currency} {c.fee_amount.toLocaleString()}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>per session</div>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* CTA for clinicians */}
        <div
          style={{
            marginTop: 48,
            borderRadius: 16,
            padding: "32px",
            background: "linear-gradient(135deg, #1B4F5C, #0D3340)",
            color: "#fff",
          }}
        >
          <h3 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>
            Are you a {lang}-speaking therapist?
          </h3>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", margin: "0 0 20px", maxWidth: 480 }}>
            Join the AsianTherapist directory. Free to list. Reach {lang}-speaking clients in {loc.city} and beyond.
          </p>
          <Link
            href="/signup/clinician"
            style={{
              display: "inline-block",
              background: "#E8A04A",
              color: "#0F2E38",
              padding: "10px 24px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            List your practice →
          </Link>
        </div>
      </main>
    </>
  );
}
