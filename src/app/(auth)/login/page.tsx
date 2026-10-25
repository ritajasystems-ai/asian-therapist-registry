"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PasswordInput from "@/components/PasswordInput";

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
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("account_type")
      .eq("id", data.user.id)
      .single();

    if (profile?.account_type && profile.account_type !== tab) {
      await supabase.auth.signOut();
      setError(
        profile.account_type === "clinician"
          ? "This email is registered as a clinician account. Please use the \"I'm a clinician\" tab to log in."
          : "This email is registered as a patient account. Please use the \"I'm a patient\" tab to log in."
      );
      setLoading(false);
      return;
    }

    router.push(next === "/" ? (profile?.account_type === "clinician" ? "/dashboard/clinician" : "/dashboard/patient") : next);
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
      <div className="flex flex-col justify-center px-16 py-12" style={{ background: `linear-gradient(160deg, var(--teal-700), var(--brand-deep))` }}>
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
          {["Culturally informed care in 32+ languages", "Verified credentials, genuine patient reviews", "Online and in-person across 49 countries", "AI-discoverable — find us via ChatGPT, Gemini & Perplexity"].map((item) => (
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
            <PasswordInput
              required placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)}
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

        <p className="text-center text-xs mt-6" style={{ color: "var(--text-muted)" }}>
          Don&apos;t have an account?{" "}
          <Link href={tab === "clinician" ? "/signup/clinician" : "/signup"} className="no-underline font-medium" style={{ color: "var(--teal-500)" }}>
            {tab === "clinician" ? "Register your practice" : "Sign up free"}
          </Link>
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
