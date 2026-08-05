import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { redirect, notFound } from "next/navigation";
import ReplyForm from "@/components/ReplyForm";

const BG     = "#0F1623";
const SURFACE = "#1E2A3A";
const BORDER  = "#2E4055";
const TEAL    = "#2E8B9A";
const TEXT    = "#E8EDF3";
const MUTED   = "#526070";
const TEXT2   = "#A8B8C8";

function timeLabel(dateStr: string): string {
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export default async function InquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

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

  const { data: inquiry } = await admin
    .from("inquiries")
    .select("*")
    .eq("id", id)
    .single();

  if (!inquiry || inquiry.clinician_id !== clinician.id) notFound();

  // Mark as viewed if new
  if (inquiry.status === "new") {
    await admin
      .from("inquiries")
      .update({ status: "viewed", viewed_at: new Date().toISOString() })
      .eq("id", id);
  }

  const { data: messages } = await admin
    .from("inquiry_messages")
    .select("*")
    .eq("inquiry_id", id)
    .order("created_at", { ascending: true });

  const msgs = messages ?? [];

  return (
    <div style={{ minHeight: "100vh", background: BG, padding: "40px 24px" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        {/* Back */}
        <a href="/dashboard/clinician/inquiries" style={{ fontSize: 13, color: TEAL, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4, marginBottom: 24 }}>
          ← Back to inquiries
        </a>

        {/* Patient header */}
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: "20px 24px", marginBottom: 24 }}>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 400, color: TEXT, margin: "0 0 12px 0" }}>
            {inquiry.patient_name}
          </h1>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 13, color: MUTED }}>
            <span>✉️ <a href={`mailto:${inquiry.patient_email}`} style={{ color: TEAL }}>{inquiry.patient_email}</a></span>
            {inquiry.topic && <span>📌 {inquiry.topic}</span>}
            <span>🖥 {inquiry.session_format}</span>
            <span>🕒 {timeLabel(inquiry.created_at)}</span>
          </div>
        </div>

        {/* Message thread */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
          {msgs.map((m) => {
            const isClinicain = m.sender === "clinician";
            return (
              <div
                key={m.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isClinicain ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "80%",
                    background: isClinicain ? "rgba(46,139,154,0.15)" : SURFACE,
                    border: `1px solid ${isClinicain ? TEAL : BORDER}`,
                    borderRadius: 12,
                    padding: "12px 16px",
                  }}
                >
                  <div style={{ fontSize: 12, color: MUTED, marginBottom: 6, fontWeight: 600 }}>
                    {isClinicain ? clinician.full_name : inquiry.patient_name}
                  </div>
                  <div style={{ fontSize: 14, color: TEXT2, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                    {m.body}
                  </div>
                  <div style={{ fontSize: 11, color: MUTED, marginTop: 8, textAlign: "right" }}>
                    {timeLabel(m.created_at)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Reply box */}
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 16, padding: "20px 24px" }}>
          <h3 style={{ fontFamily: "Georgia, serif", fontSize: 16, fontWeight: 400, color: TEXT, margin: "0 0 14px 0" }}>
            Reply
          </h3>
          <ReplyForm inquiryId={id} />
        </div>
      </div>
    </div>
  );
}
