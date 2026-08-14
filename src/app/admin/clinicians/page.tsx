import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";

export const revalidate = 0;

async function getClinicians(status?: string, tier?: string, spam?: string) {
  const sb = getAdminSupabase();
  let q = sb.from("clinicians")
    .select("id, full_name, slug, email, photo_url, clinician_type, country, city, signup_ip, signup_country, verification_status, subscription_tier, accepting_patients, years_experience, created_at, rejection_reason")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);
  if (spam === "1") {
    // Spam has no dedicated status — it's a rejection whose reason was tagged as spam/fake/test.
    q = q.eq("verification_status", "rejected").ilike("rejection_reason", "%spam%");
  } else if (status) {
    q = q.eq("verification_status", status);
  }
  if (tier) q = q.eq("subscription_tier", tier);
  const { data } = await q;
  return data ?? [];
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "auto" as const },
  th: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "12px 16px", textAlign: "left" as const, borderBottom: "1px solid #2E4055", whiteSpace: "nowrap" as const },
  td: { padding: "11px 16px", fontSize: 12, color: "#8CA0B5", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const, whiteSpace: "nowrap" as const },
};

function Chip({ label, bg, color }: { label: string; bg: string; color: string }) {
  return <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" as const, padding: "2px 8px", borderRadius: 20, background: bg, color }}>{label}</span>;
}

function StatusChip({ s }: { s: string }) {
  if (s === "verified") return <Chip label="verified" bg="rgba(16,185,129,0.12)" color="#10B981" />;
  if (s === "pending")  return <Chip label="pending"  bg="rgba(245,158,11,0.15)" color="#F59E0B" />;
  if (s === "paused")   return <Chip label="paused"   bg="rgba(148,163,184,0.15)" color="#94A3B8" />;
  return <Chip label="rejected" bg="rgba(244,63,94,0.12)" color="#F43F5E" />;
}

function TierChip({ t }: { t: string }) {
  if (t === "featured")     return <Chip label="featured"     bg="rgba(245,158,11,0.15)" color="#F59E0B" />;
  if (t === "professional") return <Chip label="professional" bg="rgba(46,139,154,0.15)" color="#2E8B9A" />;
  return <Chip label="free" bg="#253347" color="#8CA0B5" />;
}

