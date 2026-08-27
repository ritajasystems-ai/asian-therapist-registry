import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export const revalidate = 0;

function maskName(name: string): string {
  const parts = (name ?? "").trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return parts[0] + " " + parts[parts.length - 1][0] + ".";
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const, marginBottom: 14 },
  cardHead: { padding: "14px 18px", borderBottom: "1px solid #2E4055", display: "flex", alignItems: "center", justifyContent: "space-between" },
  cardBody: { padding: "16px 18px" },
};

export default async function ReviewsPage() {
  await requireAdmin();
  const sb = getAdminSupabase();

  const { data: reviews } = await sb
    .from("reviews")
    .select("id, rating, body, status, patient_name, created_at, clinician_id, clinicians(full_name, slug)")
    .in("status", ["pending", "flagged"])
    .order("created_at", { ascending: false });

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Pending Reviews</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>
          {(reviews ?? []).length === 0 ? "No pending reviews" : `${(reviews ?? []).length} reviews awaiting moderation`}
        </div>
      </div>

      <div style={S.content}>
        {(reviews ?? []).length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#526070" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>✓</div>
            <div style={{ fontSize: 15, color: "#8CA0B5" }}>No pending reviews</div>
          </div>
        )}

        {(reviews ?? []).map((r: any) => {
          const clinician = r.clinicians as { full_name?: string; slug?: string } | null;
          const masked = maskName(r.patient_name ?? "Anonymous");
          return (
            <div key={r.id} style={S.card}>
              <div style={S.cardHead}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>
                    <span style={{ color: "#F59E0B" }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                    {" · "}
                    <span>{clinician?.full_name ?? clinician?.slug ?? r.clinician_id}</span>
                  </div>
                  <div style={{ fontSize: 11, color: "#526070", marginTop: 3 }}>
                    Patient: <strong style={{ color: "#8CA0B5" }}>{masked}</strong>
                    {" · "}
                    {new Date(r.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <form action="/api/admin/review-action" method="POST" style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="action" value="approve" />
                    <button type="submit" style={{ background: "rgba(46,139,154,0.15)", border: "1px solid rgba(46,139,154,0.3)", color: "#2E8B9A", fontSize: 12, fontWeight: 600, padding: "6px 14px", borderRadius: 6, cursor: "pointer" }}>
                      Approve
                    </button>
                  </form>
                  <form action="/api/admin/review-action" method="POST" style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="action" value="reject" />
                    <button type="submit" style={{ background: "rgba(244,63,94,0.12)", border: "1px solid rgba(244,63,94,0.3)", color: "#F43F5E", fontSize: 12, fontWeight: 600, padding: "6px 14px", borderRadius: 6, cursor: "pointer" }}>
                      Reject
                    </button>
                  </form>
                </div>
              </div>
              <div style={S.cardBody}>
                <p style={{ fontSize: 13, color: "#8CA0B5", lineHeight: 1.7, margin: 0 }}>
                  {r.body ?? <span style={{ color: "#526070", fontStyle: "italic" }}>No written review</span>}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
