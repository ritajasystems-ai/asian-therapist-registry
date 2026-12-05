"use client";
import { useState, useCallback, useEffect } from "react";
import TurnstileWidget from "@/components/TurnstileWidget";
import PasswordInput from "@/components/PasswordInput";
import PhotoUpload from "@/components/PhotoUpload";
import Link from "next/link";
import { CLINICIAN_LANGUAGES } from "@/lib/clinician-languages";

const ethnicities = ["Nepali","Indian","Sri Lankan","Pakistani","Bangladeshi","Chinese","Japanese","Korean","Filipino","Vietnamese","Thai","Indonesian","Malaysian","Singaporean","Other Asian"];
const specialties = [
  "Anxiety & stress", "Depression", "Trauma & PTSD", "Cultural identity",
  "Family conflict", "Immigration stress", "ADHD", "Couples therapy",
  "Grief & loss", "Academic pressure", "OCD", "Eating disorders",
  "Addiction & substance use", "Postpartum & perinatal", "Anger management",
  "Men's mental health", "Child & adolescent", "Career & burnout",
  "Self-harm & suicidality", "Personality disorders", "Neurodiversity & autism",
  "Chronic illness & pain", "Relationship issues", "Schizophrenia & psychosis",
  "Women's issues", "LGBTQ+",
];
const therapyTypes = ["CBT","DBT","ACT","Mindfulness-based","Psychodynamic","Narrative therapy","EMDR","Person-centred","Systemic","Solution-focused"];
const allLanguages = CLINICIAN_LANGUAGES;
const clinicianTypes = [
  { value: "psychologist", label: "Psychologist", icon: "🧠", degrees: ["PhD","PsyD","MSc (Psychology)","MA (Psychology)","MPsych","BPsych (Hons)","Other"] },
  { value: "psychiatrist", label: "Psychiatrist", icon: "💊", degrees: ["MBBS","MD (Psychiatry)","FRANZCP","MRCPsych","DPM","Other"] },
  { value: "counsellor", label: "Counsellor", icon: "💬", degrees: ["MA (Counselling)","MPhil (Counselling)","MSc (Counselling)","PG Diploma","Certified Counsellor","BA (Psychology)","Other"] },
  { value: "other", label: "Other", icon: "🌿", degrees: ["MSW","BSW","Certified Coach","LCSW","Life Coach","Other"] },
];
const currencies = ["NPR","USD","GBP","AUD","CAD","INR","BDT","PKR","LKR","SGD","MYR","EUR","Other"];
const asianCountries = ["Nepal","India","Sri Lanka","Pakistan","Bangladesh","China","Japan","South Korea","Philippines","Vietnam","Thailand","Indonesia","Malaysia","Singapore","Myanmar","Cambodia","Laos","Mongolia","Taiwan","Hong Kong","Macau","Bhutan","Maldives","Afghanistan","Kazakhstan","Uzbekistan","Other"];
const weekDays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const hours = ["06:00","07:00","08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00","20:00","21:00","22:00"];
const steps = ["Account","Profile","Practice","Plan"];
const titles = ["Mr.","Ms.","Mrs.","Dr.","Prof."];

function RequiredMark() {
  return <span style={{ color: "#E53E3E" }}> *</span>;
}

