"use client";

import { useState } from "react";

export default function NudgeButton({ inquiryId }: { inquiryId: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const nudge = async () => {
    setState("sending");
    try {
      const res = await fetch("/api/admin/inquiries/nudge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inquiry_id: inquiryId }),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  if (state === "sent") return <span style={{ fontSize: 12, color: "#34D399" }}>✓ Nudged</span>;
  return (
    <button
      onClick={nudge}
      disabled={state === "sending"}
      style={{ fontSize: 12, padding: "4px 12px", borderRadius: 6, background: state === "error" ? "#7F1D1D" : "#2E8B9A", color: "#fff", border: "none", cursor: "pointer", opacity: state === "sending" ? 0.6 : 1 }}
    >
      {state === "sending" ? "Sending…" : state === "error" ? "Failed — retry" : "Nudge clinician"}
    </button>
  );
}
