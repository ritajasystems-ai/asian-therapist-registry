import { getAdminSupabase } from "@/lib/admin-auth";
import ReviewForm from "@/components/ReviewForm";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function ReviewTokenPage({ params }: Props) {
  const { token } = await params;
  const sb = getAdminSupabase();

  // Fetch inquiry by id (token = inquiry UUID)
  const { data: inquiry, error } = await sb
    .from("inquiries")
    .select("id, patient_name, clinician_id, review_requested_at")
    .eq("id", token)
    .single();

  const S = {
    page: {
      minHeight: "100vh",
      background: "#0D1B22",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
    } as React.CSSProperties,
    card: {
      background: "#1B2F3E",
      borderRadius: 16,
      padding: "48px 36px",
      maxWidth: 480,
      width: "100%",
      textAlign: "center" as const,
      color: "#C8DDE8",
    },
    title: { fontSize: 22, fontWeight: 600, marginBottom: 12, color: "#E8F4F8" },
    body: { fontSize: 15, color: "#7BA3B8", lineHeight: 1.6 },
  };

  if (error || !inquiry) {
    return (
      <div style={S.page}>
        <div style={S.card}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🔗</div>
          <div style={S.title}>Invalid link</div>
          <p style={S.body}>This review link is invalid or expired.</p>
        </div>
      </div>
    );
  }

  if (!inquiry.review_requested_at) {
    return (
      <div style={S.page}>
        <div style={S.card}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🔗</div>
          <div style={S.title}>Invalid link</div>
          <p style={S.body}>This review link is invalid or expired.</p>
        </div>
      </div>
    );
  }

  // Check if a non-rejected review already exists for this inquiry
  const { data: existing } = await sb
    .from("reviews")
    .select("id, status")
    .eq("inquiry_id", token)
    .neq("status", "rejected")
    .limit(1);

  if (existing && existing.length > 0) {
    return (
      <div style={S.page}>
        <div style={S.card}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>✓</div>
          <div style={S.title}>Review already submitted</div>
          <p style={S.body}>{"You've already submitted a review. Thank you!"}</p>
        </div>
      </div>
    );
  }

  // Fetch clinician name
  const { data: clinician } = await sb
    .from("clinicians")
    .select("full_name")
    .eq("id", inquiry.clinician_id)
    .single();

  return (
    <div style={S.page}>
      <div style={{ maxWidth: 520, width: "100%" }}>
        <ReviewForm
          clinicianId={inquiry.clinician_id}
          clinicianName={clinician?.full_name ?? "your therapist"}
          patientName={inquiry.patient_name}
          inquiryId={inquiry.id}
        />
      </div>
    </div>
  );
}
