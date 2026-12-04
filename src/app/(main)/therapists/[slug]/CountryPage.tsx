"use client";
import Link from "next/link";
import { useState } from "react";
import type { CountryData } from "@/lib/countries";
import PracticeRoomBanner from "@/components/PracticeRoomBanner";
import OnlineClinicianGrid from "@/components/OnlineClinicianGrid";
import type { OnlineClinician } from "@/lib/online-clinicians";

const PRACTICE_ROOM_COUNTRIES = ["nepal", "india"];

interface Clinician {
  id: string;
  slug: string;
  full_name: string;
  clinician_type: string;
  bio: string | null;
  city: string | null;
  country: string;
  languages: string[];
  specialties: string[];
  session_formats: string[];
  fee_amount: number | null;
  fee_currency: string;
  accepting_patients: boolean;
  subscription_tier: string;
  verification_status: string;
  rating: number | null;
  review_count: number | null;
}

interface Props {
  country: CountryData;
  clinicians: Clinician[];
  onlineClinicians: OnlineClinician[];
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
}

export default function CountryPage({ country, clinicians, onlineClinicians }: Props) {
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistName, setWaitlistName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const hasClinicains = clinicians.length > 0;
  const practiceLabel = {
    yes: "Active private practice sector",
    limited: "Growing mental health sector",
    no: "Limited private practice currently",
  }[country.private_mental_health_practice];

  async function handleWaitlist(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: waitlistEmail, name: waitlistName, country: country.country, country_slug: country.slug }),
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    }
    setSubmitting(false);
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 24, display: "flex", gap: 6, alignItems: "center" }}>
        <Link href="/therapists" style={{ color: "var(--link)", textDecoration: "none" }}>All countries</Link>
        <span>›</span>
        <span>{country.country}</span>
      </div>

      {PRACTICE_ROOM_COUNTRIES.includes(country.slug) && <PracticeRoomBanner />}

      {/* Hero */}
      {/* Two columns on wide screens; the facts card drops below the text on phones. */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 24, alignItems: "start", marginBottom: 40 }}>
        <div>
          <div style={{ fontSize: 48, marginBottom: 12 }}>{country.flag}</div>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 30, fontWeight: 400, color: "var(--accent-fg)", margin: "0 0 10px", lineHeight: 1.2 }}>
            {country.country === "United Arab Emirates" ? "UAE" : country.country} therapists &amp; psychologists
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.75, maxWidth: 580, margin: "0 0 16px" }}>
            {country.description}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <span style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: "var(--teal-50)", color: "var(--accent-fg)", border: "1px solid var(--border-strong)" }}>
              📍 {country.sub_region}
            </span>
            <span style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: country.private_mental_health_practice === "yes" ? "#F0FFF4" : "#FFFBEB", color: country.private_mental_health_practice === "yes" ? "#276749" : "#92400E", border: `1px solid ${country.private_mental_health_practice === "yes" ? "#C6F6D5" : "#FDE68A"}` }}>
              {practiceLabel}
            </span>
            {country.diaspora_significance === "high" && (
              <span style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: "#FDF3E4", color: "#8B5E1A", border: "1px solid #E8A04A" }}>
                Large diaspora
              </span>
            )}
          </div>
        </div>

        {/* Quick facts */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 14 }}>Quick facts</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 2 }}>Capital</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{country.capital}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>Languages</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {country.primary_languages.map(l => (
                  <span key={l} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 10, background: "var(--teal-50)", color: "var(--accent-fg)" }}>{l}</span>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>Major cities</div>
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{country.major_cities.slice(0, 4).join(", ")}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 2 }}>Listed therapists</div>
              <div style={{ fontSize: 20, fontFamily: "Georgia, serif", color: "var(--accent-fg)", fontWeight: 400 }}>
                {clinicians.length} <span style={{ fontSize: 13, fontFamily: "system-ui", color: "var(--text-muted)" }}>verified</span>
              </div>
              {onlineClinicians.length > 0 && (
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>+ {onlineClinicians.length} online</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Clinician grid */}
      {hasClinicains ? (
        <div style={{ marginBottom: 48 }}>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 20px", paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>
            Verified therapists in {country.country}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
            {clinicians.map(c => (
              <Link key={c.id} href={`/therapists/${c.slug}`} style={{ textDecoration: "none" }}>
                <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px", cursor: "pointer" }}>
                  <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#B8D8DE", color: "#1B4F5C", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
                      {initials(c.full_name ?? "?")}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--accent-fg)" }}>{c.full_name}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.clinician_type?.charAt(0).toUpperCase()}{c.clinician_type?.slice(1)} · {c.city ?? c.country}</div>
                    </div>
                  </div>
                  {c.bio && <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, margin: "0 0 12px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{c.bio}</p>}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {(c.languages ?? []).slice(0, 3).map(l => (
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

          <div style={{ marginTop: 20, textAlign: "center" }}>
            <Link href={`/search?country=${country.country}`} style={{ fontSize: 13, color: "var(--link)", textDecoration: "none", fontWeight: 500 }}>
              View all with filters →
            </Link>
          </div>
        </div>
      ) : null}

      <OnlineClinicianGrid clinicians={onlineClinicians} placeName={country.country} hasLocal={hasClinicains} />

      {/* Waitlist */}
      <div style={{ background: "var(--ground)", border: "1px solid var(--border)", borderRadius: 16, padding: "32px 36px" }}>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 400, color: "var(--accent-fg)", margin: "0 0 8px" }}>
          {hasClinicains ? "Don't see the right match?" : `Be the first therapist listed in ${country.country}`}
        </h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: "0 0 20px", lineHeight: 1.65 }}>
          {hasClinicains
            ? `We're actively recruiting more verified therapists in ${country.country}. Join the waitlist and we'll notify you when new clinicians matching your needs are listed.`
            : `We're building the directory for ${country.country}. Clinicians can join for free — join the waitlist and we'll reach out when we launch listings here.`}
        </p>
        {submitted ? (
          <div style={{ background: "#F0FFF4", border: "1px solid #C6F6D5", borderRadius: 10, padding: "14px 18px", fontSize: 14, color: "#276749" }}>
            ✓ You're on the list. We'll be in touch soon.
          </div>
        ) : (
          <form onSubmit={handleWaitlist} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              type="text" placeholder="Your name" value={waitlistName} onChange={e => setWaitlistName(e.target.value)}
              style={{ flex: "1 1 160px", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14, outline: "none" }}
            />
            <input
              type="email" placeholder="Your email" value={waitlistEmail} onChange={e => setWaitlistEmail(e.target.value)} required
              style={{ flex: "1 1 200px", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14, outline: "none" }}
            />
            <button
              type="submit" disabled={submitting}
              style={{ padding: "10px 20px", borderRadius: 8, background: "#1B4F5C", color: "#fff", border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer", flexShrink: 0 }}
            >
              {submitting ? "Joining…" : "Join waitlist"}
            </button>
          </form>
        )}
      </div>

      {/* City links */}
      {country.major_cities.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: 12 }}>
            Browse by city
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {country.major_cities.map(city => (
              <Link
                key={city}
                href={`/therapists/${country.slug}/${city.toLowerCase().replace(/\s+/g, "-")}`}
                style={{ fontSize: 13, padding: "6px 14px", borderRadius: 20, background: "var(--surface)", color: "var(--link)", border: "1px solid var(--border-strong)", textDecoration: "none" }}
              >
                {city}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
