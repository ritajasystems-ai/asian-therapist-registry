import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";

export const revalidate = 0;

async function getClinicians(status?: string, tier?: string) {
  const sb = getAdminSupabase();
  let q = sb.from("clinicians")
    .select("id, full_name, slug, clinician_type, country, city, verification_status, subscription_tier, accepting_patients, years_experience, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (status) q = q.eq("verification_status", status);
  if (tier) q = q.eq("subscription_tier", tier);
  const { data } = await q;
  return data ?? [];
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const },
  th: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "12px 16px", textAlign: "left" as const, borderBottom: "1px solid #2E4055" },
  td: { padding: "11px 16px", fontSize: 12, color: "#8CA0B5", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const },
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

export default async function CliniciansPage({ searchParams }: { searchParams: Promise<{ status?: string; tier?: string }> }) {
  await requireAdmin();
  const { status, tier } = await searchParams;
  const clinicians = await getClinicians(status, tier);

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
          <span style={{ borderLeft: "1px solid #2E4055", margin: "0 2px" }} />
          {filterBtn("Free", "tier", "free", tier)}
          {filterBtn("Pro", "tier", "professional", tier)}
          {filterBtn("Featured", "tier", "featured", tier)}
        </div>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={S.th}>Name</th>
                <th style={S.th}>Type</th>
                <th style={S.th}>Location</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Tier</th>
                <th style={S.th}>Accepting</th>
                <th style={S.th}>Joined</th>
                <th style={S.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clinicians.length === 0 && (
                <tr><td colSpan={8} style={{ ...S.td, textAlign: "center", color: "#526070", padding: "40px" }}>No clinicians match this filter</td></tr>
              )}
              {clinicians.map((c: any) => (
                <tr key={c.id}>
                  <td style={{ ...S.td, color: "#E8EDF3", fontWeight: 500 }}>
                    {c.full_name ?? c.slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                  </td>
                  <td style={S.td}>{c.clinician_type}</td>
                  <td style={S.td}>{[c.city, c.country].filter(Boolean).join(", ")}</td>
                  <td style={S.td}><StatusChip s={c.verification_status} /></td>
                  <td style={S.td}><TierChip t={c.subscription_tier} /></td>
                  <td style={S.td}>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: c.accepting_patients ? "#10B981" : "#F43F5E", display: "inline-block" }}></span>
                      {c.accepting_patients ? "Yes" : "No"}
                    </span>
                  </td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  <td style={S.td}>
                    <Link href={`/admin/clinicians/${c.id}`} style={{ color: "#2E8B9A", fontSize: 12, textDecoration: "none", marginRight: 12 }}>Edit →</Link>
                    {c.verification_status === "verified" ? (
                      <Link href={`/therapists/${c.slug}`} target="_blank" style={{ color: "#526070", fontSize: 12, textDecoration: "none" }}>View ↗</Link>
                    ) : (
                      <span style={{ color: "#3A4A5E", fontSize: 12 }} title="Not public — only verified profiles are visible">View ↗</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
