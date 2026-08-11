"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ApproveButton({
  requestId,
  clinicianId,
  tier,
  action,
}: {
  requestId: string;
  clinicianId: string;
  tier: string;
  action: "approve" | "reject";
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handle() {
    setLoading(true);
    await fetch("/api/admin/upgrade-requests/resolve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request_id: requestId, clinician_id: clinicianId, tier, action }),
    });
    router.refresh();
    setLoading(false);
  }

  const isApprove = action === "approve";
  return (
    <button
      onClick={handle}
      disabled={loading}
      style={{
        fontSize: 11,
        padding: "4px 10px",
        borderRadius: 5,
        border: "1px solid",
        cursor: loading ? "not-allowed" : "pointer",
        fontWeight: 600,
        background: isApprove ? "rgba(16,185,129,0.12)" : "rgba(244,63,94,0.08)",
        color: isApprove ? "#10B981" : "#F43F5E",
        borderColor: isApprove ? "rgba(16,185,129,0.3)" : "rgba(244,63,94,0.25)",
        opacity: loading ? 0.6 : 1,
      }}
    >
      {loading ? "…" : isApprove ? "Approve" : "Reject"}
    </button>
  );
}
