"use client";
import { useState, useCallback } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import TurnstileWidget from "@/components/TurnstileWidget";
import PasswordInput from "@/components/PasswordInput";

const issues = ["Anxiety","Family stress","Depression","Trauma","Identity","Relationship","Work stress","Immigration","Grief","ADHD","Sleep","Eating"];

export default function PatientSignupPage() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selIssues, setSelIssues] = useState<string[]>([]);
  const [ethPref, setEthPref] = useState("any-asian");
  const [format, setFormat] = useState("online");
  const [turnstileToken, setTurnstileToken] = useState("");
  const onTurnstileToken = useCallback((t: string) => setTurnstileToken(t), []);

  const toggleIssue = (i: string) =>
    selIssues.includes(i) ? setSelIssues(selIssues.filter((x) => x !== i)) : setSelIssues([...selIssues, i]);

  async function handleSignup() {
    setError("");
    if (!name.trim()) { setError("Please enter your name."); return; }
    if (!email.trim()) { setError("Please enter your email."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    const res = await fetch("/api/signup/patient", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), email: email.trim(), password, turnstileToken }),
    });
    const json = await res.json();
    if (!res.ok) { setLoading(false); setError(json.error ?? "Signup failed."); return; }
    // Sign in immediately — user is already confirmed
    const sb = createClient();
    const { error: signInErr } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (signInErr) { setError(signInErr.message); return; }
    setStep(2);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{ background: "var(--ground)" }}>
      <Link href="/" className="flex items-center gap-2 mb-8 no-underline">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-base" style={{ background: "var(--saffron)" }}>🌏</div>
        <span className="font-serif text-lg" style={{ color: "var(--text-primary)" }}>AsianTherapist</span>
      </Link>

      {/* Step progress */}
      <div className="flex items-center gap-0 mb-8 w-full max-w-md">
        {[1, 2, 3].map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium"
                style={step > s ? { background: "var(--teal-500)", color: "white" } : step === s ? { background: "var(--teal-700)", color: "white" } : { background: "var(--border)", color: "var(--text-muted)" }}>
                {step > s ? "✓" : s}
              </div>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{["Account","Preferences","Match"][i]}</span>
            </div>
            {i < 2 && <div className="h-0.5 flex-1 mb-4" style={{ background: step > s ? "var(--teal-500)" : "var(--border)" }} />}
          </div>
        ))}
      </div>

      <div className="w-full max-w-md rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {step === 1 && (
          <>
            {/* Clinician redirect banner */}
            <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-6" style={{ background: "rgba(232,160,74,0.12)", border: "1px solid rgba(232,160,74,0.35)" }}>
              <div>
                <div className="text-xs font-semibold" style={{ color: "#E8A04A" }}>Are you a therapist or psychiatrist?</div>
                <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>This page is for patients only.</div>
              </div>
              <Link href="/signup/clinician" className="text-xs font-semibold px-3 py-1.5 rounded-lg no-underline shrink-0 ml-3" style={{ background: "#E8A04A", color: "#fff" }}>
                Register practice →
              </Link>
            </div>

            <div className="flex items-center gap-3 mb-5 p-3 rounded-xl" style={{ background: "rgba(27,79,92,0.08)", border: "1px solid rgba(27,79,92,0.15)" }}>
              <div className="text-2xl">🧑‍💼</div>
              <div>
                <div className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Patient account</div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>Search therapists, save profiles, send inquiries — free forever.</div>
              </div>
            </div>

            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Create your patient account</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Free forever. No credit card needed.</p>
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Full name</label>
                <input type="text" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Email address</label>
                <input type="email" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Password</label>
                <PasswordInput placeholder="Min 8 characters" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              <TurnstileWidget onToken={onTurnstileToken} onExpire={() => setTurnstileToken("")} />
              {error && <p className="text-xs" style={{ color: "#E53E3E" }}>{error}</p>}
              <button onClick={handleSignup} disabled={loading} className="w-full py-3 rounded-lg text-white font-medium text-sm mt-1" style={{ background: "var(--teal-700)", opacity: loading ? 0.7 : 1 }}>
                {loading ? "Creating account…" : "Create account →"}
              </button>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>or</span>
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
              </div>
              <button className="w-full border rounded-lg py-2.5 text-sm flex items-center justify-center gap-2" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}>
                <svg width="15" height="15" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </button>
            </div>
            <p className="text-center text-xs mt-4" style={{ color: "var(--text-muted)" }}>
              Already have an account? <Link href="/login" className="no-underline font-medium" style={{ color: "var(--teal-500)" }}>Log in</Link>
            </p>
            <p className="text-center text-xs mt-2" style={{ color: "var(--text-muted)" }}>
              Are you a clinician? <Link href="/signup/clinician" className="no-underline font-medium" style={{ color: "var(--teal-500)" }}>Register your practice</Link>
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>What brings you here?</h2>
            <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>Select all that apply — this helps us find the right match.</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {issues.map((issue) => (
                <button key={issue} onClick={() => toggleIssue(issue)}
                  className="text-sm px-3 py-1.5 rounded-full border transition-colors"
                  style={selIssues.includes(issue)
                    ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
                    : { background: "var(--teal-50)", borderColor: "var(--border)", color: "var(--teal-700)" }}>
                  {issue}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>← Back</button>
              <button onClick={() => setStep(3)} className="flex-1 py-2.5 rounded-lg text-white font-medium text-sm" style={{ background: "var(--teal-700)" }}>Continue →</button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Your preferences</h2>
            <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>Help us find your ideal therapist. Change anytime.</p>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Preferred clinician background</div>
              {[["same", "Same ethnicity as me", "Strongest cultural alignment"], ["any-asian", "Any Asian background", "Shared broader cultural understanding"], ["no-pref", "No preference", "Show me all verified clinicians"]].map(([val, label, sub]) => (
                <button key={val} onClick={() => setEthPref(val)} className="w-full flex items-center gap-3 p-3 rounded-xl border mb-2 text-left transition-colors"
                  style={ethPref === val ? { borderColor: "var(--teal-500)", background: "var(--teal-50)" } : { borderColor: "var(--border)", background: "transparent" }}>
                  <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                    style={ethPref === val ? { borderColor: "var(--teal-700)" } : { borderColor: "var(--border)" }}>
                    {ethPref === val && <div className="w-2 h-2 rounded-full" style={{ background: "var(--teal-700)" }} />}
                  </div>
                  <div>
                    <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{label}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>{sub}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Session format</div>
              {[["online", "Online (video call)"], ["in_person", "In-person"], ["either", "Either — show both"]].map(([val, label]) => (
                <button key={val} onClick={() => setFormat(val)} className="w-full flex items-center gap-3 p-3 rounded-xl border mb-2 text-left"
                  style={format === val ? { borderColor: "var(--teal-500)", background: "var(--teal-50)" } : { borderColor: "var(--border)", background: "transparent" }}>
                  <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                    style={format === val ? { borderColor: "var(--teal-700)" } : { borderColor: "var(--border)" }}>
                    {format === val && <div className="w-2 h-2 rounded-full" style={{ background: "var(--teal-700)" }} />}
                  </div>
                  <span className="text-sm" style={{ color: "var(--text-primary)" }}>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>← Back</button>
              <Link href="/search" className="flex-1 py-2.5 rounded-lg text-white font-medium text-sm text-center no-underline" style={{ background: "var(--saffron)" }}>Show my matches →</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
