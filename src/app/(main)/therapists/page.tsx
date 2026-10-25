import Link from "next/link";
import { COUNTRIES, COUNTRIES_BY_REGION, SUB_REGIONS } from "@/lib/countries";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Asian Therapists by Country — Browse the Directory",
  description: `Browse verified Asian psychologists and psychiatrists in ${COUNTRIES.length} countries — South Asia, Southeast Asia, East Asia, Central Asia, and West Asia.`,
  pathname: "/therapists",
});

export default function TherapistsIndexPage() {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 32, fontWeight: 400, color: "var(--text-primary, #1B4F5C)", margin: "0 0 12px", lineHeight: 1.2 }}>
          Find a therapist across Asia
        </h1>
        <p style={{ fontSize: 15, color: "var(--text-secondary, #4A5568)", maxWidth: 640, lineHeight: 1.7, margin: 0 }}>
          Browse {COUNTRIES.length} countries. Every listed clinician is manually verified. Filter by language, ethnicity, speciality, and session format.
        </p>
      </div>

      {SUB_REGIONS.map(region => (
        <div key={region} style={{ marginBottom: 48 }}>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 19, fontWeight: 400, color: "var(--text-primary, #2D3748)", margin: "0 0 16px", paddingBottom: 10, borderBottom: "1px solid var(--border, #E2E8F0)" }}>
            {region}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
            {(COUNTRIES_BY_REGION[region] ?? []).slice().sort((a, b) => a.country.localeCompare(b.country)).map(c => (
              <Link
                key={c.slug}
                href={`/therapists/${c.slug}`}
                style={{ textDecoration: "none" }}
              >
                <div style={{
                  background: "var(--surface, #fff)", border: "1px solid var(--border, #E2E8F0)", borderRadius: 12,
                  padding: "16px 18px", transition: "border-color 0.15s",
                  cursor: "pointer",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    {(() => {
                      const iso = [...c.flag].map(ch => String.fromCharCode(ch.codePointAt(0)! - 127397)).join("").toLowerCase();
                      const codepoints = [...c.flag].map(ch => ch.codePointAt(0)!.toString(16)).join("-");
                      return (
                        <>
                          <img
                            src={`https://cdn.jsdelivr.net/gh/twitter/twemoji@14/assets/svg/${codepoints}.svg`}
                            width={24} height={24} alt={c.country}
                            style={{ borderRadius: 2 }}
                          />
                          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "var(--teal-500, #2E8B9A)", background: "var(--teal-50, #EBF4F6)", border: "1px solid var(--teal-200, #B8D8DE)", borderRadius: 4, padding: "2px 6px" }}>{iso.toUpperCase()}</span>
                        </>
                      );
                    })()}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary, #1B4F5C)", marginBottom: 4 }}>{c.country}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted, #718096)" }}>{c.primary_languages.slice(0, 2).join(", ")}</div>
                  <div style={{ marginTop: 8, display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {c.private_mental_health_practice === "yes" && (
                      <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "#F0FFF4", color: "#276749", border: "1px solid #C6F6D5" }}>Active</span>
                    )}
                    {c.private_mental_health_practice === "limited" && (
                      <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "#FFFBEB", color: "#92400E", border: "1px solid #FDE68A" }}>Growing</span>
                    )}
                    {c.diaspora_significance === "high" && (
                      <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "#EBF4F6", color: "#1B4F5C", border: "1px solid #B8D8DE" }}>Diaspora</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