export default function ClinicianSignupPage() {
  const [step, setStep] = useState(1);
  const [stepError, setStepError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Step 1 — Account
  const [title, setTitle] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clinType, setClinType] = useState("psychologist");
  const [selectedDegree, setSelectedDegree] = useState("");
  const [customDegree, setCustomDegree] = useState("");
  const [selEth, setSelEth] = useState<string[]>([]);
  const [customEthnicity, setCustomEthnicity] = useState("");
  const [selSpecs, setSelSpecs] = useState<string[]>([]);
  const [customSpecialty, setCustomSpecialty] = useState("");
  const MAX_SPECIALTIES = 5;
  const [selLanguages, setSelLanguages] = useState<string[]>(["English"]);
  const [selTherapy, setSelTherapy] = useState<string[]>([]);
  const [selFormats, setSelFormats] = useState<string[]>(["online"]);
  const [currency, setCurrency] = useState("NPR");
  const [customCurrency, setCustomCurrency] = useState("");
  // Step 3 — Practice Details
  const [countries, setCountries] = useState<string[]>([]);
  const [serveGlobal, setServeGlobal] = useState(false);
  const [affiliation, setAffiliation] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [selDays, setSelDays] = useState<string[]>([]);
  const [availFrom, setAvailFrom] = useState("09:00");
  const [availTo, setAvailTo] = useState("17:00");
  const [bookingMethod, setBookingMethod] = useState<string[]>([]);
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactWhatsApp, setContactWhatsApp] = useState("");
  const [feeAmount, setFeeAmount] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [plan, setPlan] = useState("free");
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [showLaunchBanner, setShowLaunchBanner] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  // Returning applicants are already signed in — email/password must not block Continue
  const [alreadySignedIn, setAlreadySignedIn] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { createBrowserClient } = await import("@supabase/ssr");
        const sb = createBrowserClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );
        const { data } = await sb.auth.getSession();
        if (!cancelled && data.session?.user) {
          setAlreadySignedIn(true);
          setSignedInEmail(data.session.user.email ?? "");
        }
      } catch {
        /* ignore — form still works for new signups */
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot session check on mount
  }, []);

  const LAUNCH_CODE = "LAUNCH6MONTHS";

  const handlePlanSelect = (val: string) => {
    setPlan(val);
    if (val === "free") {
      setPromoCode("");
      setPromoApplied(false);
      setShowLaunchBanner(false);
    } else if (!promoApplied) {
      setPromoCode(LAUNCH_CODE);
      setShowLaunchBanner(true);
    }
  };

  const applyPromo = () => {
    if (promoCode.trim().toUpperCase() === LAUNCH_CODE) {
      setPromoApplied(true);
      setShowLaunchBanner(false);
    }
  };
  const onTurnstileToken = useCallback((t: string) => setTurnstileToken(t), []);

  const toggle = (arr: string[], set: (v: string[]) => void, val: string) =>
    arr.includes(val) ? set(arr.filter((x) => x !== val)) : set([...arr, val]);

  async function handleStep1() {
    setStepError("");
    if (!title) { setStepError("Please select a title."); return; }
    if (!firstName.trim()) { setStepError("First name is required."); return; }
    if (!lastName.trim()) { setStepError("Last name is required."); return; }
    const { createBrowserClient } = await import("@supabase/ssr");
    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    // Already signed in (for example, a previous application): continue without creating another account
    const { data: current } = await sb.auth.getSession();
    if (current.session) { setStep(2); return; }

    if (!email.trim()) { setStepError("Email is required."); return; }
    if (password.length < 8) { setStepError("Password must be at least 8 characters."); return; }
    setSubmitting(true);
    // Use admin API route to skip email confirmation rate limits; account is created as a clinician
    const res = await fetch("/api/signup/patient", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ account_type: "clinician", name: [title, firstName.trim(), middleName.trim(), lastName.trim()].filter(Boolean).join(" "), email: email.trim(), password, turnstileToken }),
    });
    const json = await res.json();
    if (!res.ok) { setSubmitting(false); setStepError(json.error ?? "Signup failed."); return; }
    // Sign in immediately
    const { error: signInErr } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setSubmitting(false);
    if (signInErr) { setStepError(signInErr.message); return; }
    setStep(2);
  }

  async function handleComplete() {
    setStepError("");
    setSubmitting(true);
    const res = await fetch("/api/signup/clinician", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title || undefined,
        first_name: firstName.trim(),
        middle_name: middleName.trim() || undefined,
        last_name: lastName.trim(),
        clinician_type: clinType,
        degree: selectedDegree === "Other" ? customDegree : selectedDegree,
        ethnicity: customEthnicity ? [...selEth, customEthnicity] : selEth,
        specialties: customSpecialty ? [...selSpecs, customSpecialty] : selSpecs,
        languages: selLanguages.length > 0 ? selLanguages : ["English"],
        therapy_types: selTherapy,
        session_formats: selFormats,
        fee_currency: currency === "Other" ? customCurrency : currency,
        fee_amount: feeAmount ? Number(feeAmount) : null,
        bio,
        affiliation,
        city: city.trim() || undefined,
        countries_served: countries,
        serve_global: serveGlobal,
        availability_days: selDays,
        availability_from: availFrom,
        availability_to: availTo,
        booking_methods: bookingMethod,
        contact_email: contactEmail,
        contact_phone: contactPhone,
        contact_whatsapp: contactWhatsApp,
        photo_url: photoUrl,
        linkedin_url: linkedinUrl,
        youtube_url: youtubeUrl,
        tiktok_url: tiktokUrl,
        plan,
        promo_code: promoCode.trim() || undefined,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setStepError(d.error ?? "Registration failed. Please try again.");
      return;
    }
    setStep(5);
  }

  const planOptions = [
    { value: "free", label: "Free forever", price: "NPR 0", priceNote: "forever", features: ["Full profile — bio, photo, specialties, languages","Verified badge after credential check","Listed in search & country pages","Direct patient enquiries with instant email alerts","AI-ready structured profile — discoverable by ChatGPT, Gemini, Claude & Perplexity"] },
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
            {/* Patient redirect banner */}
            <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-6" style={{ background: "rgba(27,79,92,0.08)", border: "1px solid rgba(27,79,92,0.2)" }}>
              <div>
                <div className="text-xs font-semibold" style={{ color: "var(--teal-500)" }}>Looking for a therapist?</div>
                <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>This page is for clinicians only.</div>
              </div>
              <Link href="/signup" className="text-xs font-semibold px-3 py-1.5 rounded-lg no-underline shrink-0 ml-3" style={{ background: "var(--teal-700)", color: "#fff" }}>
                Patient signup →
              </Link>
            </div>

            <div className="flex items-center gap-3 mb-5 p-3 rounded-xl" style={{ background: "rgba(232,160,74,0.08)", border: "1px solid rgba(232,160,74,0.25)" }}>
              <div className="text-2xl">🩺</div>
              <div>
                <div className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Clinician / Practice account</div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>List your practice, receive inquiries, get verified — free to start.</div>
              </div>
            </div>

            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Register your practice</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Start with a free listing — upgrade anytime.</p>
            <form onSubmit={(e) => { e.preventDefault(); handleStep1(); }} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Title<RequiredMark /></label>
                <select value={title} onChange={e => setTitle(e.target.value)} required
                  className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
                  style={{ borderColor: "var(--border)", background: "var(--ground)", color: title ? "var(--text-primary)" : "var(--text-muted)" }}>
                  <option value="">Select title</option>
                  {titles.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>First name<RequiredMark /></label>
                  <input type="text" placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} required className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Last name<RequiredMark /></label>
                  <input type="text" placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} required className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Middle name <span style={{ color: "var(--text-muted)", textTransform: "none", fontWeight: 400 }}>(optional)</span></label>
                <input type="text" placeholder="Middle name" value={middleName} onChange={e => setMiddleName(e.target.value)} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
              {alreadySignedIn ? (
                <div className="rounded-lg px-4 py-3 text-sm" style={{ background: "rgba(27,79,92,0.08)", border: "1px solid rgba(27,79,92,0.2)", color: "var(--text-primary)" }}>
                  Signed in as <strong>{signedInEmail || "your account"}</strong> — continue to finish your listing. No new password needed.
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Work email<RequiredMark /></label>
                    <input type="email" placeholder="Type your email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Password<RequiredMark /></label>
                    <PasswordInput placeholder="Min 8 characters" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
                  </div>
                  <TurnstileWidget onToken={onTurnstileToken} onExpire={() => setTurnstileToken("")} />
                </>
              )}
              {stepError && step === 1 && (
                <>
                  <p className="text-xs" style={{ color: "#E53E3E" }}>{stepError}</p>
                  <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
                    Having trouble?{" "}
                    <a
                      href={`mailto:support@asiantherapist.app?subject=Signup%20error&body=Hi%2C%20I%20tried%20to%20create%20a%20clinician%20account%20but%20got%20this%20error%3A%20${encodeURIComponent(stepError)}%0A%0AMy%20email%3A%20`}
                      style={{ color: "var(--teal-500)" }}
                    >
                      Email us and we&apos;ll help →
                    </a>
                  </p>
                </>
              )}
              <button type="submit" disabled={submitting} className="w-full py-3 rounded-lg text-white font-medium text-sm mt-1" style={{ background: "var(--teal-700)", opacity: submitting ? 0.7 : 1 }}>
                {submitting ? "Creating account…" : alreadySignedIn ? "Continue to profile →" : "Continue →"}
              </button>
            </form>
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
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Clinician type<RequiredMark /></div>
              <div className="grid grid-cols-2 gap-3">
                {clinicianTypes.map((ct) => (
                  <button key={ct.value} onClick={() => { setClinType(ct.value); setSelectedDegree(""); setCustomDegree(""); }}
                    className="border rounded-xl p-4 text-left transition-all"
                    style={clinType === ct.value ? { borderColor: "#1B4F5C", borderWidth: 2, background: "rgba(27,79,92,0.15)", boxShadow: "0 0 0 2px rgba(27,79,92,0.3)" } : { borderColor: "var(--border)", borderWidth: 1, background: "transparent" }}>
                    <div className="text-2xl mb-1">{ct.icon}</div>
                    <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{ct.label}</div>
                  </button>
                ))}
              </div>
              {/* Degree dropdown + custom field — shown after type is picked */}
              {(() => {
                const ct = clinicianTypes.find((c) => c.value === clinType)!;
                return (
                  <div className="mt-3 flex flex-col gap-2">
                    <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Degree / qualification<RequiredMark /></label>
                    <select
                      value={selectedDegree}
                      onChange={(e) => { setSelectedDegree(e.target.value); setCustomDegree(""); }}
                      className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
                      style={{ borderColor: "var(--border)", background: "var(--ground)", color: selectedDegree ? "var(--text-primary)" : "var(--text-muted)" }}
                    >
                      <option value="">Select your degree / qualification</option>
                      {ct.degrees.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    {selectedDegree === "Other" && (
                      <input
                        type="text"
                        placeholder="Enter your degree or qualification"
                        value={customDegree}
                        onChange={(e) => setCustomDegree(e.target.value)}
                        className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
                        style={{ borderColor: "var(--teal-700)", background: "var(--ground)", color: "var(--text-primary)" }}
                      />
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Your ethnicity (helps patients find a cultural match)</div>
              <div className="flex flex-wrap gap-2 mb-2">
                {ethnicities.map((e) => (
                  <button key={e} onClick={() => toggle(selEth, setSelEth, e)}
                    className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                    style={selEth.includes(e) ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" } : { background: "rgba(46,139,154,0.12)", borderColor: "rgba(46,139,154,0.25)", color: "var(--text-primary)" }}>
                    {e}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Not listed? Type your ethnicity here…"
                value={customEthnicity}
                onChange={(e) => setCustomEthnicity(e.target.value)}
                className="w-full border rounded-lg px-4 py-2 text-sm outline-none"
                style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}
              />
            </div>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Languages you offer therapy in<RequiredMark /></div>
              <div className="flex flex-wrap gap-2">
                {allLanguages.map((l) => (
                  <button key={l} onClick={() => toggle(selLanguages, setSelLanguages, l)}
                    className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                    style={selLanguages.includes(l)
                      ? { background: "#1B4F5C", borderColor: "#1B4F5C", color: "white" }
                      : { background: "transparent", borderColor: "var(--border)", color: "var(--text-secondary)" }}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Specialties<RequiredMark /></div>
                <div className="text-xs" style={{ color: selSpecs.length >= MAX_SPECIALTIES ? "#F43F5E" : "var(--text-muted)" }}>
                  {selSpecs.length}/{MAX_SPECIALTIES} selected
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-2">
                {specialties.map((s) => {
                  const selected = selSpecs.includes(s);
                  const maxed = !selected && selSpecs.length >= MAX_SPECIALTIES;
                  return (
                    <button key={s} onClick={() => !maxed && toggle(selSpecs, setSelSpecs, s)}
                      className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                      style={selected
                        ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white", cursor: "pointer" }
                        : maxed
                        ? { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)", cursor: "not-allowed", opacity: 0.45 }
                        : { background: "rgba(46,139,154,0.12)", borderColor: "rgba(46,139,154,0.25)", color: "var(--text-primary)", cursor: "pointer" }}>
                      {s}
                    </button>
                  );
                })}
              </div>
              {selSpecs.length >= MAX_SPECIALTIES && (
                <div className="text-xs mb-2" style={{ color: "#F43F5E" }}>
                  Maximum {MAX_SPECIALTIES} specialties reached. Deselect one to change.
                </div>
              )}
              <input
                type="text"
                placeholder="Not listed? Type your specialty here…"
                value={customSpecialty}
                onChange={(e) => setCustomSpecialty(e.target.value)}
                className="w-full border rounded-lg px-4 py-2 text-sm outline-none"
                style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}
              />
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Session formats<RequiredMark /></div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>Select all that apply</div>
              </div>
              <div className="flex gap-3">
                {[["online","🎥","Online video"],["in_person","🏥","In-person"],["phone","📞","Phone"]].map(([val, icon, label]) => {
                  const active = selFormats.includes(val);
                  return (
                    <button key={val} onClick={() => toggle(selFormats, setSelFormats, val)}
                      className="flex-1 py-2.5 rounded-lg border text-sm transition-colors flex flex-col items-center gap-1"
                      style={active ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" } : { borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>
                      <span style={{ fontSize: 16 }}>{icon}</span>
                      <span style={{ fontSize: 12 }}>{label}</span>
                      {active && <span style={{ fontSize: 10, opacity: 0.85 }}>✓ Selected</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-6">
              <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>Session fee<RequiredMark /></div>
              <div className="flex gap-2">
                <select value={currency} onChange={(e) => { setCurrency(e.target.value); setCustomCurrency(""); }} className="border rounded-lg px-3 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)", width: 100 }}>
                  {currencies.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input type="number" placeholder="e.g. 1800" value={feeAmount} onChange={e => setFeeAmount(e.target.value)} className="flex-1 border rounded-lg px-4 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
              {currency === "Other" && (
                <input
                  type="text"
                  placeholder="Enter your currency code (e.g. THB, PHP, KES…)"
                  value={customCurrency}
                  onChange={(e) => setCustomCurrency(e.target.value)}
                  maxLength={10}
                  className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none mt-2"
                  style={{ borderColor: "var(--teal-700)", background: "var(--ground)", color: "var(--text-primary)" }}
                />
              )}
            </div>

            {stepError && step === 2 && <p className="text-xs mb-2" style={{ color: "#E53E3E" }}>{stepError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>← Back</button>
              <button onClick={() => {
                if (!selectedDegree) { setStepError("Degree / qualification: please select one."); return; }
                if (selectedDegree === "Other" && !customDegree.trim()) { setStepError("Degree / qualification: please enter your degree."); return; }
                if (selLanguages.length === 0) { setStepError("Languages: please select at least one."); return; }
                if (selSpecs.length === 0 && !customSpecialty.trim()) { setStepError("Specialties: please select at least one — this is what patients search by."); return; }
                if (selFormats.length === 0) { setStepError("Session formats: please select at least one."); return; }
                if (!feeAmount || Number(feeAmount) <= 0) { setStepError("Session fee: please enter your fee amount."); return; }
                if (currency === "Other" && !customCurrency.trim()) { setStepError("Session fee: please enter your currency code."); return; }
                setStepError("");
                setStep(3);
              }} className="flex-1 py-2.5 rounded-lg text-white font-medium text-sm" style={{ background: "var(--teal-700)" }}>Continue →</button>
            </div>
          </>
        )}

        {/* STEP 3 — Practice Details */}
        {step === 3 && (
          <>
            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Your practice details</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Help patients know where you work, when you&apos;re available, and how to reach you.</p>

            {/* Bio */}
            <div className="mb-5">
              <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>Short bio<RequiredMark /> <span style={{ color: "var(--text-muted)", textTransform: "none", fontWeight: 400 }}>(shown on your profile)</span></label>
              <textarea
                rows={3} maxLength={400}
                placeholder="e.g. I am a clinical psychologist with 10 years of experience working with anxiety, trauma, and identity issues in the South Asian diaspora…"
                value={bio} onChange={(e) => setBio(e.target.value)}
                className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none resize-none"
                style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}
              />
              <div className="text-right text-xs mt-1" style={{ color: "var(--text-muted)" }}>{bio.length}/400</div>
            </div>

            {/* Countries served */}
            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>Countries / regions you serve<RequiredMark /></div>
              <label className="flex items-center gap-2 mb-3 cursor-pointer">
                <input type="checkbox" checked={serveGlobal} onChange={(e) => { setServeGlobal(e.target.checked); setCountries([]); }}
                  className="rounded" style={{ accentColor: "var(--teal-700)" }} />
                <span className="text-sm" style={{ color: "var(--text-primary)" }}>I work fully online — available globally 🌐</span>
              </label>
              {!serveGlobal && (
                <div className="flex flex-wrap gap-2">
                  {asianCountries.map((c) => (
                    <button key={c} onClick={() => toggle(countries, setCountries, c)}
                      className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                      style={countries.includes(c)
                        ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
                        : { background: "rgba(46,139,154,0.12)", borderColor: "rgba(46,139,154,0.25)", color: "var(--text-primary)" }}>
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* City */}
            <div className="mb-5">
              <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>
                City you practise in <span style={{ color: "var(--text-muted)", textTransform: "none", fontWeight: 400 }}>(helps clients searching in your city)</span>
              </label>
              <input type="text" placeholder="e.g. Kathmandu, Mumbai, Singapore"
                value={city} onChange={(e) => setCity(e.target.value)} maxLength={80}
                className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
            </div>

            {/* Affiliation */}
            <div className="mb-5">
              <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Institute / clinic affiliation <span style={{ color: "var(--text-muted)", textTransform: "none", fontWeight: 400 }}>(optional)</span>
              </label>
              <input type="text" placeholder="e.g. Kathmandu Mind Care Centre, private practice"
                value={affiliation} onChange={(e) => setAffiliation(e.target.value)}
                className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
            </div>

            {/* Availability */}
            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>Availability</div>
              <div className="flex gap-1.5 mb-3">
                {weekDays.map((d) => (
                  <button key={d} onClick={() => toggle(selDays, setSelDays, d)}
                    className="flex-1 py-1.5 rounded-lg border text-xs font-medium transition-colors"
                    style={selDays.includes(d)
                      ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
                      : { borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>
                    {d}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 items-center">
                <div className="flex-1">
                  <label className="block text-xs mb-1" style={{ color: "var(--text-muted)" }}>From</label>
                  <select value={availFrom} onChange={(e) => setAvailFrom(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none"
                    style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}>
                    {hours.map((h) => <option key={h}>{h}</option>)}
                  </select>
                </div>
                <div style={{ color: "var(--text-muted)", marginTop: 18, fontSize: 14 }}>→</div>
                <div className="flex-1">
                  <label className="block text-xs mb-1" style={{ color: "var(--text-muted)" }}>To</label>
                  <select value={availTo} onChange={(e) => setAvailTo(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none"
                    style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}>
                    {hours.map((h) => <option key={h}>{h}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* How clients book */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>How clients can reach you</div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>Select all that apply</div>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {[["platform","💬","Via platform (recommended)"],["email","✉️","Email"],["whatsapp","📱","WhatsApp"],["phone","📞","Phone call"]].map(([val, icon, label]) => {
                  const active = bookingMethod.includes(val);
                  return (
                    <button key={val} onClick={() => toggle(bookingMethod, setBookingMethod, val)}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm transition-colors text-left"
                      style={active ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" } : { borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>
                      <span>{icon}</span><span style={{ fontSize: 12 }}>{label}</span>
                    </button>
                  );
                })}
              </div>
              {bookingMethod.includes("email") && (
                <input type="email" placeholder="Contact email (shown to clients)"
                  value={contactEmail} onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2 text-sm outline-none mb-2"
                  style={{ borderColor: "var(--teal-700)", background: "var(--ground)", color: "var(--text-primary)" }} />
              )}
              {bookingMethod.includes("whatsapp") && (
                <input type="tel" placeholder="WhatsApp number with country code (e.g. +977 98xxxxxxxx)"
                  value={contactWhatsApp} onChange={(e) => setContactWhatsApp(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2 text-sm outline-none mb-2"
                  style={{ borderColor: "var(--teal-700)", background: "var(--ground)", color: "var(--text-primary)" }} />
              )}
              {bookingMethod.includes("phone") && (
                <input type="tel" placeholder="Phone number with country code"
                  value={contactPhone} onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2 text-sm outline-none mb-2"
                  style={{ borderColor: "var(--teal-700)", background: "var(--ground)", color: "var(--text-primary)" }} />
              )}
              {bookingMethod.includes("platform") && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg text-xs" style={{ background: "rgba(46,139,154,0.08)", border: "1px solid rgba(46,139,154,0.2)", color: "var(--text-secondary)" }}>
                  <span>ℹ️</span>
                  <span>Clients will message you through our platform. You&apos;ll be notified by email and can reply from your dashboard.</span>
                </div>
              )}
            </div>

            {/* Photo + social links */}
            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>
                Professional photo <span style={{ fontWeight: 400, textTransform: "none" }}>(upload — required before verification)</span>
              </div>
              <PhotoUpload value={photoUrl} onChange={setPhotoUrl} />
            </div>

            <div className="mb-5">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Social & professional links <span style={{ fontWeight: 400, textTransform: "none" }}>(optional — shown on Professional &amp; Featured plans)</span></div>
              <div className="flex flex-col gap-2">
                <input type="url" placeholder="LinkedIn profile URL"
                  value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
                  style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
                <input type="url" placeholder="YouTube channel URL"
                  value={youtubeUrl} onChange={e => setYoutubeUrl(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
                  style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
                <input type="url" placeholder="TikTok profile URL"
                  value={tiktokUrl} onChange={e => setTiktokUrl(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none"
                  style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
              </div>
            </div>

            {stepError && step === 3 && <p className="text-xs mb-2" style={{ color: "#E53E3E" }}>{stepError}</p>}
            <div className="flex gap-3 mt-2">
              <button onClick={() => setStep(2)} className="flex-1 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>← Back</button>
              <button onClick={() => {
                if (!bio.trim()) { setStepError("Short bio: please add one — patients rely on this to decide whether to reach out."); return; }
                if (!serveGlobal && countries.length === 0) { setStepError("Countries / regions you serve: please select at least one, or check \"I work fully online\"."); return; }
                setStepError("");
                setStep(4);
              }} className="flex-1 py-2.5 rounded-lg text-white font-medium text-sm" style={{ background: "var(--teal-700)" }}>Continue →</button>
            </div>
          </>
        )}

        {/* STEP 4 — Plan */}
        {step === 4 && (
          <>
            <h2 className="font-serif text-xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>Choose your plan</h2>
            <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>6 months free for early clinicians — no credit card needed.</p>

            {/* What happens after notice — always visible */}
            <div className="rounded-xl p-3 mb-5 flex gap-3 items-start"
              style={{ background: "rgba(46,139,154,0.08)", border: "1px solid rgba(46,139,154,0.2)" }}>
              <span style={{ fontSize: 16, marginTop: 1 }}>ℹ️</span>
              <div className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-secondary)" }}>After 6 months:</strong> your profile automatically drops to the <strong>Free basic listing</strong> — still visible in search, just without priority ranking and verified badge. You can upgrade anytime from your dashboard. No surprise charges ever.
              </div>
            </div>

            {plan !== "free" && (
              <div className="mb-5">
                {/* Auto-shown launch offer banner */}
                {showLaunchBanner && (
                  <div className="rounded-xl p-4 mb-3 flex items-center gap-3"
                    style={{ background: "rgba(232,160,74,0.12)", border: "1.5px solid var(--saffron)" }}>
                    <span style={{ fontSize: 22 }}>🎁</span>
                    <div className="flex-1">
                      <div className="text-sm font-semibold mb-0.5" style={{ color: "var(--text-primary)" }}>
                        Launch offer — 6 months Professional free!
                      </div>
                      <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                        Code <span className="font-mono font-bold" style={{ color: "var(--saffron)" }}>{LAUNCH_CODE}</span> is ready. Hit Apply to redeem.
                      </div>
                    </div>
                    <button onClick={applyPromo} type="button"
                      className="shrink-0 px-4 py-2 rounded-lg text-sm font-semibold"
                      style={{ background: "var(--saffron)", color: "white", border: "none", cursor: "pointer" }}>
                      Apply
                    </button>
                  </div>
                )}

                {/* Applied confirmation */}
                {promoApplied && (
                  <div className="rounded-xl p-3 mb-3 flex items-center gap-3"
                    style={{ background: "rgba(72,187,120,0.10)", border: "1.5px solid #48BB78" }}>
                    <span style={{ color: "#48BB78", fontSize: 18, fontWeight: 700 }}>✓</span>
                    <div className="text-sm font-medium" style={{ color: "#48BB78" }}>
                      6 months Professional free — after that, drops to Free plan automatically.
                    </div>
                    <button onClick={() => { setPromoApplied(false); setPromoCode(""); setShowLaunchBanner(false); }}
                      className="ml-auto text-xs" style={{ color: "var(--text-muted)", background: "none", border: "none", cursor: "pointer" }}>
                      Remove
                    </button>
                  </div>
                )}

                {/* Manual code entry */}
                {!promoApplied && (
                  <>
                    <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>
                      Promo code <span style={{ color: "var(--text-muted)", textTransform: "none", fontWeight: 400 }}>(optional)</span>
                    </label>
                    <div className="flex gap-2">
                      <input type="text" placeholder="Enter code"
                        value={promoCode}
                        onChange={e => { setPromoCode(e.target.value); setShowLaunchBanner(false); }}
                        onKeyDown={e => e.key === "Enter" && applyPromo()}
                        className="flex-1 border rounded-lg px-4 py-2.5 text-sm outline-none uppercase"
                        style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }} />
                      <button onClick={applyPromo} type="button"
                        className="px-4 py-2.5 rounded-lg text-sm font-medium"
                        style={{ background: "var(--teal-700)", color: "white", border: "none", cursor: "pointer" }}>
                        Apply
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="flex flex-col gap-3 mb-6">
              {planOptions.map((p) => (
                <button key={p.value} onClick={() => handlePlanSelect(p.value)}
                  className="border rounded-xl p-4 text-left transition-all w-full"
                  style={plan === p.value ? { borderColor: "#1B4F5C", borderWidth: 2, background: "rgba(27,79,92,0.15)", boxShadow: "0 0 0 2px rgba(27,79,92,0.3)" } : { borderColor: "var(--border)", borderWidth: 1, background: "transparent" }}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{p.label}</span>
                      {p.value === "professional" && <span className="ml-2 text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--saffron)", color: "white" }}>Popular</span>}
                    </div>
                    <div className="text-right">
                      <span className="font-serif text-base" style={{ color: "var(--teal-500)" }}>{p.price}</span>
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
            {stepError && <p className="text-xs mb-2" style={{ color: "#E53E3E" }}>{stepError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="flex-1 py-2.5 rounded-lg border text-sm" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}>← Back</button>
              <button onClick={handleComplete} disabled={submitting} className="flex-1 py-2.5 rounded-lg text-white font-medium text-sm" style={{ background: "var(--saffron)", opacity: submitting ? 0.7 : 1 }}>
                {submitting ? "Saving…" : "Complete registration →"}
              </button>
            </div>
          </>
        )}

        {/* STEP 5 — Success */}
        {step === 5 && (
          <div className="text-center py-4">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="font-serif text-xl font-normal mb-2" style={{ color: "var(--text-primary)" }}>You&apos;re almost live!</h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
              Your profile has been created and is in <strong style={{ color: "var(--text-primary)" }}>draft</strong> mode. To go live and start receiving clients, verify your license — it takes under 2 minutes.
            </p>

            {/* Verify CTA */}
            <div className="rounded-xl p-5 mb-6 text-left" style={{ background: "rgba(46,139,154,0.07)", border: "1px solid rgba(46,139,154,0.25)" }}>
              <div className="flex items-start gap-3">
                <span style={{ fontSize: 22 }}>🪪</span>
                <div>
                  <div className="text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>Verify your license</div>
                  <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>
                    Just your license / registration number and the issuing council. No document uploads. Our team reviews within 1–2 business days.
                  </p>
                  <Link href="/verify-credentials" className="inline-block text-xs font-medium px-4 py-2 rounded-lg no-underline text-white" style={{ background: "var(--teal-700)" }}>
                    Verify now →
                  </Link>
                  <span className="text-xs ml-3" style={{ color: "var(--text-muted)" }}>or do it later from your dashboard</span>
                </div>
              </div>
            </div>

            {/* What happens next */}
            <div className="text-left mb-6">
              <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>What happens next</div>
              <div className="flex flex-col gap-3">
                {[
                  ["✉️","Check your email","We sent a confirmation to <strong>" + email.trim() + "</strong>. If you don't see it in a minute, check your spam or junk folder."],
                  ["🔍","Admin review","Once you submit your license number, our team verifies within 1–2 business days."],
                  ["🌏","Go live","Your profile is published — clients across Asia can find and message you."],
                  ["📬","Routine check-in","Every 3 months we send a quick ping to confirm you&apos;re still accepting clients."],
                ].map(([icon, title, desc]) => (
                  <div key={title} className="flex items-start gap-3">
                    <span style={{ fontSize: 18, minWidth: 24 }}>{icon}</span>
                    <div>
                      <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{title}</div>
                      <div className="text-xs" style={{ color: "var(--text-muted)" }} dangerouslySetInnerHTML={{ __html: desc }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link href="/dashboard/clinician" className="block w-full py-2.5 rounded-lg text-center no-underline text-sm font-medium" style={{ borderColor: "var(--border)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
              Go to my dashboard →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
