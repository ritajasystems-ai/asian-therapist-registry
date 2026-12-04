"use client";

import { useCallback, useState } from "react";
import TurnstileWidget from "@/components/TurnstileWidget";

interface Props {
  clinicianId: string;
  clinicianName: string;
}

export default function InquiryForm({ clinicianId, clinicianName }: Props) {
  const [form, setForm] = useState({
    patient_name: "",
    patient_email: "",
    patient_phone: "",
    topic: "",
    message: "",
    session_format: "Online video",
    consent: false,
  });
  const [turnstileToken, setTurnstileToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));
  const onTurnstileToken = useCallback((token: string) => setTurnstileToken(token), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.consent) { setError("Please confirm your consent to proceed."); return; }
    if (form.patient_name.trim().length < 2) { setError("Please enter your full name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.patient_email.trim())) { setError("Please enter a valid email address."); return; }
    if (form.patient_phone.replace(/\D/g, "").length < 7) { setError("Please enter a valid phone number (with country code)."); return; }
    if (form.message.trim().length < 20) { setError("Please write a short message (at least 20 characters) so the therapist can understand what you're looking for."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinician_id: clinicianId,
          patient_name: form.patient_name,
          patient_email: form.patient_email,
          patient_phone: form.patient_phone,
          topic: form.topic,
          message: form.message,
          session_format: form.session_format,
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong."); return; }
      setSuccess(true);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  const surface: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 };
  const label: React.CSSProperties = { display: "block", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: 6 };
  const input: React.CSSProperties = { width: "100%", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 12px", fontSize: 14, background: "var(--ground)", color: "var(--text-primary)", outline: "none", boxSizing: "border-box" };
  const btn: React.CSSProperties = { width: "100%", padding: "12px 0", borderRadius: 8, background: "var(--teal-700)", color: "white", fontWeight: 600, fontSize: 14, border: "none", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 };

  if (success) {
    return (
      <div style={{ ...surface, textAlign: "center" }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>📬</div>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 20, color: "var(--text-primary)", marginBottom: 8 }}>Inquiry sent!</div>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
          Your message has been sent to <strong style={{ color: "var(--text-primary)" }}>{clinicianName}</strong>.
          They typically respond within 1–2 business days. Check your email for a confirmation.
        </p>
      </div>
    );
  }

  return (
    <div style={surface}>
      <h3 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 20px 0" }}>
        Send a message
      </h3>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={label}>Your name *</label>
          <input style={input} type="text" required value={form.patient_name} onChange={(e) => set("patient_name", e.target.value)} placeholder="Full name" />
        </div>
        <div>
          <label style={label}>Your email *</label>
          <input style={input} type="email" required value={form.patient_email} onChange={(e) => set("patient_email", e.target.value)} placeholder="you@example.com" />
        </div>
        <div>
          <label style={label}>Your phone (with country code) *</label>
          <input style={input} type="tel" required value={form.patient_phone} onChange={(e) => set("patient_phone", e.target.value)} placeholder="+977 98XXXXXXXX" />
        </div>
        <div>
          <label style={label}>Topic</label>
          <select style={input} value={form.topic} onChange={(e) => set("topic", e.target.value)}>
            <option value="">Select a topic…</option>
            <option>Anxiety</option>
            <option>Depression</option>
            <option>Trauma/PTSD</option>
            <option>Relationships</option>
            <option>Cultural Identity</option>
            <option>Family Issues</option>
            <option>Grief &amp; Loss</option>
            <option>Life Transitions</option>
            <option>Other</option>
          </select>
        </div>
        <div>
          <label style={label}>Session format</label>
          <select style={input} value={form.session_format} onChange={(e) => set("session_format", e.target.value)}>
            <option>Online video</option>
            <option>In-person</option>
            <option>Phone</option>
          </select>
        </div>
        <div>
          <label style={label}>Message *</label>
          <textarea
            style={{ ...input, resize: "vertical", minHeight: 96 }}
            rows={4}
            required
            value={form.message}
            onChange={(e) => set("message", e.target.value)}
            placeholder="Tell the therapist a bit about what you're looking for…"
          />
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <input
            id="inq-consent"
            type="checkbox"
            checked={form.consent}
            onChange={(e) => set("consent", e.target.checked)}
            style={{ marginTop: 2, accentColor: "var(--teal-700)", flexShrink: 0 }}
          />
          <label htmlFor="inq-consent" style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5, cursor: "pointer" }}>
            I understand this is an inquiry, not a confirmed appointment, and that my contact details will be shared with the therapist.
            I will confirm with the clinician that telehealth or in-person care is appropriate and lawful for my location before booking.
          </label>
        </div>
        <TurnstileWidget onToken={onTurnstileToken} onExpire={() => setTurnstileToken("")} />
        {error && (
          <div style={{ fontSize: 13, color: "#FC8181", background: "rgba(252,129,129,0.1)", border: "1px solid rgba(252,129,129,0.3)", borderRadius: 8, padding: "10px 12px" }}>
            {error}
          </div>
        )}
        <button type="submit" style={btn} disabled={loading}>
          {loading ? "Sending…" : "Send inquiry"}
        </button>
      </form>
    </div>
  );
}
