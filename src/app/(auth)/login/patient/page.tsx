"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PasswordInput from "@/components/PasswordInput";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";

/** Patient log in (password). Patient accounts only. Clinicians use /login. */
function PatientLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard/patient";

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase.from("profiles").select("account_type").eq("id", data.user.id).single();
    if (profile?.account_type === "clinician") {
      await supabase.auth.signOut();
      setError("This email is a clinician account. Use the clinician log in instead.");
      setLoading(false);
      return;
    }

    router.push(next);
  }

  return (
    <div className="min-h-screen flex flex-col md:grid md:grid-cols-2">
      <AuthBrandPanel />

      <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 md:px-16 md:py-12" style={{ background: "var(--surface)" }}>
        <h3 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Patient log in</h3>
        <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Log in to manage your saved therapists and enquiries.</p>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", color: "#F43F5E" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Email address</label>
            <input type="email" required placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2"
              style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Password</label>
              <Link href="/forgot-password" className="text-xs no-underline whitespace-nowrap" style={{ color: "var(--link)" }}>Forgot password?</Link>
            </div>
            <PasswordInput required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-lg text-white font-medium text-sm mt-1"
            style={{ background: loading ? "#7aafbb" : "var(--teal-700)", cursor: loading ? "not-allowed" : "pointer" }}>
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <div className="mt-8 flex flex-col gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
          <div>
            No account yet?{" "}
            <Link href="/signup/patient" className="no-underline font-medium" style={{ color: "var(--link)" }}>Create a free patient account</Link>
          </div>
          <div>
            Therapist or psychiatrist?{" "}
            <Link href="/login" className="no-underline font-medium" style={{ color: "var(--link)" }}>Clinician log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PatientLoginPage() {
  return (
    <Suspense>
      <PatientLoginForm />
    </Suspense>
  );
}
