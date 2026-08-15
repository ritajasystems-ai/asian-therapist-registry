import { notFound } from "next/navigation";
import Link from "next/link";
import InquiryForm from "@/components/InquiryForm";
import CopyLinkButton from "@/components/CopyLinkButton";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { COUNTRY_BY_SLUG } from "@/lib/countries";
import CountryPage from "./CountryPage";
import { getPlatformSettings, isFreePremiumActive } from "@/lib/platform-settings";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const country = COUNTRY_BY_SLUG[slug];
  if (country) {
    return {
      title: `Therapists & Psychologists in ${country.country} | AsianTherapist`,
      description: country.description,
      alternates: { canonical: `/therapists/${slug}` },
    };
  }
  // clinician profile — fetch just the fields needed for title
  const sb = tryGetAdminSupabase();
  if (!sb) return { title: "AsianTherapist" };
  const { data: c } = await sb
    .from("clinicians")
    .select("full_name, clinician_type, city, country")
    .eq("slug", slug)
    .single();
  if (!c) return { title: "AsianTherapist" };
  const location = [c.city, c.country].filter(Boolean).join(", ");
  const type = c.clinician_type
    ? c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1)
    : "Therapist";
  return {
    title: `${c.full_name} — ${type}${location ? ` in ${location}` : ""} | AsianTherapist`,
    description: `Book a session with ${c.full_name}, a verified ${type.toLowerCase()} on AsianTherapist.`,
    alternates: { canonical: `/therapists/${slug}` },
  };
}

function stars(n: number, total = 5) {
  const full = Math.round(n);
  return "★".repeat(full) + "☆".repeat(total - full);
}

function maskName(name: string): string {
  const parts = (name ?? "Anonymous").trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return parts[0] + " " + parts[parts.length - 1][0] + ".";
}

