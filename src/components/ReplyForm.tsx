"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  inquiryId: string;
}

export default function ReplyForm({ inquiryId }: Props) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) { setError("Reply cannot be empty."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/inquiries/${inquiryId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong."); return; }
      setSuccess(true);
      setBody("");
      setTimeout(() => {
        setSuccess(false);
        router.refresh();
      }, 1200);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    border: "1px solid var(--border)",
    borderRadius: 8,
    padding: "10px 12px",
    fontSize: 14,
    background: "var(--ground)",
    color: "var(--text-primary)",
    outline: "none",
    resize: "vertical",
    minHeight: 80,
    boxSizing: "border-box",
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <textarea
        style={inputStyle}
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write your reply…"
        disabled={loading}
      />
      {error && (
        <div style={{ fontSize: 13, color: "#FC8181", background: "rgba(252,129,129,0.1)", border: "1px solid rgba(252,129,129,0.3)", borderRadius: 8, padding: "8px 12px" }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ fontSize: 13, color: "#68D391", background: "rgba(104,211,145,0.1)", border: "1px solid rgba(104,211,145,0.3)", borderRadius: 8, padding: "8px 12px" }}>
          Reply sent!
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        style={{
          alignSelf: "flex-end",
          padding: "10px 24px",
          borderRadius: 8,
          background: "var(--teal-700)",
          color: "white",
          fontWeight: 600,
          fontSize: 14,
          border: "none",
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? "Sending…" : "Send reply"}
      </button>
    </form>
  );
}
