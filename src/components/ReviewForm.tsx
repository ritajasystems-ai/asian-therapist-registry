"use client";

import { useState } from "react";

interface Props {
  clinicianId: string;
  clinicianName: string;
  patientName: string;
  inquiryId: string;
}

function maskName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return parts[0] + " " + parts[parts.length - 1][0] + ".";
}

export default function ReviewForm({ clinicianId, clinicianName, patientName, inquiryId }: Props) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const displayName = maskName(patientName);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      setErrorMsg("Please select a star rating.");
      return;
    }
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inquiry_id: inquiryId, clinician_id: clinicianId, rating, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Something went wrong. Please try again.");
        setStatus("error");
      } else {
        setStatus("success");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div style={{ background: "#1B2F3E", borderRadius: 12, padding: "40px 28px", textAlign: "center", color: "#C8DDE8" }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>✓</div>
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Thank you for your review!</div>
        <div style={{ fontSize: 14, color: "#7BA3B8", lineHeight: 1.6 }}>
          Your review will appear after a brief moderation check.
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ background: "#1B2F3E", borderRadius: 12, padding: "32px 28px", color: "#C8DDE8" }}>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4, color: "#E8F4F8" }}>
        Share your experience
      </h2>
      <p style={{ fontSize: 13, color: "#7BA3B8", marginBottom: 24, lineHeight: 1.5 }}>
        with <strong style={{ color: "#C8DDE8" }}>{clinicianName}</strong>
      </p>

      {/* Star rating */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.08em", color: "#7BA3B8", marginBottom: 10 }}>
          Your rating
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 32,
                color: star <= (hovered || rating) ? "#F59E0B" : "#2E4A5E",
                transition: "color 0.1s",
                padding: "0 2px",
                lineHeight: 1,
              }}
              aria-label={`${star} star${star !== 1 ? "s" : ""}`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      {/* Written review */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.08em", color: "#7BA3B8", marginBottom: 8 }}>
          Written review <span style={{ color: "#4A6880", fontWeight: 400, textTransform: "none", letterSpacing: "normal" }}>(optional)</span>
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Share your experience…"
          rows={5}
          style={{
            width: "100%",
            background: "#0D1B22",
            border: "1px solid #2E4A5E",
            borderRadius: 8,
            padding: "12px 14px",
            color: "#C8DDE8",
            fontSize: 14,
            lineHeight: 1.6,
            resize: "vertical",
            outline: "none",
            fontFamily: "inherit",
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* Anonymous notice */}
      <div style={{
        background: "rgba(46,155,170,0.08)",
        border: "1px solid rgba(46,155,170,0.2)",
        borderRadius: 8,
        padding: "10px 14px",
        fontSize: 12,
        color: "#7BA3B8",
        marginBottom: 24,
        lineHeight: 1.5,
      }}>
        Your review will be published as <strong style={{ color: "#2E9BAA" }}>{displayName}</strong>.{" "}
        e.g. Aarav M.
      </div>

      {errorMsg && (
        <div style={{ color: "#F87171", fontSize: 13, marginBottom: 16 }}>{errorMsg}</div>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        style={{
          width: "100%",
          padding: "13px",
          background: status === "loading" ? "#1D5A66" : "#2E9BAA",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontSize: 15,
          fontWeight: 600,
          cursor: status === "loading" ? "not-allowed" : "pointer",
          transition: "background 0.15s",
        }}
      >
        {status === "loading" ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}
