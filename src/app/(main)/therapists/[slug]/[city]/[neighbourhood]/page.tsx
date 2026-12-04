import { notFound } from "next/navigation";
import Link from "next/link";
import { COUNTRY_BY_SLUG } from "@/lib/countries";
import { NEIGHBOURHOOD_BY_SLUG, getNeighbourhoods, getAllNeighbourhoodParams } from "@/lib/neighbourhoods";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import { getOnlineClinicians } from "@/lib/online-clinicians";
import OnlineClinicianGrid from "@/components/OnlineClinicianGrid";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string; city: string; neighbourhood: string }>;
}

function unslug(s: string) {
  return s.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
}

export async function generateStaticParams() {
  return getAllNeighbourhoodParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug: country, city, neighbourhood } = await params;
  const key = `${country}::${city}::${neighbourhood}`;
  const n = NEIGHBOURHOOD_BY_SLUG[key];
  const countryData = COUNTRY_BY_SLUG[country];
  if (!n || !countryData) return { title: "AsianTherapist" };
  const cityName = unslug(city);
  return {
    title: `Therapists in ${n.name}, ${cityName} | AsianTherapist`,
    description: `Find verified psychologists and therapists in ${n.name}, ${cityName}, ${countryData.country}. ${n.description}`,
    // Neighbourhood pages show the same city-level list, so the city hub is the
    // canonical page and these stay out of the index (links still followed).
    alternates: { canonical: `/therapists/${country}/${city}` },
    robots: { index: false, follow: true },
  };
}

