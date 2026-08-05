"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    setSent(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--ground)" }}>
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 mb-8 no-underline justify-center">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-base" style={{ background: "var(--teal-700)" }}>🌏</div>
          <span className="font-serif text-lg" style={{ color: "var(--text-primary)" }}>AsianTherapist</span>
        </Link>

        <div className="rounded-2xl p-8" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
          {sent ? (
            <div className="text-center">
              <div className="text-4xl mb-4">📬</div>
              <h2 className="font-serif text-xl mb-2" style={{ color: "var(--text-primary)" }}>Check your email</h2>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                We sent a password reset link to <strong style={{ color: "var(--text-primary)" }}>{email}</strong>. Check your inbox and click the link to set a new password.
              </p>
              <Link href="/login" className="block mt-6 text-sm no-underline" style={{ color: "var(--teal-500)" }}>
                ← Back to login
              </Link>
            </div>
          ) : (
            <>
              <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Reset your password</h2>
              <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
                Enter your email and we&apos;ll send you a reset link.
              </p>

              {error && (
                <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", color: "#F43F5E" }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Email address</label>
                  <input
                    type="email" required placeholder="you@email.com"
                    value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2"
                    style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}
                  />
                </div>
                <button
                  type="submit" disabled={loading}
                  className="w-full py-3 rounded-lg text-white font-medium text-sm"
                  style={{ background: loading ? "#7aafbb" : "var(--teal-700)", cursor: loading ? "not-allowed" : "pointer" }}
                >
                  {loading ? "Sending…" : "Send reset link"}
                </button>
              </form>

              <p className="text-center text-xs mt-6" style={{ color: "var(--text-muted)" }}>
                <Link href="/login" className="no-underline" style={{ color: "var(--teal-500)" }}>← Back to login</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
