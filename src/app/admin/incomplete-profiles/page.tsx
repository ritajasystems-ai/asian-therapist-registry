import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";
import { getProfileGaps } from "@/lib/clinician-status";

export const revalidate = 0;

async function getIncomplete(tier?: string) {
  const sb = getAdminSupabase();
  let q = sb
    .from("clinicians")
    .select("id, full_name, slug, clinician_type, country, city, countries_served, serve_global, bio, specialties, photo_url, verification_status, subscription_tier, created_at")
    .is("deleted_at", null)
    .not("verification_status", "in", "(rejected,paused)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (tier) q = q.eq("subscription_tier", tier);
  const { data } = await q;

  return (data ?? [])
    .map((c: Parameters<typeof getProfileGaps>[0] & Record<string, unknown>) => ({
      ...c,
      gaps: getProfileGaps(c),
    }))
    .filter((c) => c.gaps.length > 0);
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const },
  th: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "12px 16px", textAlign: "left" as const, borderBottom: "1px solid #2E4055" },
  td: { padding: "11px 16px", fontSize: 12, color: "#8CA0B5", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const },
  gapTag: { fontSize: 10, fontWeight: 600, padding: "2px 7px", borderRadius: 12, background: "rgba(244,63,94,0.12)", color: "#F43F5E", marginRight: 4, display: "inline-block" as const },
};

export default async function IncompleteProfilesPage({ searchParams }: { searchParams: Promise<{ tier?: string }> }) {
  await requireAdmin();
  const { tier } = await searchParams;
  const clinicians = await getIncomplete(tier);

  const tierBtn = (label: string, value: string) => {
    const active = tier === value;
    return (
      <Link href={`/admin/incomplete-profiles?tier=${value}`}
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
      <div style={{ ...S.topbar, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Incomplete Profiles</div>
          <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>
            {clinicians.length === 0
              ? "All non-rejected profiles have country, bio, specialties, and photo filled in"
              : `${clinicians.length} profile${clinicians.length !== 1 ? "s" : ""} missing required publish fields`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" as const, alignItems: "center" }}>
          <form action="/api/admin/notify-recovered-listings" method="POST">
            <button type="submit" style={{ fontSize: 12, padding: "5px 12px", borderRadius: 6, border: "1px solid #2E8B9A", background: "rgba(46,139,154,0.15)", color: "#2E8B9A", cursor: "pointer", fontFamily: "inherit" }}>
              Email recovered applicants
            </button>
          </form>
          <Link href="/admin/incomplete-profiles" style={{ fontSize: 12, padding: "5px 12px", borderRadius: 6, border: "1px solid #2E4055", textDecoration: "none", color: "#8CA0B5", background: "transparent" }}>All tiers</Link>
          {tierBtn("Free", "free")}
          {tierBtn("Pro", "professional")}
          {tierBtn("Featured", "featured")}
        </div>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={S.th}>Name</th>
                <th style={S.th}>Type</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Missing</th>
                <th style={S.th}>Joined</th>
                <th style={S.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clinicians.length === 0 && (
                <tr><td colSpan={6} style={{ ...S.td, textAlign: "center", color: "#526070", padding: "40px" }}>Nothing to review</td></tr>
              )}
              {clinicians.map((c: any) => (
                <tr key={c.id}>
                  <td style={{ ...S.td, color: "#E8EDF3", fontWeight: 500 }}>
                    {c.full_name ?? c.slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                  </td>
                  <td style={S.td}>{c.clinician_type}</td>
                  <td style={S.td}>{c.verification_status}</td>
                  <td style={S.td}>
                    {c.gaps.map((g: string) => <span key={g} style={S.gapTag}>{g}</span>)}
                  </td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  <td style={S.td}>
                    <Link href={`/admin/clinicians/${c.id}`} style={{ color: "#2E8B9A", fontSize: 12, textDecoration: "none", marginRight: 12 }}>Review →</Link>
                    {c.verification_status !== "paused" && (
                      <form action="/api/admin/verify" method="POST" style={{ display: "inline" }}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="action" value="pause" />
                        <input type="hidden" name="reason" value="Profile incomplete — missing required details." />
                        <input type="hidden" name="redirect_to" value="/admin/incomplete-profiles" />
                        <button type="submit" style={{ background: "none", border: "none", color: "#F59E0B", fontSize: 12, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>Pause</button>
                      </form>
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
