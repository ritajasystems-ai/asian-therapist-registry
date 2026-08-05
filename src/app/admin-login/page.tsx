"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/admin";


  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setError("Invalid credentials");
      setLoading(false);
      return;
    }
    router.refresh();
    router.push(next);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0F1623", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#1E2A3A", border: "1px solid #2E4055", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, margin: "0 auto 12px" }}>🛡️</div>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#2E8B9A" }}>AsianTherapist</div>
          <div style={{ fontSize: 11, color: "#526070", marginTop: 2, letterSpacing: "0.06em" }}>ADMIN PORTAL</div>
        </div>

        {/* Card */}
        <div style={{ background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 12, padding: "32px 28px" }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: "#E8EDF3", margin: "0 0 4px" }}>Administrator Sign In</h2>
          <p style={{ fontSize: 12, color: "#526070", margin: "0 0 24px" }}>Restricted access — authorised personnel only</p>

          {error && (
            <div style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 12, color: "#F43F5E" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#526070", marginBottom: 6 }}>
                Email address
              </label>
              <input
                type="email" required placeholder="admin@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                style={{ width: "100%", background: "#0F1623", border: "1px solid #2E4055", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#E8EDF3", outline: "none", boxSizing: "border-box" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#526070", marginBottom: 6 }}>
                Password
              </label>
              <input
                type="password" required placeholder="••••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)}
                style={{ width: "100%", background: "#0F1623", border: "1px solid #2E4055", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#E8EDF3", outline: "none", boxSizing: "border-box" }}
              />
            </div>
            <button
              type="submit" disabled={loading}
              style={{ width: "100%", padding: "11px", borderRadius: 8, background: loading ? "#1a3a42" : "#2E8B9A", border: "none", color: loading ? "#526070" : "#fff", fontWeight: 600, fontSize: 13, cursor: loading ? "not-allowed" : "pointer", marginTop: 4, letterSpacing: "0.03em" }}
            >
              {loading ? "Signing in…" : "Sign in to Admin"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", fontSize: 11, color: "#2E4055", marginTop: 20 }}>
          Not an admin?{" "}
          <a href="/" style={{ color: "#2E8B9A", textDecoration: "none" }}>Return to site</a>
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLoginForm />
    </Suspense>
  );
}
