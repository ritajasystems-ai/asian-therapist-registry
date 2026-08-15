import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import Link from "next/link";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

const STATUS_PILL: Record<string, { label: string; bg: string; color: string }> = {
  new:     { label: "NEW",     bg: "#0D3B44", color: "#2E8B9A" },
  viewed:  { label: "VIEWED",  bg: "#3D2E00", color: "#E8A04A" },
  replied: { label: "REPLIED", bg: "#0D3B1E", color: "#48BB78" },
  closed:  { label: "CLOSED",  bg: "#2E2E2E", color: "#526070" },
};

export default async function InquiriesPage() {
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

  const { data: inquiries } = await admin
    .from("inquiries")
    .select("id, patient_name, topic, message, status, created_at")
    .eq("clinician_id", clinician.id)
    .order("created_at", { ascending: false });

  const rows = inquiries ?? [];
  const total   = rows.length;
  const unread  = rows.filter((r) => r.status === "new").length;
  const replied = rows.filter((r) => r.status === "replied").length;

  const BG     = "#0F1623";
  const SURFACE = "#1E2A3A";
  const BORDER  = "#2E4055";
  const TEAL    = "#2E8B9A";
  const TEXT    = "#E8EDF3";
  const MUTED   = "#526070";

  return (
    <div style={{ minHeight: "100vh", background: BG, padding: "40px 24px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 24, fontWeight: 400, color: TEXT, margin: "0 0 8px 0" }}>
          Inquiries
        </h1>
        <p style={{ fontSize: 14, color: MUTED, margin: "0 0 28px 0" }}>
          Messages from patients on your profile
        </p>

        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
          {[
            { label: "Total",   value: total },
            { label: "Unread",  value: unread },
            { label: "Replied", value: replied },
          ].map((s) => (
            <div key={s.label} style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 20px" }}>
              <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: MUTED, marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontFamily: "Georgia, serif", fontSize: 28, color: TEXT }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Inbox list */}
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, overflow: "hidden" }}>
          {rows.length === 0 ? (
            <div style={{ padding: "48px 24px", textAlign: "center", color: MUTED, fontSize: 14 }}>
              No inquiries yet. They&apos;ll appear here when patients message you.
            </div>
          ) : (
            rows.map((inq, i) => {
              const pill = STATUS_PILL[inq.status] ?? STATUS_PILL.new;
              const preview = (inq.message as string).slice(0, 60) + ((inq.message as string).length > 60 ? "…" : "");
              return (
                <Link
                  key={inq.id}
                  href={`/dashboard/clinician/inquiries/${inq.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: "16px 20px",
                    borderTop: i === 0 ? "none" : `1px solid ${BORDER}`,
                    textDecoration: "none",
                    background: inq.status === "new" ? "rgba(46,139,154,0.05)" : "transparent",
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: TEXT }}>{inq.patient_name}</span>
                      {inq.topic && (
                        <span style={{ fontSize: 11, color: TEAL, background: "rgba(46,139,154,0.12)", borderRadius: 4, padding: "2px 6px" }}>
                          {inq.topic}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13, color: MUTED }}>{preview}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", background: pill.bg, color: pill.color, borderRadius: 4, padding: "2px 8px" }}>
                      {pill.label}
                    </span>
                    <span style={{ fontSize: 12, color: MUTED }}>{timeAgo(inq.created_at)}</span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
