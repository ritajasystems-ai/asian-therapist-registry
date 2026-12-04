"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PasswordInput from "@/components/PasswordInput";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import { SITE_URL } from "@/lib/site-metadata";

/**
 * Clinician log in. Clinicians get an emailed one-time sign-in link (no password to remember).
 * Existing clinicians can switch to their password with "Use a password instead".
 * Patients log in at /login/patient.
 */
function ClinicianLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard/clinician";
  const linkFailed = searchParams.get("error") === "auth_callback_failed";

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const address = email.trim();
    // Keep redirect URL path-only so it matches the Supabase allow list exactly.
    // Query params (as/next) are stored in sessionStorage for /login/complete.
    try {
      sessionStorage.setItem("at_login_complete", JSON.stringify({ as: "clinician", next }));
    } catch {
      /* private mode / blocked storage — complete page still defaults correctly */
    }
    const { error: err } = await supabase.auth.signInWithOtp({
      email: address,
      options: {
        emailRedirectTo: `${SITE_URL}/login/complete`,
        shouldCreateUser: false,
      },
    });
    setLoading(false);
    if (err) {
      setError("We could not send a sign-in link to that address. Check the email and try again.");
      return;
    }
    setSentTo(address);
  }

  async function signInWithPassword(e: React.FormEvent) {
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
    if (profile?.account_type !== "clinician") {
      await supabase.auth.signOut();
      setError("This email is not a clinician account. Use the patient log in instead.");
      setLoading(false);
      return;
    }
    router.push(next);
  }

  const inputStyle = { borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" };
  const buttonStyle = { background: loading ? "#7aafbb" : "var(--teal-700)", cursor: loading ? "not-allowed" : "pointer" };

  return (
    <div className="min-h-screen flex flex-col md:grid md:grid-cols-2">
      <AuthBrandPanel />

      <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 md:px-16 md:py-12" style={{ background: "var(--surface)" }}>
        <h3 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Clinician log in</h3>
        <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
          {usePassword ? "Log in with your email and password." : "We'll email you a sign-in link. No password needed."}
        </p>

        {(error || linkFailed) && (
          <div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", color: "#F43F5E" }}>
            {error || "That sign-in link did not work or has expired. Request a new one below."}
          </div>
        )}

        {sentTo ? (
          <div className="flex flex-col gap-4">
            <div className="px-4 py-4 rounded-lg text-sm" style={{ background: "var(--teal-50)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
              If an account exists for <strong>{sentTo}</strong>, we have sent a sign-in link. It works once and expires after an hour.
              If it doesn&apos;t arrive, check your spam folder.
            </div>
            <button type="button" onClick={() => { setSentTo(null); setError(""); }} className="text-sm" style={{ color: "var(--link)", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
              ← Use a different email
            </button>
          </div>
        ) : usePassword ? (
          <form onSubmit={signInWithPassword} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Email address</label>
              <input type="email" required placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2" style={inputStyle} />
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Password</label>
                <Link href="/forgot-password" className="text-xs no-underline whitespace-nowrap" style={{ color: "var(--link)" }}>Forgot password?</Link>
              </div>
              <PasswordInput required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 rounded-lg text-white font-medium text-sm mt-1" style={buttonStyle}>
              {loading ? "Logging in…" : "Log in"}
            </button>
            <button type="button" onClick={() => { setUsePassword(false); setError(""); }} className="text-sm font-medium underline underline-offset-2" style={{ color: "var(--link)", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
              Email me a sign-in link instead
            </button>
          </form>
        ) : (
          <form onSubmit={sendLink} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Email address</label>
              <input type="email" required placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2" style={inputStyle} />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 rounded-lg text-white font-medium text-sm mt-1" style={buttonStyle}>
              {loading ? "Sending…" : "Email me a sign-in link"}
            </button>
            <button type="button" onClick={() => { setUsePassword(true); setError(""); }} className="text-sm font-medium underline underline-offset-2" style={{ color: "var(--link)", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
              Use a password instead
            </button>
          </form>
        )}

        <div className="mt-8 flex flex-col gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
          <div>
            New to AsianTherapist?{" "}
            <Link href="/pricing" className="no-underline font-medium" style={{ color: "var(--link)" }}>List your practice</Link>
          </div>
          <div>
            Looking for a therapist? You don&apos;t need an account to{" "}
            <Link href="/search" className="no-underline font-medium" style={{ color: "var(--link)" }}>browse and send an enquiry</Link>.
          </div>
          <div>
            Patient?{" "}
            <Link href="/login/patient" className="no-underline font-medium" style={{ color: "var(--link)" }}>Patient log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <ClinicianLoginForm />
    </Suspense>
  );
}
