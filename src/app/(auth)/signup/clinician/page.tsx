"use client";
import { useState } from "react";
import Link from "next/link";

const ethnicities = ["Nepali","Indian","Sri Lankan","Pakistani","Bangladeshi","Chinese","Japanese","Korean","Filipino","Vietnamese","Thai","Indonesian","Malaysian","Singaporean","Other Asian"];
const specialties = ["Anxiety & stress","Depression","Trauma & PTSD","Family & couples","ADHD","Immigration stress","Cultural identity","Grief & loss","Academic pressure","Eating disorders","Addiction","Women's issues","Men's issues","LGBTQ+"];
const therapyTypes = ["CBT","DBT","ACT","Mindfulness-based","Psychodynamic","Narrative therapy","EMDR","Person-centred","Systemic","Solution-focused"];
const clinicianTypes = [
  { value: "psychologist", label: "Psychologist", sub: "PhD / PsyD / MSc", icon: "🧠" },
  { value: "psychiatrist", label: "Psychiatrist", sub: "MD / MBBS + specialty", icon: "💊" },
  { value: "counsellor", label: "Counsellor", sub: "MA / MPhil / certified", icon: "💬" },
  { value: "other", label: "Other", sub: "Social worker, coach, etc.", icon: "🌿" },
];
const currencies = ["NPR","USD","GBP","AUD","CAD","INR","BDT","PKR","LKR","SGD","MYR","EUR"];
const steps = ["Account","Profile","Credentials","Plan"];

