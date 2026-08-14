import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export const revalidate = 0;

async function getData() {
  const sb = getAdminSupabase();
  const { data } = await sb
    .from("clinicians")
    .select("id, slug, subscription_tier, country, verification_status, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  return data ?? [];
}

const TIER_PRICE: Record<string, number> = { free: 0, professional: 999, featured: 2499 };

const tierChip = (tier: string) => {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    free: { bg: "rgba(82,96,112,0.25)", color: "#8CA0B5", label: "FREE" },
    professional: { bg: "rgba(46,139,154,0.2)", color: "#2E8B9A", label: "PROFESSIONAL" },
    featured: { bg: "rgba(245,158,11,0.2)", color: "#F59E0B", label: "FEATURED" },
  };
  const s = map[tier] ?? map.free;
  return (
    <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 20, background: s.bg, color: s.color, letterSpacing: "0.06em" }}>
      {s.label}
    </span>
  );
};

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const, marginBottom: 20 },
  cardHead: { padding: "14px 20px", borderBottom: "1px solid #2E4055" },
  label: { fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "#526070", marginBottom: 4 } as React.CSSProperties,
};

export default async function BillingPage() {
  await requireAdmin();
  const clinicians = await getData();

  const counts = { free: 0, professional: 0, featured: 0 };
  for (const c of clinicians) {
    const t = (c.subscription_tier ?? "free").toLowerCase();
    if (t in counts) counts[t as keyof typeof counts]++;
  }

  const statCards = [
    { label: "Free", count: counts.free, price: 0, revenue: 0, color: "#8CA0B5", bg: "rgba(82,96,112,0.15)" },
    { label: "Professional", count: counts.professional, price: 999, revenue: counts.professional * 999, color: "#2E8B9A", bg: "rgba(46,139,154,0.12)" },
    { label: "Featured", count: counts.featured, price: 2499, revenue: counts.featured * 2499, color: "#F59E0B", bg: "rgba(245,158,11,0.12)" },
  ];
  const totalMRR = statCards.reduce((s, c) => s + c.revenue, 0);

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Billing &amp; Tiers</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>Manual tier management — NPR-anchored pricing</div>
      </div>

      <div style={S.content}>
        {/* MRR Summary */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {statCards.map((s) => (
            <div key={s.label} style={{ ...S.card, marginBottom: 0, padding: "18px 20px", borderLeft: `3px solid ${s.color}` }}>
              <div style={{ fontSize: 12, color: "#8CA0B5", marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "#E8EDF3", marginBottom: 4 }}>{s.count}</div>
              <div style={{ fontSize: 11, color: "#526070" }}>
                {s.price === 0 ? "Free" : `NPR ${s.price}/mo`}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: s.color, marginTop: 8 }}>
                {s.revenue === 0 ? "—" : `NPR ${s.revenue.toLocaleString()}`}
              </div>
            </div>
          ))}
          <div style={{ ...S.card, marginBottom: 0, padding: "18px 20px", borderLeft: "3px solid #10B981" }}>
            <div style={{ fontSize: 12, color: "#8CA0B5", marginBottom: 6 }}>Total MRR</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#10B981", marginBottom: 4 }}>NPR {totalMRR.toLocaleString()}</div>
            <div style={{ fontSize: 11, color: "#526070" }}>{clinicians.length} total clinicians</div>
          </div>
        </div>

        {/* Tier Change Form */}
        <div style={{ ...S.card, marginBottom: 24 }}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Manual Tier Change</div>
            <div style={{ fontSize: 11, color: "#526070", marginTop: 3 }}>Updates subscription tier immediately — no payment processing</div>
          </div>
          <div style={{ padding: "20px" }}>
            <form action="/api/admin/billing-update" method="POST" style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
              <div>
                <div style={S.label}>Clinician</div>
                <select name="clinician_id" required style={{ background: "#0F1623", border: "1px solid #2E4055", color: "#E8EDF3", borderRadius: 6, padding: "8px 12px", fontSize: 13, minWidth: 260 }}>
                  <option value="">— select clinician —</option>
                  {clinicians.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.slug} ({(c.subscription_tier ?? "free").toLowerCase()})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div style={S.label}>New Tier</div>
                <select name="tier" required style={{ background: "#0F1623", border: "1px solid #2E4055", color: "#E8EDF3", borderRadius: 6, padding: "8px 12px", fontSize: 13 }}>
                  <option value="free">Free</option>
                  <option value="professional">Professional (NPR 999/mo)</option>
                  <option value="featured">Featured (NPR 2499/mo)</option>
                </select>
              </div>
              <button type="submit" style={{ background: "#2E8B9A", border: "none", color: "#fff", fontSize: 13, fontWeight: 600, padding: "9px 20px", borderRadius: 6, cursor: "pointer" }}>
                Update Tier
              </button>
            </form>
          </div>
        </div>

        {/* Clinicians Table */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>All Clinicians</div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #2E4055" }}>
                  {["Name / Slug", "Tier", "Country", "Status", "Joined"].map((h) => (
                    <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#526070" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {clinicians.map((c: any, i: number) => (
                  <tr key={c.id} style={{ borderBottom: i < clinicians.length - 1 ? "1px solid #253347" : "none" }}>
                    <td style={{ padding: "10px 16px", color: "#E8EDF3" }}>{c.slug}</td>
                    <td style={{ padding: "10px 16px" }}>{tierChip(c.subscription_tier ?? "free")}</td>
                    <td style={{ padding: "10px 16px", color: "#8CA0B5" }}>{c.country ?? "—"}</td>
                    <td style={{ padding: "10px 16px" }}>
                      <span style={{
                        fontSize: 10, padding: "3px 8px", borderRadius: 20, fontWeight: 600,
                        background: c.verification_status === "verified" ? "rgba(16,185,129,0.15)" : c.verification_status === "rejected" ? "rgba(244,63,94,0.15)" : "rgba(245,158,11,0.15)",
                        color: c.verification_status === "verified" ? "#10B981" : c.verification_status === "rejected" ? "#F43F5E" : "#F59E0B",
                      }}>
                        {(c.verification_status ?? "pending").toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: "10px 16px", color: "#526070" }}>{new Date(c.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {clinicians.length === 0 && (
              <div style={{ padding: "40px", textAlign: "center", color: "#526070" }}>No clinicians yet</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
