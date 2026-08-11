"use client";
import { useState } from "react";
import Link from "next/link";

export default function VerifyCredentialsPage() {
  const [licenseNumber, setLicenseNumber] = useState("");
  const [council, setCouncil] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!licenseNumber.trim() || !council.trim()) {
      setError("Both fields are required.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/verify-credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ license_number: licenseNumber.trim(), issuing_council: council.trim() }),
      });
      if (res.ok) {
        setSubmitted(true);
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setSubmitting(false);
  }

  if (submitted) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
        <div style={{ maxWidth: 480, textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 24, color: "var(--text-primary)", margin: "0 0 12px" }}>
            Submitted for review
          </h1>
          <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.65, margin: "0 0 24px" }}>
            Our team will verify your license within 1–2 business days. You&apos;ll receive an email once approved and your profile goes live.
          </p>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 24px", lineHeight: 1.6 }}>
            Check your <strong style={{ color: "var(--text-secondary)" }}>spam or junk folder</strong> if the email doesn&apos;t arrive within a few minutes.
          </p>
          <Link href="/dashboard/clinician" style={{ display: "inline-block", padding: "10px 24px", background: "var(--teal-700)", color: "#fff", borderRadius: 8, fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
      <div style={{ maxWidth: 480, width: "100%" }}>
        <Link href="/dashboard/clinician" style={{ fontSize: 13, color: "var(--teal-500)", textDecoration: "none", display: "inline-block", marginBottom: 24 }}>
          ← Back to dashboard
        </Link>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 26, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 8px" }}>
          Verify your license
        </h1>
        <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6, margin: "0 0 28px" }}>
          Just your license / registration number and the issuing council. No document uploads needed — our team checks within 1–2 business days.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>
              License / Registration number *
            </label>
            <input
              type="text"
              value={licenseNumber}
              onChange={e => setLicenseNumber(e.target.value)}
              placeholder="e.g. NPS 2010-0042"
              style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14, color: "var(--text-primary)", background: "var(--surface)", boxSizing: "border-box", outline: "none" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: 6 }}>
              Issuing council / body *
            </label>
            <input
              type="text"
              value={council}
              onChange={e => setCouncil(e.target.value)}
              placeholder="e.g. Nepal Psychological Society"
              style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14, color: "var(--text-primary)", background: "var(--surface)", boxSizing: "border-box", outline: "none" }}
            />
          </div>

          {error && (
            <p style={{ fontSize: 13, color: "#E53E3E", margin: 0 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{ padding: "12px 24px", background: "var(--teal-700)", color: "#fff", border: "none", borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.7 : 1 }}
          >
            {submitting ? "Submitting…" : "Submit for review →"}
          </button>
        </form>

        <div style={{ marginTop: 28, padding: "16px 20px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6 }}>
          <strong style={{ color: "var(--text-secondary)" }}>Why we verify:</strong> Every clinician on AsianTherapist is manually checked. This protects patients and gives your listing a verified badge that builds trust.
        </div>
      </div>
    </div>
  );
}