export default function ClinicianSignupPage() {
  const [step, setStep] = useState(1);
  const [clinType, setClinType] = useState("psychologist");
  const [selEth, setSelEth] = useState<string[]>([]);
  const [selSpecs, setSelSpecs] = useState<string[]>([]);
  const [selTherapy, setSelTherapy] = useState<string[]>([]);
  const [selFormats, setSelFormats] = useState<string[]>(["online"]);
  const [currency, setCurrency] = useState("NPR");
  const [plan, setPlan] = useState("professional");

  const toggle = (arr: string[], set: (v: string[]) => void, val: string) =>
    arr.includes(val) ? set(arr.filter((x) => x !== val)) : set([...arr, val]);

  const planOptions = [
    { value: "free", label: "Free", price: "NPR 0", priceNote: "forever", features: ["Basic profile","Listed in search","1 specialty tag"] },
    { value: "professional", label: "Professional", price: "NPR 999", priceNote: "/month", features: ["Full profile","Verified badge","All filters & languages","Priority ranking in search"] },
    { value: "featured", label: "Featured", price: "NPR 2,499", priceNote: "/month", features: ["Everything in Professional","Top of search results","Homepage spotlight","Analytics dashboard"] },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{ background: "var(--ground)" }}>
      <Link href="/" className="flex items-center gap-2 mb-8 no-underline">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-base" style={{ background: "var(--saffron)" }}>🌏</div>
        <span className="font-serif text-lg" style={{ color: "var(--text-primary)" }}>AsianTherapist</span>
      </Link>

      {/* Step progress */}
      <div className="flex items-center w-full max-w-xl mb-8">
        {steps.map((label, i) => (
          <div key={label} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium"
                style={step > i + 1 ? { background: "var(--teal-500)", color: "white" } : step === i + 1 ? { background: "var(--teal-700)", color: "white" } : { background: "var(--border)", color: "var(--text-muted)" }}>
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</span>
            </div>
            {i < steps.length - 1 && <div className="h-0.5 flex-1 mb-4" style={{ background: step > i + 1 ? "var(--teal-500)" : "var(--border)" }} />}
          </div>
        ))}
      </div>

      <div className="w-full max-w-xl rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>

        {/* STEP 1 — Account */}
        {step === 1 && (
          <>
            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Create your clinician account</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Start with a free listing — upgrade anytime.</p>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>First name</label>
                  <input type="text" placeholder="Riya" className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Last name</label>
                  <input type="text" placeholder="Pradhan" className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Work email</label>
                <input type="email" placeholder="you@clinic.com" className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Password</label>
                <input type="password" placeholder="Min 8 characters" className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
              <button onClick={() => setStep(2)} className="w-full py-3 rounded-lg text-white font-medium text-sm mt-1" style={{ background: "var(--teal-700)" }}>
                Continue →
              </button>
            </div>
            <p className="text-center text-xs mt-4" style={{ color: "var(--text-muted)" }}>
              Already registered? <Link href="/login" className="no-underline font-medium" style={{ color: "var(--teal-500)" }}>Log in</Link>
            </p>
          </>
        )}

        {/* STEP 2 — Profile */}
        {step === 2 && (
          <>
            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Tell us about your practice</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>This appears on your public profile. Edit anytime.</p>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Clinician type</div>
              <div className="grid grid-cols-2 gap-3">
                {clinicianTypes.map((ct) => (
                  <button key={ct.value} onClick={() => setClinType(ct.value)}
                    className="border rounded-xl p-4 text-left transition-colors"
                    style={clinType === ct.value ? { borderColor: "var(--teal-700)", background: "var(--teal-50)" } : { borderColor: "var(--border)", background: "transparent" }}>
                    <div className="text-2xl mb-1">{ct.icon}</div>
                    <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{ct.label}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>{ct.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Your ethnicity (helps patients find a cultural match)</div>
              <div className="flex flex-wrap gap-2">
                {ethnicities.map((e) => (
                  <button key={e} onClick={() => toggle(selEth, setSelEth, e)}
                    className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                    style={selEth.includes(e) ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" } : { background: "var(--teal-50)", borderColor: "var(--border)", color: "var(--teal-700)" }}>
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Specialties</div>
              <div className="flex flex-wrap gap-2">
                {specialties.map((s) => (
                  <button key={s} onClick={() => toggle(selSpecs, setSelSpecs, s)}
                    className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                    style={selSpecs.includes(s) ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" } : { background: "var(--teal-50)", borderColor: "var(--border)", color: "var(--teal-700)" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Session formats</div>
              <div className="flex gap-3">
                {[["online","Online video"],["in_person","In-person"],["phone","Phone"]].map(([val, label]) => (
                  <button key={val} onClick={() => toggle(selFormats, setSelFormats, val)}
                    className="flex-1 py-2 rounded-lg border text-sm transition-colors"
                    style={selFormats.includes(val) ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" } : { borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>Session fee</div>
              <div className="flex gap-2">
                <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="border rounded-lg px-3 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)", width: 100 }}>
                  {currencies.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input type="number" placeholder="e.g. 1800" className="flex-1 border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>← Back</button>
              <button onClick={() => setStep(3)} className="flex-1 py-2.5 rounded-lg text-white font-medium text-sm" style={{ background: "var(--teal-700)" }}>Continue →</button>
            </div>
          </>
        )}

        {/* STEP 3 — Credentials */}
        {step === 3 && (
          <>
            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Upload your credentials</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>We verify every clinician before their profile goes live. Usually within 2 business days.</p>
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>License / registration number</label>
                <input type="text" placeholder="e.g. MNR-12834" className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Issuing body / council</label>
                <input type="text" placeholder="e.g. Nepal Medical Council" className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Upload credential document</label>
                <div className="border-2 border-dashed rounded-xl p-8 text-center" style={{ borderColor: "var(--border)" }}>
                  <div className="text-3xl mb-2">📄</div>
                  <div className="text-sm mb-1" style={{ color: "var(--text-secondary)" }}>Drop your license or certificate here</div>
                  <div className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>PDF, JPG, or PNG · Max 5MB</div>
                  <button className="text-xs px-4 py-1.5 rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>Browse files</button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Years of experience</label>
                <input type="number" placeholder="e.g. 9" className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setStep(2)} className="flex-1 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>← Back</button>
              <button onClick={() => setStep(4)} className="flex-1 py-2.5 rounded-lg text-white font-medium text-sm" style={{ background: "var(--teal-700)" }}>Continue →</button>
            </div>
          </>
        )}

        {/* STEP 4 — Plan */}
        {step === 4 && (
          <>
            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Choose your plan</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Start free, upgrade when you&apos;re ready. Cancel anytime.</p>
            <div className="flex flex-col gap-3 mb-6">
              {planOptions.map((p) => (
                <button key={p.value} onClick={() => setPlan(p.value)}
                  className="border rounded-xl p-4 text-left transition-colors w-full"
                  style={plan === p.value ? { borderColor: "var(--teal-700)", background: "var(--teal-50)" } : { borderColor: "var(--border)", background: "transparent" }}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{p.label}</span>
                      {p.value === "professional" && <span className="ml-2 text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--saffron)", color: "white" }}>Popular</span>}
                    </div>
                    <div className="text-right">
                      <span className="font-serif text-base" style={{ color: "var(--teal-700)" }}>{p.price}</span>
                      <span className="text-xs ml-1" style={{ color: "var(--text-muted)" }}>{p.priceNote}</span>
                    </div>
                  </div>
                  <ul className="flex flex-col gap-1">
                    {p.features.map((f) => (
                      <li key={f} className="text-xs flex items-center gap-2" style={{ color: "var(--text-secondary)" }}>
                        <span style={{ color: "var(--teal-500)" }}>✓</span> {f}
                      </li>
                    ))}
                  </ul>
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="flex-1 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>← Back</button>
              <Link href="/dashboard/clinician" className="flex-1 py-2.5 rounded-lg text-white font-medium text-sm text-center no-underline" style={{ background: "var(--saffron)" }}>
                Complete registration →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
