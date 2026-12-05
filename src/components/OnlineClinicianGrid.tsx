import Link from "next/link";
import type { OnlineClinician } from "@/lib/online-clinicians";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
}

/**
 * "Online therapists who see clients in X" section for location pages.
 * Plain component (no hooks, no server-only imports) so both server pages and
 * the client CountryPage can render it.
 */
export default function OnlineClinicianGrid({
  clinicians,
  placeName,
  hasLocal,
}: {
  clinicians: OnlineClinician[];
  placeName: string;
  hasLocal: boolean;
}) {
  if (clinicians.length === 0) return null;
  return (
    <section style={{ marginBottom: 48 }}>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 6px" }}>
        {hasLocal ? `Also available online in ${placeName}` : `Online therapists who see clients in ${placeName}`}
      </h2>
      <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 18px", lineHeight: 1.6, maxWidth: 640 }}>
        These verified clinicians offer video sessions to clients in {placeName}. Open a profile to see their
        languages, fees and how to send an enquiry.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {clinicians.map((c) => (
          <Link key={c.id} href={`/therapists/${c.slug}`} style={{ textDecoration: "none" }}>
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px", cursor: "pointer", height: "100%" }}>
              <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#B8D8DE", color: "#1B4F5C", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
                  {initials(c.full_name ?? "?")}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--accent-fg)" }}>{c.full_name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {c.clinician_type && c.clinician_type.toLowerCase() !== "other"
                      ? c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1)
                      : "Therapist"} · Online
                  </div>
                </div>
              </div>
              {c.bio && (
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, margin: "0 0 12px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {c.bio}
                </p>
              )}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                <span style={{ fontSize: 11, padding: "2px 7px", borderRadius: 10, background: "var(--teal-50)", color: "var(--accent-fg)" }}>🎥 Online sessions</span>
                {(c.languages ?? []).slice(0, 3).map((l) => (
                  <span key={l} style={{ fontSize: 11, padding: "2px 7px", borderRadius: 10, background: "var(--teal-50)", color: "var(--accent-fg)" }}>{l}</span>
                ))}
                {c.books_online && (
                  <span style={{ fontSize: 11, padding: "2px 7px", borderRadius: 10, background: "var(--teal-50)", color: "var(--accent-fg)" }}>Books online</span>
                )}
                {c.accepting_patients && (
                  <span style={{ fontSize: 11, padding: "2px 7px", borderRadius: 10, background: "#F0FFF4", color: "#276749" }}>Accepting</span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