function formatAvailability(days: string[], from: string, to: string): string {
  if (!days || days.length === 0) return "";
  const ordered = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const sorted = [...days].sort((a, b) => ordered.indexOf(a) - ordered.indexOf(b));
  return sorted.join(", ") + (from && to ? ` · ${from}–${to}` : "");
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

function avatarUrl(photoUrl: string | null, name: string | null): string {
  if (photoUrl) return photoUrl;
  const n = encodeURIComponent((name ?? "?").replace(/^Dr\.?\s*/i, "").trim());
  return `https://ui-avatars.com/api/?name=${n}&background=1B4F5C&color=ffffff&size=200&bold=true&font-size=0.4&rounded=true&format=png`;
}

const FORMAT_ICONS: Record<string, string> = {
  online: "🎥",
  in_person: "🏢",
  phone: "📞",
};
const FORMAT_LABELS: Record<string, string> = {
  online: "Online video",
  in_person: "In-person",
  phone: "Phone",
};
const BOOKING_ICONS: Record<string, string> = {
  platform: "💬",
  email: "✉️",
  whatsapp: "📱",
  phone: "📞",
};
const BOOKING_LABELS: Record<string, string> = {
  platform: "Via platform",
  email: "Email",
  whatsapp: "WhatsApp",
  phone: "Phone call",
};

export default async function SlugPage({ params }: PageProps) {
  const { slug } = await params;

  // ── Country page ─────────────────────────────────────────────────
  const country = COUNTRY_BY_SLUG[slug];
  if (country) {
    const sb = tryGetAdminSupabase();
    if (!sb) return <CountryPage country={country} clinicians={[]} />;
    const { data: clinicians } = await sb
      .from("clinicians")
      .select("id, slug, full_name, clinician_type, bio, city, country, languages, specialties, session_formats, fee_amount, fee_currency, accepting_patients, subscription_tier, verification_status, rating, review_count")
      .eq("verification_status", "verified")
      .ilike("country", country.country)
      .order("subscription_tier", { ascending: false })
      .limit(20);

    const base = "https://www.asiantherapist.app";
    const list = clinicians ?? [];
    const countryJsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Therapists", item: `${base}/therapists` },
          { "@type": "ListItem", position: 2, name: country.country, item: `${base}/therapists/${slug}` },
        ],
      },
      ...(list.length > 0
        ? [{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Therapists & Psychologists in ${country.country}`,
            itemListElement: list.map((cl, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${base}/therapists/${cl.slug}`,
              name: cl.full_name,
            })),
          }]
        : []),
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `How do I find a therapist in ${country.country}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `AsianTherapist lists verified psychologists and psychiatrists in ${country.country}, searchable by language, city and specialty. Every listed clinician has had their credentials manually reviewed before appearing in the directory.`,
            },
          },
          {
            "@type": "Question",
            name: `Can I get therapy in ${country.primary_languages[0]}${country.primary_languages[1] ? ` or ${country.primary_languages[1]}` : ""}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Yes — clinicians on AsianTherapist list the languages they practice in, including ${country.primary_languages.slice(0, 3).join(", ")}. You can filter search results by language to find a culturally and linguistically matched therapist.`,
            },
          },
          {
            "@type": "Question",
            name: `Are online therapy sessions available in ${country.country}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Many clinicians offer online video sessions in addition to in-person appointments in cities such as ${country.major_cities.slice(0, 3).join(", ")}. Each profile shows the session formats offered and how to book.`,
            },
          },
        ],
      },
    ];

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(countryJsonLd) }} />
        <CountryPage country={country} clinicians={list} />
      </>
    );
  }

  // ── Clinician profile ─────────────────────────────────────────────
  const sb = tryGetAdminSupabase();
  if (!sb) notFound();

  const { data: c } = await sb
    .from("clinicians")
    .select(`
      id, full_name, slug, clinician_type, degree, bio, email,
      ethnicity, languages, specialties, therapy_types, session_formats,
      fee_amount, fee_currency, session_fees, accepting_patients,
      verification_status, subscription_tier,
      affiliation, countries_served, serve_global,
      availability_days, availability_from, availability_to,
      booking_methods, contact_email, contact_phone, contact_whatsapp,
      rating, review_count, years_experience, license_number,
      country, city,
      photo_url, linkedin_url, youtube_url, tiktok_url
    `)
    .eq("slug", slug)
    .single();

  if (!c) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isOwnProfile = !!user?.email && user.email === c.email;

  const { data: revs } = await sb
    .from("reviews")
    .select("id, patient_name, rating, body, created_at")
    .eq("clinician_id", c.id)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  const publishedReviews = revs ?? [];
  const aggRating = c.rating ?? null;
  const reviewCount = c.review_count ?? publishedReviews.length;
  const ini = initials(c.full_name ?? "?");
  const isVerified = c.verification_status === "verified";
  const platformSettings = await getPlatformSettings();
  const isPremium =
    isFreePremiumActive(platformSettings) ||
    c.subscription_tier === "professional" ||
    c.subscription_tier === "featured";

  const availStr = formatAvailability(
    c.availability_days ?? [],
    c.availability_from ?? "",
    c.availability_to ?? ""
  );

  const locationStr = [c.city, c.country].filter(Boolean).join(", ");

  const credentialParts = [
    c.degree,
    c.clinician_type
      ? c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1)
      : null,
    c.years_experience ? `${c.years_experience} yrs experience` : null,
    isVerified && c.license_number ? `Lic. ${c.license_number}` : null,
  ].filter(Boolean);

  // Normalise session fees — fall back to flat fee_amount if no session_fees set
  interface SessionFee { type: string; fee: number; currency: string; duration_min: number }
  const sessionFees: SessionFee[] = Array.isArray(c.session_fees) && c.session_fees.length > 0
    ? c.session_fees
    : c.fee_amount
      ? [{ type: "Session", fee: c.fee_amount, currency: c.fee_currency ?? "NPR", duration_min: 60 }]
      : [];

  const feeStr = c.fee_amount
    ? `${c.fee_currency ?? "NPR"} ${c.fee_amount.toLocaleString()}`
    : null;

  // Countries shown on profile
  const countriesDisplay = c.serve_global
    ? ["Global (online)"]
    : (c.countries_served ?? []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: c.full_name,
    description: c.bio,
    medicalSpecialty: c.specialties,
    availableLanguage: c.languages,
    ...(locationStr ? { address: { "@type": "PostalAddress", addressLocality: locationStr } } : {}),
    ...(feeStr ? { priceRange: feeStr } : {}),
    ...(aggRating && reviewCount > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: aggRating, reviewCount } }
      : {}),
  };

  return (
    <>
      {isOwnProfile && (
        <div style={{ background: "var(--teal-700)" }}>
          <div style={{ maxWidth: 1160, margin: "0 auto", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.85)" }}>You&apos;re viewing your own public profile.</span>
            <Link href="/dashboard/clinician/edit-profile" style={{ fontSize: 13, fontWeight: 600, color: "#fff", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
              ← Back to edit profile
            </Link>
          </div>
        </div>
      )}
      <div
        style={{
          maxWidth: 1160,
          margin: "0 auto",
          padding: "24px 16px 64px",
        }}
        className="profile-grid"
      >
        {/* ── LEFT COLUMN ── */}
        <div className="profile-left" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* 1. HERO */}
          <div style={{ borderRadius: 16, border: "1px solid var(--border)", overflow: "hidden", background: "var(--surface)" }}>
            {/* Gradient band */}
            <div style={{ height: 96, background: "linear-gradient(135deg, #1B4F5C 0%, #2E7D8E 100%)" }} />
            <div style={{ padding: "0 28px 28px" }}>
              {/* Avatar */}
              <div style={{ marginTop: -40, marginBottom: 14 }}>
                <img
                  src={avatarUrl(c.photo_url, c.full_name)}
                  alt={c.full_name ?? "Clinician"}
                  style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "4px solid var(--surface)", display: "block" }}
                />
              </div>

              {/* Name */}
              <h1 style={{ fontFamily: "Georgia, serif", fontSize: 28, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 6px", lineHeight: 1.15 }}>
                {c.full_name}
              </h1>

              {/* Credential line */}
              {credentialParts.length > 0 && (
                <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 14px" }}>
                  {credentialParts.join(" · ")}
                </p>
              )}

              {/* Badges row */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {isVerified && (
                  <span style={{ fontSize: 12, fontWeight: 500, padding: "4px 12px", borderRadius: 20, background: "#ECFDF5", color: "#065F46", border: "1px solid #A7F3D0" }}>
                    ✓ Verified
                  </span>
                )}
                {locationStr && (
                  <span style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: "rgba(46,139,154,0.12)", color: "var(--text-primary)", border: "1px solid rgba(46,139,154,0.25)" }}>
                    📍 {locationStr}
                  </span>
                )}
                {(c.ethnicity ?? []).map((e: string) => (
                  <span key={e} style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: "rgba(232,160,74,0.12)", color: "var(--text-primary)", border: "1px solid rgba(232,160,74,0.3)" }}>
                    {e}
                  </span>
                ))}
                {aggRating !== null && reviewCount > 0 && (
                  <span style={{ fontSize: 12, fontWeight: 500, padding: "4px 12px", borderRadius: 20, background: "rgba(232,160,74,0.12)", color: "var(--text-primary)", border: "1px solid rgba(232,160,74,0.3)" }}>
                    {stars(aggRating)} {aggRating.toFixed(1)} ({reviewCount})
                  </span>
                )}
              </div>

              {/* Social links — premium only */}
              {isPremium && (c.linkedin_url || c.youtube_url || c.tiktok_url) && (
                <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
                  {c.linkedin_url && (
                    <a href={c.linkedin_url} target="_blank" rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-primary)", textDecoration: "none", padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", background: "rgba(10,102,194,0.1)" }}>
                      <span>in</span> LinkedIn
                    </a>
                  )}
                  {c.youtube_url && (
                    <a href={c.youtube_url} target="_blank" rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-primary)", textDecoration: "none", padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", background: "rgba(255,0,0,0.08)" }}>
                      ▶ YouTube
                    </a>
                  )}
                  {c.tiktok_url && (
                    <a href={c.tiktok_url} target="_blank" rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-primary)", textDecoration: "none", padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", background: "rgba(0,0,0,0.06)" }}>
                      ♪ TikTok
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 2. ABOUT */}
          {c.bio && (
            <div style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
              <SectionHeading>About</SectionHeading>
              <p style={{ fontSize: 14, lineHeight: 1.75, color: "var(--text-secondary)", margin: 0 }}>
                {c.bio}
              </p>
            </div>
          )}

          {/* 3. SPECIALTIES + APPROACHES (2-col grid) */}
          {((c.specialties ?? []).length > 0 || (c.therapy_types ?? []).length > 0) && (
            <div className="two-col-grid">
              {(c.specialties ?? []).length > 0 && (
                <div style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
                  <SectionHeading>Specialties</SectionHeading>
                  <ChipRow>
                    {(c.specialties ?? []).map((s: string) => (
                      <Chip key={s} variant="teal">{s}</Chip>
                    ))}
                  </ChipRow>
                </div>
              )}
              {(c.therapy_types ?? []).length > 0 && (
                <div style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
                  <SectionHeading>Approaches</SectionHeading>
                  <ChipRow>
                    {(c.therapy_types ?? []).map((t: string) => (
                      <Chip key={t} variant="outline">{t}</Chip>
                    ))}
                  </ChipRow>
                </div>
              )}
            </div>
          )}

          {/* 4. LANGUAGES + SESSION FORMATS (2-col grid) */}
          {((c.languages ?? []).length > 0 || (c.session_formats ?? []).length > 0) && (
            <div className="two-col-grid">
              {(c.languages ?? []).length > 0 && (
                <div style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
                  <SectionHeading>Languages</SectionHeading>
                  <ChipRow>
                    {(c.languages ?? []).map((l: string) => (
                      <Chip key={l} variant="indigo">{l}</Chip>
                    ))}
                  </ChipRow>
                </div>
              )}
              {(c.session_formats ?? []).length > 0 && (
                <div style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
                  <SectionHeading>Session formats</SectionHeading>
                  <ChipRow>
                    {(c.session_formats ?? []).map((f: string) => (
                      <Chip key={f} variant="teal">
                        {FORMAT_ICONS[f] ?? "•"} {FORMAT_LABELS[f] ?? f}
                      </Chip>
                    ))}
                  </ChipRow>
                </div>
              )}
            </div>
          )}

          {/* 5. PRACTICE DETAILS */}
          {(c.affiliation || countriesDisplay.length > 0 || availStr || (c.booking_methods ?? []).length > 0) && (
            <div style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
              <SectionHeading>Practice details</SectionHeading>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {c.affiliation && (
                  <DetailRow icon="🏥" label="Practice">{c.affiliation}</DetailRow>
                )}
                {countriesDisplay.length > 0 && (
                  <DetailRow icon="🌐" label="Serves">
                    {countriesDisplay.join(", ")}
                  </DetailRow>
                )}
                {availStr && (
                  <DetailRow icon="📅" label="Availability">{availStr}</DetailRow>
                )}
                {isPremium && (c.booking_methods ?? []).length > 0 && (
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 16, width: 24, flexShrink: 0, marginTop: 1 }}>📬</span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8 }}>
                        How to book
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {(c.booking_methods ?? []).map((m: string) => (
                          <span key={m} style={{ fontSize: 13, padding: "4px 12px", borderRadius: 20, background: "rgba(46,139,154,0.12)", color: "var(--text-primary)", border: "1px solid rgba(46,139,154,0.25)" }}>
                            {BOOKING_ICONS[m] ?? "•"} {BOOKING_LABELS[m] ?? m}
                          </span>
                        ))}
                      </div>
                      {c.contact_email && (
                        <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 8 }}>
                          ✉️ <a href={`mailto:${c.contact_email}`} style={{ color: "#2E7D8E", textDecoration: "none" }}>{c.contact_email}</a>
                        </div>
                      )}
                      {c.contact_phone && (
                        <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                          📞 {c.contact_phone}
                        </div>
                      )}
                      {c.contact_whatsapp && (
                        <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                          📱 <a
                            href={`https://wa.me/${c.contact_whatsapp.replace(/\D/g, "")}`}
                            target="_blank" rel="noopener noreferrer"
                            style={{ color: "#2E7D8E", textDecoration: "none" }}
                          >
                            WhatsApp {c.contact_whatsapp}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. REVIEWS */}
          <div style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
              <h2 style={{ fontFamily: "Georgia, serif", fontSize: 17, fontWeight: 400, color: "var(--text-primary)", margin: 0 }}>
                Patient reviews
                {reviewCount > 0 && (
                  <span style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, fontWeight: 400, color: "var(--text-muted)", marginLeft: 8 }}>
                    ({reviewCount} verified)
                  </span>
                )}
              </h2>
              {aggRating !== null && reviewCount > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "#E8A04A", fontSize: 18, letterSpacing: -1 }}>{stars(aggRating)}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{aggRating.toFixed(1)}</span>
                </div>
              )}
            </div>

            {publishedReviews.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)" }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>💬</div>
                <div style={{ fontSize: 14 }}>No reviews yet.</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Reviews appear here after a patient session and admin approval.</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {publishedReviews.map((r, i) => {
                  const masked = maskName(r.patient_name ?? "Anonymous");
                  const initial = masked[0]?.toUpperCase() ?? "A";
                  const dateStr = new Date(r.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" });
                  return (
                    <div key={r.id} style={{ padding: "16px 0", borderTop: i === 0 ? "none" : "1px solid var(--border)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: "50%",
                          background: "#B8D8DE", color: "var(--teal-900)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 14, fontWeight: 700, flexShrink: 0,
                        }}>
                          {initial}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{masked}</div>
                          <div style={{ fontSize: 14, color: "#E8A04A", letterSpacing: -1, marginTop: 1 }}>{stars(r.rating)}</div>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", flexShrink: 0 }}>{dateStr}</div>
                      </div>
                      {r.body && (
                        <p style={{ fontSize: 14, lineHeight: 1.65, color: "var(--text-secondary)", margin: 0, paddingLeft: 48 }}>
                          {r.body}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT COLUMN — sticky ── */}
        <div className="profile-right" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Booking panel */}
          <div style={{ borderRadius: 16, border: "1px solid var(--border)", overflow: "hidden", background: "var(--surface)" }}>
            {/* Fee header */}
            <div style={{ background: "#1B4F5C", padding: "20px 24px" }}>
              {sessionFees.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {sessionFees.map((sf, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                      <div>
                        <span style={{ fontSize: i === 0 ? 22 : 18, fontWeight: 700, color: "#fff" }}>
                          {sf.currency} {sf.fee.toLocaleString()}
                        </span>
                        {sf.duration_min && (
                          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", marginLeft: 6 }}>
                            {sf.duration_min} min
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginLeft: 12, textAlign: "right" }}>
                        {sf.type}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 15, fontWeight: 600, color: "#fff" }}>Contact for fees</div>
              )}
              <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgba(255,255,255,0.8)" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: c.accepting_patients ? "#48BB78" : "#F87171", display: "inline-block", flexShrink: 0 }} />
                {c.accepting_patients ? "Accepting new patients" : "Not currently accepting"}
              </div>
            </div>

            {/* Booking body */}
            <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Session formats */}
              {(c.session_formats ?? []).length > 0 && (
                <div>
                  <Label>Session type</Label>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                    {(c.session_formats ?? []).map((f: string) => (
                      <div key={f} style={{ fontSize: 13, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 15 }}>{FORMAT_ICONS[f] ?? "•"}</span>
                        {FORMAT_LABELS[f] ?? f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Premium: direct booking methods + contact */}
              {isPremium ? (
                <>
                  {(c.booking_methods ?? []).length > 0 && (
                    <div>
                      <Label>How to book</Label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                        {(c.booking_methods ?? []).map((m: string) => (
                          <span key={m} style={{ fontSize: 12, padding: "4px 10px", borderRadius: 20, background: "#EBF4F6", color: "#1B4F5C", border: "1px solid #B8D8DE" }}>
                            {BOOKING_ICONS[m] ?? "•"} {BOOKING_LABELS[m] ?? m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {(c.contact_email || c.contact_phone || c.contact_whatsapp) && (
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: 5 }}>
                      {c.contact_email && (
                        <a href={`mailto:${c.contact_email}`} style={{ color: "#2E7D8E", textDecoration: "none" }}>
                          ✉️ {c.contact_email}
                        </a>
                      )}
                      {c.contact_phone && <span>📞 {c.contact_phone}</span>}
                      {c.contact_whatsapp && (
                        <a href={`https://wa.me/${c.contact_whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" style={{ color: "#2E7D8E", textDecoration: "none" }}>
                          📱 WhatsApp {c.contact_whatsapp}
                        </a>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ fontSize: 12, color: "var(--text-muted)", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 14px", lineHeight: 1.55 }}>
                  💬 Contact this clinician via the inquiry form below. Direct booking and contact details are available for premium-listed clinicians.
                </div>
              )}

              {/* Divider + inquiry form */}
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
                <Label>Send an inquiry</Label>
                <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "6px 0 12px", lineHeight: 1.5 }}>
                  No account needed. We&apos;ll notify {c.full_name?.split(" ")[0]} and track the conversation for you.
                </p>
                <InquiryForm clinicianId={c.id} clinicianName={c.full_name} />
              </div>

              {/* Share */}
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 14, textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  Share this profile
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
                  <CopyLinkButton slug={c.slug} />
                  <span style={{ color: "var(--border)" }}>·</span>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Find ${c.full_name} on AsianTherapist: https://www.asiantherapist.app/therapists/${c.slug}`)}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 12, color: "#2E7D8E", textDecoration: "none" }}
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

/* ── Small reusable sub-components ── */

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{
      fontFamily: "Georgia, serif", fontSize: 17, fontWeight: 400,
      color: "var(--text-primary)", margin: "0 0 14px",
      paddingBottom: 12, borderBottom: "1px solid var(--border)",
    }}>
      {children}
    </h2>
  );
}

function ChipRow({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{children}</div>;
}

function Chip({ children, variant }: { children: React.ReactNode; variant: "teal" | "outline" | "indigo" }) {
  const styles: Record<string, React.CSSProperties> = {
    teal: { background: "rgba(46,139,154,0.12)", color: "var(--text-primary)", border: "1px solid rgba(46,139,154,0.25)" },
    outline: { background: "transparent", color: "var(--text-secondary)", border: "1px solid var(--border)" },
    indigo: { background: "rgba(99,102,241,0.1)", color: "var(--text-primary)", border: "1px solid rgba(99,102,241,0.25)" },
  };
  return (
    <span style={{ fontSize: 12, fontWeight: 500, padding: "5px 12px", borderRadius: 20, ...styles[variant] }}>
      {children}
    </span>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)" }}>
      {children}
    </div>
  );
}

function DetailRow({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
      <span style={{ fontSize: 16, width: 24, flexShrink: 0, marginTop: 1 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 4 }}>
          {label}
        </div>
        <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{children}</div>
      </div>
    </div>
  );
}