export default async function CliniciansPage({ searchParams }: { searchParams: Promise<{ status?: string; tier?: string; spam?: string }> }) {
  await requireAdmin();
  const { status, tier, spam } = await searchParams;
  const clinicians = await getClinicians(status, tier, spam);

  const filterBtn = (label: string, param: string, value: string, current?: string) => {
    const active = current === value;
    return (
      <Link href={`/admin/clinicians?${param}=${value}`}
        style={{ fontSize: 12, padding: "5px 12px", borderRadius: 6, border: "1px solid", textDecoration: "none",
          borderColor: active ? "#2E8B9A" : "#2E4055",
          background: active ? "rgba(46,139,154,0.15)" : "transparent",
          color: active ? "#2E8B9A" : "#8CA0B5" }}>
        {label}
      </Link>
    );
  };

  return (
    <>
      <div style={S.topbar}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>All Clinicians</div>
          <div style={{ fontSize: 12, color: "#526070", marginTop: 1 }}>{clinicians.length} shown</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" as const }}>
          <Link href="/admin/clinicians" style={{ fontSize: 12, padding: "5px 12px", borderRadius: 6, border: "1px solid #2E4055", textDecoration: "none", color: "#8CA0B5", background: "transparent" }}>All</Link>
          {filterBtn("Pending", "status", "pending", status)}
          {filterBtn("Verified", "status", "verified", status)}
          {filterBtn("Paused", "status", "paused", status)}
          {filterBtn("Rejected", "status", "rejected", status)}
          {filterBtn("Spam", "spam", "1", spam)}
          <span style={{ borderLeft: "1px solid #2E4055", margin: "0 2px" }} />
          {filterBtn("Free", "tier", "free", tier)}
          {filterBtn("Pro", "tier", "professional", tier)}
          {filterBtn("Featured", "tier", "featured", tier)}
          <span style={{ borderLeft: "1px solid #2E4055", margin: "0 2px" }} />
          <Link href="/admin/clinicians/deleted" style={{ fontSize: 12, padding: "5px 12px", borderRadius: 6, border: "1px solid #2E4055", textDecoration: "none", color: "#8CA0B5", background: "transparent" }}>Deleted →</Link>
        </div>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={S.th}>Name</th>
                <th style={S.th}>Email</th>
                <th style={S.th}>Type</th>
                <th style={S.th}>Location (self-reported)</th>
                <th style={S.th}>Signup IP / country</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Tier</th>
                <th style={S.th}>Accepting</th>
                <th style={S.th}>Joined</th>
                <th style={S.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clinicians.length === 0 && (
                <tr><td colSpan={10} style={{ ...S.td, textAlign: "center", color: "#526070", padding: "40px" }}>No clinicians match this filter</td></tr>
              )}
              {clinicians.map((c: any) => {
                const selfCountry = c.country;
                const ipCountry = c.signup_country;
                const countryMismatch = selfCountry && ipCountry && selfCountry !== "Global" && selfCountry !== "Other" && selfCountry !== ipCountry;
                const rowLink = `/admin/clinicians/${c.id}`;
                const cellLink = { color: "inherit", textDecoration: "none", display: "block" } as React.CSSProperties;
                return (
                <tr key={c.id} style={{ cursor: "pointer" }}>
                  <td style={{ ...S.td, color: "#E8EDF3", fontWeight: 500, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, display: "flex", alignItems: "center", gap: 8, padding: "11px 16px" }}>
                      {c.photo_url ? (
                        <img src={c.photo_url} alt="" style={{ width: 24, height: 24, borderRadius: "50%", objectFit: "cover" }} />
                      ) : (
                        <span style={{ width: 24, height: 24, borderRadius: "50%", background: "#253347", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#526070" }}>
                          {(c.full_name ?? c.slug).charAt(0).toUpperCase()}
                        </span>
                      )}
                      {c.full_name ?? c.slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                    </Link>
                  </td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, padding: "11px 16px" }}>{c.email ?? "—"}</Link>
                  </td>
                  <td style={{ ...S.td, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, padding: "11px 16px" }}>{c.clinician_type}</Link>
                  </td>
                  <td style={{ ...S.td, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, padding: "11px 16px" }}>{[c.city, c.country].filter(Boolean).join(", ") || "—"}</Link>
                  </td>
                  <td style={{ ...S.td, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, padding: "11px 16px" }}>
                      {c.signup_ip ? (
                        <span title={countryMismatch ? `Self-reported "${selfCountry}" doesn't match IP-detected "${ipCountry}"` : undefined}
                          style={{ fontFamily: "ui-monospace, monospace", fontSize: 11, color: countryMismatch ? "#F59E0B" : "#8CA0B5" }}>
                          {c.signup_ip} {ipCountry ? `(${ipCountry})` : ""} {countryMismatch ? "⚠" : ""}
                        </span>
                      ) : (
                        <span style={{ color: "#3A4A5E" }}>— pre-tracking</span>
                      )}
                    </Link>
                  </td>
                  <td style={{ ...S.td, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, padding: "11px 16px" }}><StatusChip s={c.verification_status} /></Link>
                  </td>
                  <td style={{ ...S.td, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, padding: "11px 16px" }}><TierChip t={c.subscription_tier} /></Link>
                  </td>
                  <td style={{ ...S.td, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, display: "flex", alignItems: "center", gap: 5, padding: "11px 16px" }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: c.accepting_patients ? "#10B981" : "#F43F5E", display: "inline-block" }}></span>
                      {c.accepting_patients ? "Yes" : "No"}
                    </Link>
                  </td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11, padding: 0 }}>
                    <Link href={rowLink} style={{ ...cellLink, padding: "11px 16px" }}>{new Date(c.created_at).toLocaleString()}</Link>
                  </td>
                  <td style={S.td}>
                    <Link href={`/admin/clinicians/${c.id}`} style={{ color: "#2E8B9A", fontSize: 12, textDecoration: "none", marginRight: 10 }}>Edit →</Link>
                    {c.verification_status === "verified" ? (
                      <Link href={`/therapists/${c.slug}`} target="_blank" style={{ color: "#526070", fontSize: 12, textDecoration: "none", marginRight: 10 }}>View ↗</Link>
                    ) : (
                      <span style={{ color: "#3A4A5E", fontSize: 12, marginRight: 10 }} title="Not public — only verified profiles are visible">View ↗</span>
                    )}
                    {c.verification_status !== "paused" && (
                      <form action="/api/admin/verify" method="POST" style={{ display: "inline" }}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="action" value="pause" />
                        <input type="hidden" name="reason" value="Paused by admin from the clinicians list for review." />
                        <input type="hidden" name="redirect_to" value="/admin/clinicians" />
                        <button type="submit" style={{ background: "none", border: "none", color: "#F59E0B", fontSize: 12, cursor: "pointer", padding: 0, fontFamily: "inherit", marginRight: 10 }}>Pause</button>
                      </form>
                    )}
                    {c.verification_status !== "rejected" && (
                      <form action="/api/admin/verify" method="POST" style={{ display: "inline" }}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="action" value="reject" />
                        <input type="hidden" name="reason" value="Rejected by admin from the clinicians list." />
                        <input type="hidden" name="redirect_to" value="/admin/clinicians" />
                        <button type="submit" style={{ background: "none", border: "none", color: "#F43F5E", fontSize: 12, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>Reject</button>
                      </form>
                    )}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
