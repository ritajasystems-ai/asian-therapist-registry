import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { redirect } from "next/navigation";

const BG     = "#0F1623";
const SURFACE = "#1E2A3A";
const BORDER  = "#2E4055";
const TEXT    = "#E8EDF3";
const MUTED   = "#526070";
const SAFFRON = "#E8A04A";

const STATUS_PILL: Record<string, { label: string; bg: string; color: string }> = {
  pending:   { label: "PENDING",   bg: "#3D2E00", color: SAFFRON },
  published: { label: "PUBLISHED", bg: "#0D3B1E", color: "#48BB78" },
  rejected:  { label: "REJECTED",  bg: "#3B0D0D", color: "#FC8181" },
};

export default async function ReviewsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/login");

  const admin = getAdminSupabase();

  const { data: clinician } = await admin
    .from("clinicians")
    .select("id, full_name")
    .eq("email", user.email)
    .single();

  if (!clinician) redirect("/dashboard/clinician");

  const { data: reviews } = await admin
    .from("reviews")
    .select("*")
    .eq("clinician_id", clinician.id)
    .order("created_at", { ascending: false });

  const rows = reviews ?? [];

  return (
    <div style={{ minHeight: "100vh", background: BG, padding: "40px 24px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 24, fontWeight: 400, color: TEXT, margin: "0 0 8px 0" }}>
          Reviews
        </h1>
        <p style={{ fontSize: 14, color: MUTED, margin: "0 0 28px 0" }}>
          Patient reviews submitted for your profile
        </p>

        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, overflow: "hidden" }}>
          {rows.length === 0 ? (
            <div style={{ padding: "48px 24px", textAlign: "center", color: MUTED, fontSize: 14 }}>
              No reviews yet. Reviews appear here after patients submit them via your profile.
            </div>
          ) : (
            rows.map((r, i) => {
              const pill = STATUS_PILL[r.status] ?? STATUS_PILL.pending;
              return (
                <div
                  key={r.id}
                  style={{
                    padding: "20px 24px",
                    borderTop: i === 0 ? "none" : `1px solid ${BORDER}`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: TEXT, marginBottom: 2 }}>{r.patient_name}</div>
                      <div style={{ fontSize: 13, color: SAFFRON }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", background: pill.bg, color: pill.color, borderRadius: 4, padding: "2px 8px" }}>
                      {pill.label}
                    </span>
                  </div>
                  {r.body && (
                    <p style={{ fontSize: 14, color: "#A8B8C8", lineHeight: 1.6, margin: 0 }}>{r.body}</p>
                  )}
                  <div style={{ fontSize: 12, color: MUTED, marginTop: 8 }}>
                    {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
