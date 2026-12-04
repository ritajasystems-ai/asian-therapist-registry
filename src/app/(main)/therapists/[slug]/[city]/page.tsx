import { notFound } from "next/navigation";
import Link from "next/link";
import { COUNTRY_BY_SLUG } from "@/lib/countries";
import { getNeighbourhoods } from "@/lib/neighbourhoods";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import { getOnlineClinicians } from "@/lib/online-clinicians";
import OnlineClinicianGrid from "@/components/OnlineClinicianGrid";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string; city: string }>;
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
}

function unslug(s: string) {
  return s.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug: country, city } = await params;
  const countryData = COUNTRY_BY_SLUG[country];
  const cityName = unslug(city);
  if (!countryData) return { title: "AsianTherapist" };
  // Keep empty city hubs out of the index until a verified clinician is listed
  // there; thin "get notified" pages read as doorway pages to search engines.
  let hasClinicians = true;
  const sb = tryGetAdminSupabase();
  if (sb) {
    const { count } = await sb
      .from("clinicians")
      .select("id", { count: "exact", head: true })
      .eq("verification_status", "verified")
      .is("deleted_at", null)
      .ilike("city", cityName);
    hasClinicians = (count ?? 0) > 0;
  }
  return {
    title: `Therapists in ${cityName}, ${countryData.country} | AsianTherapist`,
    description: `Find verified psychologists and therapists in ${cityName}, ${countryData.country}. Browse by language, specialty, and session format.`,
    alternates: { canonical: `/therapists/${country}/${city}` },
    ...(hasClinicians ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CityPage({ params }: PageProps) {
  const { slug: countrySlug, city: citySlug } = await params;
  const country = COUNTRY_BY_SLUG[countrySlug];
  if (!country) notFound();

  const cityName = unslug(citySlug);
  const neighbourhoods = getNeighbourhoods(countrySlug, citySlug);
  const sb = tryGetAdminSupabase();
  if (!sb) return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
      <p>Loading...</p>
    </div>
  );

  const { data: clinicians } = await sb
    .from("clinicians")
    .select("id, slug, full_name, clinician_type, bio, city, country, languages, specialties, session_formats, fee_amount, fee_currency, accepting_patients, subscription_tier, verification_status, rating, review_count")
    .eq("verification_status", "verified")
    .is("deleted_at", null)
    .ilike("city", cityName)
    .order("subscription_tier", { ascending: false })
    .limit(30);

  const list = clinicians ?? [];
  // Online clinicians who serve this country, so an empty city is not a dead end.
  // Indexing is unchanged: the page stays noindex until a local listing exists.
  const online = await getOnlineClinicians(sb, country.country, list.map((c) => c.id));

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 24, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/therapists" style={{ color: "var(--link)", textDecoration: "none" }}>All countries</Link>
        <span>›</span>
        <Link href={`/therapists/${country.slug}`} style={{ color: "var(--link)", textDecoration: "none" }}>{country.country}</Link>
        <span>›</span>
        <span>{cityName}</span>
      </div>

      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>{country.flag}</div>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 28, fontWeight: 400, color: "var(--accent-fg)", margin: "0 0 10px" }}>
          Therapists &amp; psychologists in {cityName}
        </h1>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.7, maxWidth: 580, margin: 0 }}>
          Browse verified mental health professionals in {cityName}, {country.country}. All clinicians are manually verified with licence checks.
        </p>
      </div>

      {/* Results */}
      {list.length > 0 ? (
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
                {c.bio && <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, margin: "0 0 12px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{c.bio}</p>}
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
      ) : (
        <div style={{ marginBottom: 48 }}>
          <div style={{ background: "var(--ground)", border: "1px solid var(--border)", borderRadius: 12, padding: "32px", textAlign: "center", marginBottom: 24 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>No verified therapists listed in {cityName} yet</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", maxWidth: 400, margin: "0 auto 18px" }}>
              We&apos;re actively recruiting clinicians in {cityName}. Join the waitlist below — we&apos;ll notify you when therapists are added.
            </div>
            <Link
              href="/for-clinicians"
              style={{ display: "inline-block", fontSize: 13, fontWeight: 600, color: "#fff", background: "#1B4F5C", padding: "9px 18px", borderRadius: 8, textDecoration: "none" }}
            >
              Practising in {cityName}? List your practice free →
            </Link>
          </div>
        </div>
      )}

      <OnlineClinicianGrid clinicians={online} placeName={cityName} hasLocal={list.length > 0} />

      {/* Neighbourhood links */}
      {neighbourhoods.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 14px" }}>
            Browse by area in {cityName}
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {neighbourhoods.map(nb => (
              <Link key={nb.slug} href={`/therapists/${countrySlug}/${citySlug}/${nb.slug}`}
                style={{ fontSize: 13, padding: "7px 14px", borderRadius: 20, background: "var(--surface)", border: "1px solid var(--border)", color: "var(--link)", textDecoration: "none" }}>
                {nb.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Waitlist */}
      <WaitlistForm cityName={cityName} countryName={country.country} countrySlug={country.slug} citySlug={citySlug} />

      {/* Back to country */}
      <div style={{ marginTop: 40, paddingTop: 24, borderTop: "1px solid var(--border)" }}>
        <Link href={`/therapists/${country.slug}`} style={{ fontSize: 13, color: "var(--link)", textDecoration: "none" }}>
          ← All therapists in {country.country}
        </Link>
      </div>
    </div>
  );
}

function WaitlistForm({ cityName, countryName, countrySlug, citySlug }: { cityName: string; countryName: string; countrySlug: string; citySlug: string }) {
  // Server component wrapper — render a client form via inline script approach
  // Using a simple HTML form that posts to the waitlist API
  return (
    <div style={{ background: "var(--ground)", border: "1px solid var(--border)", borderRadius: 16, padding: "28px 32px" }}>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 400, color: "var(--accent-fg)", margin: "0 0 8px" }}>
        Get notified when therapists join in {cityName}
      </h2>
      <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 18px", lineHeight: 1.65 }}>
        We&apos;re recruiting verified therapists in {cityName}, {countryName}. Leave your email and we&apos;ll notify you.
      </p>
      <form action="/api/waitlist" method="POST" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input type="hidden" name="country" value={countryName} />
        <input type="hidden" name="country_slug" value={countrySlug} />
        <input type="hidden" name="city" value={cityName} />
        <input type="hidden" name="city_slug" value={citySlug} />
        <input type="text" name="name" placeholder="Your name" style={{ flex: "1 1 160px", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14 }} />
        <input type="email" name="email" placeholder="Your email" required style={{ flex: "1 1 200px", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14 }} />
        <button type="submit" style={{ padding: "10px 20px", borderRadius: 8, background: "#1B4F5C", color: "#fff", border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
          Notify me
        </button>
      </form>
    </div>
  );
}
