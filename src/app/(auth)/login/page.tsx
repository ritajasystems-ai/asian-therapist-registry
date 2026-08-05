"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const [tab, setTab] = useState<"patient" | "clinician">("patient");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    router.push(next);
  }

  async function handleGoogle() {
    setError("");
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${next}` },
    });
    if (err) setError(err.message);
  }

  return (
    <div className="min-h-screen grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      {/* Left — brand panel */}
      <div className="flex flex-col justify-center px-16 py-12" style={{ background: `linear-gradient(160deg, var(--teal-700), var(--teal-900))` }}>
        <Link href="/" className="flex items-center gap-2 mb-12 no-underline">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg" style={{ background: "var(--saffron)" }}>🌏</div>
          <span className="font-serif text-xl text-white">AsianTherapist</span>
        </Link>
        <h2 className="font-serif text-3xl font-normal text-white mb-4 leading-snug" style={{ textWrap: "balance" }}>
          Mental health care that understands your culture
        </h2>
        <p className="text-sm leading-relaxed mb-8" style={{ color: "rgba(255,255,255,0.7)" }}>
          Connect with verified Asian psychologists and psychiatrists who speak your language — literally and culturally.
        </p>
        <div className="flex flex-col gap-3">
          {["Culturally informed care in 32+ languages", "Verified credentials, genuine patient reviews", "Online and in-person across 48 countries", "AI-discoverable — find us via ChatGPT & Google"].map((item) => (
            <div key={item} className="flex items-center gap-3 text-sm" style={{ color: "rgba(255,255,255,0.85)" }}>
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "var(--saffron)" }} />
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* Right — form */}
      <div className="flex flex-col justify-center px-16 py-12" style={{ background: "var(--surface)" }}>
        <div className="flex rounded-xl border overflow-hidden mb-8" style={{ borderColor: "var(--border)" }}>
          {(["patient", "clinician"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className="flex-1 py-2.5 text-sm font-medium transition-colors capitalize"
              style={tab === t ? { background: "var(--teal-700)", color: "white" } : { background: "transparent", color: "var(--text-muted)" }}>
              I&apos;m a {t}
            </button>
          ))}
        </div>

        <h3 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Welcome back</h3>
        <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
          {tab === "patient" ? "Log in to manage your appointments and saved therapists." : "Log in to manage your profile and appointments."}
        </p>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", color: "#F43F5E" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Email address</label>
            <input
              type="email" required placeholder="you@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2"
              style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}
            />
          </div>
          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Password</label>
              <Link href="/forgot-password" className="text-xs no-underline" style={{ color: "var(--teal-500)" }}>Forgot password?</Link>
            </div>
            <input
              type="password" required placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
              style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}
            />
          </div>
          <button
            type="submit" disabled={loading}
            className="w-full py-3 rounded-lg text-white font-medium text-sm mt-1"
            style={{ background: loading ? "#7aafbb" : "var(--teal-700)", cursor: loading ? "not-allowed" : "pointer" }}
          >
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>or</span>
          <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
        </div>

        <button
          onClick={handleGoogle}
          className="w-full border rounded-lg py-2.5 text-sm flex items-center justify-center gap-2"
          style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)", cursor: "pointer" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Continue with Google
        </button>

        <p className="text-center text-xs mt-6" style={{ color: "var(--text-muted)" }}>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="no-underline font-medium" style={{ color: "var(--teal-500)" }}>Sign up free</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