export default async function NeighbourhoodPage({ params }: PageProps) {
  const { slug: countrySlug, city: citySlug, neighbourhood: neighbourhoodSlug } = await params;

  const key = `${countrySlug}::${citySlug}::${neighbourhoodSlug}`;
  const n = NEIGHBOURHOOD_BY_SLUG[key];
  const country = COUNTRY_BY_SLUG[countrySlug];
  if (!n || !country) notFound();

  const cityName = unslug(citySlug);
  const sb = tryGetAdminSupabase();

  // Query clinicians in this city — neighbourhood-level filtering on DB is unreliable
  // so we pull city-level results and show them with neighbourhood context
  const { data: clinicians } = sb ? await sb
    .from("clinicians")
    .select("id, slug, full_name, clinician_type, bio, city, country, languages, specialties, session_formats, fee_amount, fee_currency, accepting_patients, subscription_tier, verification_status, rating, review_count")
    .eq("verification_status", "verified")
    .is("deleted_at", null)
    .ilike("city", cityName)
    .order("subscription_tier", { ascending: false })
    .limit(20) : { data: null };

  const list = clinicians ?? [];
  const online = sb ? await getOnlineClinicians(sb, country.country, list.map((c) => c.id)) : [];

  // Other neighbourhoods in this city for internal linking
  const otherNeighbourhoods = getNeighbourhoods(countrySlug, citySlug).filter(nb => nb.slug !== neighbourhoodSlug);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 24, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/therapists" style={{ color: "var(--link)", textDecoration: "none" }}>All countries</Link>
        <span>›</span>
        <Link href={`/therapists/${country.slug}`} style={{ color: "var(--link)", textDecoration: "none" }}>{country.country}</Link>
        <span>›</span>
        <Link href={`/therapists/${countrySlug}/${citySlug}`} style={{ color: "var(--link)", textDecoration: "none" }}>{cityName}</Link>
        <span>›</span>
        <span>{n.name}</span>
      </div>

      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>{country.flag}</div>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 28, fontWeight: 400, color: "var(--accent-fg)", margin: "0 0 10px" }}>
          Therapists &amp; psychologists in {n.name}, {cityName}
        </h1>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.75, maxWidth: 620, margin: "0 0 10px" }}>
          {n.description}
        </p>
        <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.7, maxWidth: 620, margin: 0 }}>
          {n.context}
        </p>
      </div>

      {/* Clinician grid */}
      {list.length > 0 ? (
        <>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 16px" }}>
            Verified therapists in {cityName}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16, marginBottom: 48 }}>
            {list.map(c => (
              <Link key={c.id} href={`/therapists/${c.slug}`} style={{ textDecoration: "none" }}>
                <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px", cursor: "pointer" }}>
                  <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#B8D8DE", color: "#1B4F5C", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
                      {initials(c.full_name ?? "?")}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--accent-fg)" }}>{c.full_name}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.clinician_type?.charAt(0).toUpperCase()}{c.clinician_type?.slice(1)}</div>
                    </div>
                  </div>
                  {c.bio && (
                    <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, margin: "0 0 12px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {c.bio}
                    </p>
                  )}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {(c.languages ?? []).slice(0, 3).map((l: string) => (
                      <span key={l} style={{ fontSize: 11, padding: "2px 7px", borderRadius: 10, background: "var(--teal-50)", color: "var(--accent-fg)" }}>{l}</span>
                    ))}
                    {c.accepting_patients && (
                      <span style={{ fontSize: 11, padding: "2px 7px", borderRadius: 10, background: "#F0FFF4", color: "#276749" }}>Accepting</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      ) : (
        <div style={{ background: "var(--ground)", border: "1px solid var(--border)", borderRadius: 12, padding: "32px", textAlign: "center", marginBottom: 48 }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>
            No verified therapists listed in {n.name} yet
          </div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", maxWidth: 400, margin: "0 auto 16px" }}>
            We&apos;re actively recruiting clinicians in {cityName}. Leave your email and we&apos;ll notify you.
          </div>
          <Link href={`/therapists/${countrySlug}/${citySlug}`} style={{ fontSize: 13, color: "var(--link)", textDecoration: "underline" }}>
            Browse all therapists in {cityName} →
          </Link>
        </div>
      )}

      <OnlineClinicianGrid clinicians={online} placeName={`${n.name}, ${cityName}`} hasLocal={list.length > 0} />

      {/* SEO content block */}
      <div style={{ background: "var(--ground)", borderRadius: 16, padding: "28px 32px", marginBottom: 40 }}>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 400, color: "var(--accent-fg)", margin: "0 0 12px" }}>
          About mental health services in {n.name}
        </h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.8, margin: "0 0 12px" }}>
          {n.name} is part of {cityName}&apos;s broader mental health landscape. All therapists and psychologists listed on AsianTherapist are manually verified — we check qualifications and registration before any profile goes live.
        </p>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.8, margin: 0 }}>
          If you can&apos;t find what you need in {n.name} specifically, therapists across {cityName} typically accept clients from throughout the city, and online therapy removes geography entirely.
        </p>
      </div>

      {/* Other neighbourhoods in this city */}
      {otherNeighbourhoods.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 14px" }}>
            Other areas in {cityName}
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {otherNeighbourhoods.map(nb => (
              <Link key={nb.slug} href={`/therapists/${countrySlug}/${citySlug}/${nb.slug}`}
                style={{ fontSize: 13, padding: "7px 14px", borderRadius: 20, background: "var(--surface)", border: "1px solid var(--border)", color: "var(--link)", textDecoration: "none" }}>
                {nb.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Waitlist */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "28px 32px", marginBottom: 32 }}>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 400, color: "var(--accent-fg)", margin: "0 0 8px" }}>
          Get notified when therapists join in {n.name}
        </h2>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 18px", lineHeight: 1.65 }}>
          We&apos;re recruiting verified therapists in {cityName}. Leave your email and we&apos;ll notify you when new clinicians join.
        </p>
        <form action="/api/waitlist" method="POST" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input type="hidden" name="country" value={n.country} />
          <input type="hidden" name="country_slug" value={countrySlug} />
          <input type="hidden" name="city" value={cityName} />
          <input type="hidden" name="city_slug" value={citySlug} />
          <input type="hidden" name="neighbourhood" value={n.name} />
          <input type="text" name="name" placeholder="Your name" style={{ flex: "1 1 160px", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14 }} />
          <input type="email" name="email" placeholder="Your email" required style={{ flex: "1 1 200px", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14 }} />
          <button type="submit" style={{ padding: "10px 20px", borderRadius: 8, background: "#1B4F5C", color: "#fff", border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            Notify me
          </button>
        </form>
      </div>

      {/* Navigation */}
      <div style={{ paddingTop: 24, borderTop: "1px solid var(--border)", display: "flex", gap: 24, flexWrap: "wrap" }}>
        <Link href={`/therapists/${countrySlug}/${citySlug}`} style={{ fontSize: 13, color: "var(--link)", textDecoration: "none" }}>
          ← All therapists in {cityName}
        </Link>
        <Link href={`/therapists/${country.slug}`} style={{ fontSize: 13, color: "var(--link)", textDecoration: "none" }}>
          ← {country.country} overview
        </Link>
      </div>
    </div>
  );
}
