import { notFound } from "next/navigation";
import Link from "next/link";
import InquiryForm from "@/components/InquiryForm";
import CopyLinkButton from "@/components/CopyLinkButton";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { COUNTRY_BY_SLUG } from "@/lib/countries";
import { getClinicianInquiryStats, formatResponseTime } from "@/lib/inquiry-stats";
import { shouldShowPublicResponseTime } from "@/lib/inquiry-stats-shared";
import CountryPage from "./CountryPage";
import { getOnlineClinicians } from "@/lib/online-clinicians";
import ProfileBreadcrumbs from "@/components/profile/ProfileBreadcrumbs";
import ProfileSectionNav from "@/components/profile/ProfileSectionNav";
import ProfileHeroActions from "@/components/profile/ProfileHeroActions";
import ProfileAtGlance from "@/components/profile/ProfileAtGlance";
import SimilarTherapists from "@/components/profile/SimilarTherapists";
import ClinicianAvatar from "@/components/ClinicianAvatar";
import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { clinicianProfileBreadcrumbJsonLd } from "@/lib/breadcrumb-jsonld";
import { getPublicBooking } from "@/lib/ritaja-link/booking-view";
import { defaultOpenGraph, defaultTwitter, SITE_URL } from "@/lib/site-metadata";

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
  // clinician profile — fetch just the fields needed for title + share image
  const sb = tryGetAdminSupabase();
  if (!sb) return { title: "AsianTherapist" };
  const { data: c } = await sb
    .from("clinicians")
    .select("full_name, clinician_type, city, country, specialties, languages, photo_url, bio, verification_status, deleted_at")
    .eq("slug", slug)
    .single();
  if (!c || c.deleted_at || c.verification_status !== "verified") return { title: "AsianTherapist" };
  // "Global" is a placeholder for online-only clinicians, not a place.
  const location = [c.city, c.country].filter((v) => v && v.trim().toLowerCase() !== "global").join(", ");
  const type = c.clinician_type
    ? c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1)
    : "Therapist";
  const title = `${c.full_name} — ${type}${location ? ` in ${location}` : ""} | AsianTherapist`;
  const specs = (c.specialties ?? []).slice(0, 3).join(", ");
  const langs = (c.languages ?? []).slice(0, 3).join(", ");
  const bioBit = (c.bio ?? "").replace(/\s+/g, " ").trim();
  const placeholderBio = /full profile details are being completed/i.test(bioBit);
  const description = !placeholderBio && bioBit.length >= 80
    ? `${bioBit.slice(0, 155).replace(/\s+\S*$/, "")}${bioBit.length > 155 ? "…" : ""}`
    : [
        `Book a session with ${c.full_name}, a verified ${type.toLowerCase()}`,
        location ? `in ${location}` : null,
        langs ? `speaking ${langs}` : null,
        specs ? `— ${specs}` : null,
        "on AsianTherapist.",
      ].filter(Boolean).join(" ");
  const pathname = `/therapists/${slug}`;

  // Share the clinician's own photo so profile links preview the person,
  // not the generic branded card. Only absolute https URLs are usable by
  // crawlers; anything else falls back to the site-wide OG image.
  const photoUrl = c.photo_url?.split("?")[0];
  const shareablePhoto = photoUrl && /^https:\/\//i.test(photoUrl) ? photoUrl : null;

  return {
    title,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      ...defaultOpenGraph,
      type: "profile",
      title,
      description,
      url: `${SITE_URL}${pathname}`,
      ...(shareablePhoto
        ? {
            images: [
              {
                url: shareablePhoto,
                alt: `${c.full_name} — ${type}${location ? ` in ${location}` : ""}`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      ...defaultTwitter,
      title,
      description,
      ...(shareablePhoto ? { images: [shareablePhoto] } : {}),
    },
  };
}

function stars(n: number, total = 5) {
  const full = Math.round(n);
  return "★".repeat(full) + "☆".repeat(total - full);
}

function firstName(name: string | null): string {
  const stripped = (name ?? "").replace(/^(Dr|Mr|Mrs|Ms|Mx|Prof)\.?\s+/i, "").trim();
  return stripped.split(/\s+/)[0] || "the clinician";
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

function StatusPill({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "green" | "blue" | "amber" | "purple" | "gold";
}) {
  const tones: Record<string, CSSProperties> = {
    green: { background: "#ECFDF5", color: "#065F46", border: "1px solid #A7F3D0" },
    blue: { background: "#EFF6FF", color: "#1E40AF", border: "1px solid #BFDBFE" },
    amber: { background: "#FFFBEB", color: "#92400E", border: "1px solid #FDE68A" },
    purple: { background: "#F5F3FF", color: "#5B21B6", border: "1px solid #DDD6FE" },
    gold: { background: "#FAE8C8", color: "#92400E", border: "1px solid #E8A04A" },
  };
  return (
    <span
      style={{
        fontSize: 12,
        fontWeight: 500,
        padding: "4px 12px",
        borderRadius: 20,
        ...tones[tone],
      }}
    >
      {children}
    </span>
  );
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
    if (!sb) return <CountryPage country={country} clinicians={[]} onlineClinicians={[]} />;
    const { data: clinicians } = await sb
      .from("clinicians")
      .select("id, slug, full_name, clinician_type, bio, city, country, languages, specialties, session_formats, fee_amount, fee_currency, accepting_patients, subscription_tier, verification_status, rating, review_count")
      .eq("verification_status", "verified")
      .is("deleted_at", null)
      .ilike("country", country.country)
      .order("subscription_tier", { ascending: false })
      .limit(20);

    const base = "https://www.asiantherapist.app";
    const list = clinicians ?? [];
    const online = await getOnlineClinicians(sb, country.country, list.map((c) => c.id));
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
      ...(online.length > 0
        ? [{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Online therapists who see clients in ${country.country}`,
            itemListElement: online.map((cl, i) => ({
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
        <CountryPage country={country} clinicians={list} onlineClinicians={online} />
      </>
    );
  }

  // ── Clinician profile ─────────────────────────────────────────────
  const sb = tryGetAdminSupabase();
  if (!sb) notFound();

  const { data: c } = await sb
    .from("clinicians")
    .select(`
      id, full_name, slug, clinician_type, degree, bio, email, deleted_at,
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

  if (!c || c.deleted_at) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isOwnProfile = !!user?.email && user.email === c.email;
  if (c.verification_status !== "verified" && !isOwnProfile) {
    notFound();
  }

  const { showBook, bookingUrl, ownerNudge } = await getPublicBooking(sb, c, isOwnProfile);

  // With the Book button, the enquiry form collapses under it; otherwise the panel is unchanged.
  const InquiryWrap = (showBook && bookingUrl ? "details" : "div") as "div";

  const { data: revs } = await sb
    .from("reviews")
    .select("id, patient_name, rating, body, created_at")
    .eq("clinician_id", c.id)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  const publishedReviews = revs ?? [];
  const inquiryStats = await getClinicianInquiryStats(c.id);

  let similarClinicians: {
    slug: string;
    full_name: string | null;
    clinician_type: string;
    city: string | null;
    country: string;
    photo_url: string | null;
  }[] = [];
  if (c.country) {
    const { data: similar } = await sb
      .from("clinicians")
      .select("slug, full_name, clinician_type, city, country, photo_url")
      .eq("verification_status", "verified")
      .is("deleted_at", null)
      .neq("id", c.id)
      .ilike("country", c.country)
      .order("subscription_tier", { ascending: false })
      .limit(4);
    similarClinicians = similar ?? [];
  }
  const aggRating = c.rating ?? null;
  const reviewCount = c.review_count ?? publishedReviews.length;
  const isVerified = c.verification_status === "verified";

  const availStr = formatAvailability(
    c.availability_days ?? [],
    c.availability_from ?? "",
    c.availability_to ?? ""
  );

  const locationStr = [c.city, c.country].filter((v) => v && v.trim().toLowerCase() !== "global").join(", ");
  const isOnlineOnly = !locationStr;

  const credentialParts = [
    c.degree,
    c.clinician_type
      ? c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1)
      : null,
    c.years_experience ? `${c.years_experience} yrs experience` : null,
    // License number is verified by admins but never shown publicly
    locationStr ? `📍 ${locationStr}` : null,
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

  const siteBase = "https://www.asiantherapist.app";
  const breadcrumbJsonLd = clinicianProfileBreadcrumbJsonLd(siteBase, {
    slug: c.slug,
    fullName: c.full_name ?? c.slug,
    city: c.city,
    country: c.country,
  });
  // Physician means a medical doctor; only psychiatrists qualify. Psychologists
  // and counsellors are described as a ProfessionalService (Organization).
  const isPsychiatrist = (c.clinician_type ?? "").toLowerCase() === "psychiatrist";
  const langs = (c.languages ?? []).filter(Boolean);
  const physicianJsonLd = {
    "@context": "https://schema.org",
    "@type": isPsychiatrist ? "Physician" : "ProfessionalService",
    "@id": `${siteBase}/therapists/${c.slug}`,
    name: c.full_name,
    url: `${siteBase}/therapists/${c.slug}`,
    ...(c.photo_url ? { image: c.photo_url.split("?")[0] } : {}),
    description: c.bio,
    ...(isPsychiatrist
      ? { medicalSpecialty: c.specialties }
      : { knowsAbout: c.specialties }),
    ...(langs.length ? { knowsLanguage: langs } : {}),
    ...(locationStr
      ? { address: { "@type": "PostalAddress", addressLocality: c.city ?? undefined, addressCountry: c.country && c.country.toLowerCase() !== "global" ? c.country : undefined } }
      : {}),
    ...(isOnlineOnly
      ? { areaServed: "Worldwide (online)" }
      : (c.countries_served?.length
          ? { areaServed: c.serve_global ? [...c.countries_served, "Worldwide (online)"] : c.countries_served }
          : c.serve_global
            ? { areaServed: "Worldwide (online)" }
            : {})),
    ...(feeStr ? { priceRange: feeStr } : {}),
    ...(showBook && bookingUrl
      ? {
          potentialAction: {
            "@type": "ReserveAction",
            name: "Book a session",
            target: { "@type": "EntryPoint", urlTemplate: bookingUrl, actionPlatform: ["http://schema.org/DesktopWebPlatform", "http://schema.org/MobileWebPlatform"] },
            result: { "@type": "Reservation", name: "Therapy session" },
          },
        }
      : {}),
    ...(aggRating && reviewCount > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: aggRating, reviewCount } }
      : {}),
  };
  const jsonLd = [breadcrumbJsonLd, physicianJsonLd];

  const typeLabel = c.clinician_type
    ? c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1)
    : "Therapist";
  const hasOnline = (c.session_formats ?? []).includes("online");
  const isFeatured = c.subscription_tier === "featured" || c.subscription_tier === "professional";
  const feeSummary = feeStr ? `${feeStr} / session` : null;

  return (
    <div className="profile-directory-page">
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
      >
        <ProfileBreadcrumbs fullName={c.full_name ?? slug} city={c.city} country={c.country} />
        <ProfileSectionNav />
        <div className="profile-grid">
        {/* ── LEFT COLUMN ── */}
        <div className="profile-left" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* 1. HERO — photo-forward (GT-style) */}
          <div
            className="profile-hero-card"
            style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}
          >
            <div className="profile-hero-layout" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 16 }}>
              <div className="profile-hero-photo-row" style={{ display: "flex", flexDirection: "row", gap: 20, flex: 1, minWidth: 0 }}>
                <ClinicianAvatar
                  photoUrl={c.photo_url}
                  name={c.full_name}
                  slug={c.slug}
                  size={400}
                  className="profile-hero-photo"
                  style={{
                    width: 140,
                    height: 140,
                    borderRadius: 12,
                    objectFit: "cover",
                    border: "1px solid var(--border)",
                    flexShrink: 0,
                    background: "#ebf4f6",
                  }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h1 style={{ fontFamily: "Georgia, serif", fontSize: 30, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 8px", lineHeight: 1.15 }}>
                    {c.full_name}
                  </h1>
                  {locationStr && (
                    <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: "0 0 10px" }}>
                      📍 {locationStr}
                    </p>
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "var(--text-secondary)", marginBottom: 12 }}>
                    <span><strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>Profession:</strong> {typeLabel}{c.degree ? ` · ${c.degree}` : ""}</span>
                    {(c.languages ?? []).length > 0 && (
                      <span><strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>Languages:</strong> {(c.languages ?? []).join(", ")}</span>
                    )}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {c.accepting_patients ? (
                      <StatusPill tone="green">Accepting new clients</StatusPill>
                    ) : (
                      <StatusPill tone="amber">Limited availability</StatusPill>
                    )}
                    {isVerified && <StatusPill tone="blue">✓ Verified</StatusPill>}
                    {isFeatured && <StatusPill tone="gold">★ Featured</StatusPill>}
                    {hasOnline && <StatusPill tone="purple">Online / telehealth</StatusPill>}
                    {(c.ethnicity ?? []).slice(0, 2).map((e: string) => (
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
                </div>
              </div>
              <ProfileHeroActions slug={c.slug} />
            </div>
            {credentialParts.length > 0 && (
              <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 12px", borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                {credentialParts.join(" · ")}
              </p>
            )}
            {(c.linkedin_url || c.youtube_url || c.tiktok_url) && (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {c.linkedin_url && (
                  <a href={c.linkedin_url} target="_blank" rel="noopener noreferrer"
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--link)", textDecoration: "none", padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", background: "var(--surface)" }}>
                    LinkedIn
                  </a>
                )}
                {c.youtube_url && (
                  <a href={c.youtube_url} target="_blank" rel="noopener noreferrer"
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--link)", textDecoration: "none", padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", background: "var(--surface)" }}>
                    YouTube
                  </a>
                )}
                {c.tiktok_url && (
                  <a href={c.tiktok_url} target="_blank" rel="noopener noreferrer"
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--link)", textDecoration: "none", padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", background: "var(--surface)" }}>
                    TikTok
                  </a>
                )}
              </div>
            )}
          </div>

          {/* 2. ABOUT */}
          {c.bio && (
            <div id="profile-about" style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
              <SectionHeading>About</SectionHeading>
              <p style={{ fontSize: 14, lineHeight: 1.75, color: "var(--text-secondary)", margin: 0 }}>
                {c.bio}
              </p>
            </div>
          )}

          {/* 3. SPECIALTIES + APPROACHES (2-col grid) */}
          {((c.specialties ?? []).length > 0 || (c.therapy_types ?? []).length > 0) && (
            <div id="profile-expertise" className="two-col-grid">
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
                {/* Contact details are never shown publicly — all first contact
                    goes through the platform inquiry form so response metrics
                    are tracked and clinicians aren't spammed. */}
                <DetailRow icon="📬" label="How to book">
                  Send an inquiry below — {firstName(c.full_name)} receives it instantly by email and replies to your email or phone.
                </DetailRow>
              </div>
            </div>
          )}

          {/* 6. REVIEWS */}
          <div id="profile-reviews" style={{ borderRadius: 16, border: "1px solid var(--border)", background: "var(--surface)", padding: "24px 28px" }}>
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
                          background: "var(--teal-200)", color: "var(--on-accent-soft)",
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

          <SimilarTherapists
            clinicians={similarClinicians.slice(0, 3)}
            locationLabel={c.city ?? c.country ?? ""}
          />
        </div>

        {/* ── RIGHT COLUMN — sticky ── */}
        <div className="profile-right" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <ProfileAtGlance
            clinicianType={c.clinician_type}
            degree={c.degree}
            languages={c.languages ?? []}
            sessionFormats={c.session_formats ?? []}
            accepting={!!c.accepting_patients}
            feeSummary={feeSummary}
          />

          {/* Booking panel */}
          <div id="profile-contact" style={{ borderRadius: 16, border: "1px solid var(--border)", overflow: "hidden", background: "var(--surface)" }}>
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

              {/* Clinician contact details are intentionally never rendered —
                  first contact always goes through the platform inquiry form. */}

              {/* Owner-only: shown to the signed-in clinician, never to clients */}
              {ownerNudge && (
                <div style={{ border: "1px dashed var(--border)", borderRadius: 10, padding: "10px 12px", fontSize: 12, lineHeight: 1.5, color: "var(--text-muted)" }}>
                  Only you see this: clients can&apos;t book you online yet.{" "}
                  <Link href="/dashboard/clinician/edit-profile" style={{ color: "var(--link)" }}>
                    Add a free calendar in your booking options.
                  </Link>
                </div>
              )}

              {showBook && bookingUrl && (
                <div>
                  <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "block", width: "100%", boxSizing: "border-box", textAlign: "center", background: "var(--teal-700)", color: "#fff", borderRadius: 12, padding: "13px 16px", fontSize: 15, fontWeight: 600, textDecoration: "none" }}
                  >
                    Book a session
                  </a>
                  <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "8px 0 0", lineHeight: 1.5, textAlign: "center" }}>
                    You book on the clinician&apos;s secure Ritaja Practice calendar.
                  </p>
                </div>
              )}

              {/* Divider + inquiry form */}
              <InquiryWrap style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
                {showBook && bookingUrl && (
                  <summary style={{ cursor: "pointer", fontSize: 13, color: "var(--text-secondary)", listStyle: "none" }}>
                    Have a question first? <span style={{ color: "var(--link)", textDecoration: "underline" }}>Send an enquiry</span>
                  </summary>
                )}
                <div style={showBook && bookingUrl ? { marginTop: 12 } : undefined}>
                <Label>Send an inquiry</Label>
                {inquiryStats.responded > 0 && shouldShowPublicResponseTime(inquiryStats.medianResponseHours) && (
                  <div style={{ fontSize: 12, color: "var(--accent-emphasis)", margin: "6px 0 0", fontWeight: 600 }}>
                    ⚡ Usually responds in {formatResponseTime(inquiryStats.medianResponseHours!)}
                    {inquiryStats.received >= 3 && inquiryStats.responseRate !== null && inquiryStats.responseRate >= 50
                      ? ` · replies to ${inquiryStats.responseRate}% of enquiries`
                      : ""}
                  </div>
                )}
                <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "6px 0 12px", lineHeight: 1.5 }}>
                  No account needed. We&apos;ll notify {firstName(c.full_name)} and track the conversation for you.
                </p>
                <InquiryForm clinicianId={c.id} clinicianName={c.full_name} />
                </div>
              </InquiryWrap>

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
                    style={{ fontSize: 12, color: "var(--link)", textDecoration: "none" }}
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>

      {showBook && bookingUrl && (
        <div className="profile-book-bar">
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ flex: 1, textAlign: "center", background: "var(--teal-700)", color: "#fff", borderRadius: 10, padding: "12px 10px", fontSize: 14, fontWeight: 600, textDecoration: "none" }}
          >
            Book a session
          </a>
          <a
            href="#profile-contact"
            style={{ flex: 1, textAlign: "center", border: "1px solid var(--border)", color: "var(--text-primary)", background: "var(--surface)", borderRadius: 10, padding: "12px 10px", fontSize: 14, fontWeight: 500, textDecoration: "none" }}
          >
            Ask a question
          </a>
        </div>
      )}

      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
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
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-secondary)" }}>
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
