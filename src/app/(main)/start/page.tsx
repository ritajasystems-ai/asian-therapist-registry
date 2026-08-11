"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// ── Types ────────────────────────────────────────────────────────────────────

type Answers = {
  forWhom: string;
  crisis: string;
  concern: string[];
  duration: string;
  severity: string;
  before: string;
  support: string;
};

type Recommendation = {
  type: "psychiatrist" | "psychologist" | "counsellor" | "crisis";
  title: string;
  reason: string;
  specialties: string[];
  culturalNote?: string;
};

// ── Routing logic ─────────────────────────────────────────────────────────────

function getRecommendation(a: Answers): Recommendation {
  if (a.crisis === "yes") {
    return {
      type: "crisis",
      title: "Please reach out for immediate support",
      reason: "What you're feeling right now matters. You don't have to handle this alone — there are people available right now who want to help.",
      specialties: [],
    };
  }

  const hasTrauma  = a.concern.includes("fear");
  const hasMood    = a.concern.includes("mood");
  const hasNeuro   = a.concern.includes("focus");
  const hasRelate  = a.concern.includes("relationships");
  const hasSevere  = a.concern.includes("severe");
  const cantFunction = a.severity === "cant-function";
  const wantsMeds    = a.support === "medication";
  const lifelong     = a.duration === "lifelong";
  const forChild     = a.forWhom === "child";

  const culturalNote = a.before === "bad"
    ? "Because you've had a difficult experience before, we've prioritised therapists who are culturally matched to your background — this makes a significant difference."
    : a.before === "first"
    ? "Many people in Asian communities are taught to manage alone. Seeking help is not weakness — it is the first act of recovery."
    : undefined;

  // Child/adolescent — inject specialty into any route below
  const childSpec = forChild ? ["Child & adolescent"] : [];

  // ── 1. Psychosis / severe symptoms → Psychiatrist always ──
  if (hasSevere) {
    return {
      type: "psychiatrist",
      title: "Psychiatrist",
      reason: "The symptoms you described — such as extreme mood swings, hearing or seeing things, or being unable to function — need a medical evaluation first. A psychiatrist can assess, diagnose, and prescribe if needed, and will work alongside a psychologist for ongoing therapy.",
      specialties: [...childSpec, "Schizophrenia & psychosis", "Personality disorders", "Bipolar disorder"],
      culturalNote,
    };
  }

  // ── 2. Trauma + neurodivergence + medication → Psychiatrist covers both ──
  if (hasTrauma && hasNeuro && wantsMeds) {
    return {
      type: "psychiatrist",
      title: "Psychiatrist — trauma & ADHD evaluation",
      reason: "You're describing both trauma/anxiety responses and focus difficulties, and you'd like a medication evaluation. A psychiatrist can assess both — ADHD medication and trauma stabilisation — and refer you to a psychologist for therapy.",
      specialties: [...childSpec, "ADHD", "Neurodiversity & autism", "Trauma & PTSD", "Anxiety & stress"],
      culturalNote,
    };
  }

  // ── 3. Trauma + neurodivergence → dual-trained Psychologist ──
  if (hasTrauma && hasNeuro) {
    return {
      type: "psychologist",
      title: "Psychologist — trauma & neurodivergence specialist",
      reason: "You described both fear/trauma responses and difficulties with focus or thinking. These very commonly overlap — especially in Asian adults who were never assessed as children. A psychologist dual-trained in trauma and neurodivergence is the right starting point.",
      specialties: [...childSpec, "Trauma & PTSD", "ADHD", "Neurodiversity & autism", "Anxiety & stress"],
      culturalNote,
    };
  }

  // ── 4. ADHD/neuro + wants medication → Psychiatrist ──
  if (hasNeuro && wantsMeds) {
    return {
      type: "psychiatrist",
      title: "Psychiatrist — ADHD & neurodivergence",
      reason: "A formal ADHD or autism assessment often starts with a psychiatrist who can diagnose and consider whether medication helps. They will then work alongside a psychologist for strategies and support.",
      specialties: [...childSpec, "ADHD", "Neurodiversity & autism"],
      culturalNote,
    };
  }

  // ── 5. ADHD/neuro + lifelong → Psychologist assessment ──
  if (hasNeuro && lifelong) {
    return {
      type: "psychologist",
      title: "Psychologist — ADHD & neurodivergence assessment",
      reason: "A lifelong pattern of thinking or focusing differently — especially one that started in childhood — points to ADHD or autism. Many Asian adults are only now getting assessed. A psychologist can do a formal evaluation and build a practical plan with you.",
      specialties: [...childSpec, "ADHD", "Neurodiversity & autism", "Anxiety & stress"],
      culturalNote,
    };
  }

  // ── 6. ADHD/neuro without medication or lifelong → Psychologist (focus strategies) ──
  if (hasNeuro) {
    return {
      type: "psychologist",
      title: "Psychologist — focus & attention specialist",
      reason: "Difficulties with focus, concentration, or thinking differently respond well to structured assessment and practical strategies. A psychologist can assess whether ADHD or neurodivergence is a factor and build a personalised plan.",
      specialties: [...childSpec, "ADHD", "Neurodiversity & autism", "Anxiety & stress"],
      culturalNote,
    };
  }

  // ── 7. Severe trauma + can't function or lifelong → Trauma psychologist ──
  if (hasTrauma && (cantFunction || lifelong)) {
    return {
      type: "psychologist",
      title: "Psychologist — trauma specialist",
      reason: "Long-standing or severe trauma responses — flashbacks, panic, chronic anxiety — respond well to structured therapies like EMDR or trauma-focused CBT. A psychologist trained in trauma is your best match.",
      specialties: [...childSpec, "Trauma & PTSD", "Anxiety & stress", "OCD"],
      culturalNote,
    };
  }

  // ── 8. Mood + can't function → Psychiatrist (severity warrants medication eval) ──
  if (hasMood && cantFunction) {
    return {
      type: "psychiatrist",
      title: "Psychiatrist",
      reason: "When low mood or depression reaches a point where daily functioning is severely affected, a psychiatrist can evaluate whether medication would help stabilise things — making therapy significantly more effective.",
      specialties: [...childSpec, "Depression", "Anxiety & stress", "Grief & loss"],
      culturalNote,
    };
  }

  // ── 9. Any concern + can't function (not already routed above) → Psychologist ──
  if (cantFunction) {
    return {
      type: "psychologist",
      title: "Psychologist",
      reason: "What you're experiencing is significantly affecting your daily life. A psychologist can do a proper assessment, identify what's driving this, and work with you on a structured treatment plan.",
      specialties: [...childSpec, "Anxiety & stress", "Depression", "Trauma & PTSD", "Cultural identity"],
      culturalNote,
    };
  }

  // ── 10. Relationships + not severely impaired → Counsellor / Psychologist ──
  if (hasRelate && !hasMood && !hasTrauma) {
    return {
      type: "counsellor",
      title: "Counsellor or psychologist",
      reason: "Relationship difficulties, family conflict, cultural identity, and immigration stress respond well to talk therapy. A counsellor is a great starting point — and can refer you onward if needed.",
      specialties: [...childSpec, "Family conflict", "Cultural identity", "Immigration stress", "Grief & loss", "Relationship issues"],
      culturalNote,
    };
  }

  // ── 11. Mood or trauma — managing but struggling → Psychologist ──
  if (hasMood || hasTrauma) {
    return {
      type: "psychologist",
      title: "Psychologist",
      reason: "What you're experiencing is best addressed through structured therapy — CBT, ACT, or other evidence-based approaches. A psychologist can assess your situation and build a personalised plan with you.",
      specialties: [...childSpec, "Anxiety & stress", "Depression", "Trauma & PTSD", "Cultural identity"],
      culturalNote,
    };
  }

  // ── 12. Relationships with mood/trauma → Psychologist (combined need) ──
  if (hasRelate) {
    return {
      type: "psychologist",
      title: "Psychologist",
      reason: "Relationship and family difficulties combined with emotional struggles benefit from a psychologist who can work on both the relational patterns and the underlying emotional responses.",
      specialties: [...childSpec, "Family conflict", "Cultural identity", "Relationship issues", "Depression", "Anxiety & stress"],
      culturalNote,
    };
  }

  // ── 13. Unknown / unsure / mild → Counsellor ──
  return {
    type: "counsellor",
    title: "Counsellor — a good place to start",
    reason: "When something feels off but is hard to name, a counsellor is a compassionate first step. They help you understand what you're experiencing and can refer you to the right specialist if needed.",
    specialties: [...childSpec, "Cultural identity", "Career & burnout", "Relationship issues", "Immigration stress"],
    culturalNote,
  };
}

// ── Step components ───────────────────────────────────────────────────────────

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <div style={{ display: "flex", gap: 4, marginBottom: 28 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: 3,
            borderRadius: 99,
            background: i < step ? "var(--teal-500)" : i === step ? "var(--saffron)" : "var(--border)",
            transition: "background 0.3s",
          }}
        />
      ))}
    </div>
  );
}

function OptionCard({
  icon, label, sublabel, selected, onClick,
}: {
  icon: string; label: string; sublabel?: string; selected: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 16px",
        borderRadius: 14,
        border: selected ? "2px solid var(--teal-500)" : "1.5px solid var(--border)",
        background: selected ? "rgba(46,125,140,0.12)" : "var(--surface)",
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.15s",
        marginBottom: 10,
      }}
    >
      <span style={{ fontSize: 24, width: 32, textAlign: "center", flexShrink: 0 }}>{icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: 14,
          fontWeight: 600,
          color: selected ? "var(--teal-500)" : "var(--text-primary)",
          lineHeight: 1.3,
        }}>{label}</div>
        {sublabel && (
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2, lineHeight: 1.4 }}>{sublabel}</div>
        )}
      </div>
      <div style={{
        width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
        border: selected ? "2px solid var(--teal-500)" : "2px solid var(--border)",
        background: selected ? "var(--teal-500)" : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {selected && <span style={{ color: "white", fontSize: 11, fontWeight: 700 }}>✓</span>}
      </div>
    </button>
  );
}

function NavButtons({
  onBack, onNext, nextLabel = "Continue →", nextDisabled = false, step,
}: {
  onBack?: () => void; onNext: () => void; nextLabel?: string; nextDisabled?: boolean; step: number;
}) {
  return (
    <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
      {onBack && step > 0 && (
        <button onClick={onBack} style={{
          padding: "13px 20px", borderRadius: 12, border: "1.5px solid var(--border)",
          background: "transparent", color: "var(--text-secondary)", fontSize: 14,
          cursor: "pointer", fontWeight: 500,
        }}>← Back</button>
      )}
      <button onClick={onNext} disabled={nextDisabled} style={{
        flex: 1, padding: "14px 20px", borderRadius: 12, border: "none",
        background: nextDisabled ? "var(--border)" : "var(--saffron)",
        color: nextDisabled ? "var(--text-muted)" : "white",
        fontSize: 15, fontWeight: 600, cursor: nextDisabled ? "not-allowed" : "pointer",
        transition: "background 0.15s",
      }}>{nextLabel}</button>
    </div>
  );
}

// ── Result card ───────────────────────────────────────────────────────────────

function ResultCard({ rec, onRestart }: { rec: Recommendation; onRestart: () => void }) {
  const router = useRouter();
  const typeColors: Record<string, string> = {
    crisis: "#E53E3E",
    psychiatrist: "#1B4F5C",
    psychologist: "#2E7D8C",
    counsellor: "#38A169",
  };
  const color = typeColors[rec.type];

  const handleFind = () => {
    const params = new URLSearchParams();
    if (rec.type !== "crisis") params.set("type", rec.type);
    rec.specialties.slice(0, 2).forEach(s => params.append("specialty", s));
    router.push(`/search?${params.toString()}`);
  };

  if (rec.type === "crisis") {
    return (
      <div>
        <div style={{
          background: "rgba(229,62,62,0.10)", border: "2px solid #E53E3E",
          borderRadius: 16, padding: "20px 20px 16px", marginBottom: 16,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#E53E3E", marginBottom: 8 }}>
            🚨 Immediate support
          </div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 18, marginBottom: 10, lineHeight: 1.4, color: "var(--text-primary)" }}>
            {rec.title}
          </div>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 16 }}>{rec.reason}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              { label: "iCall (India)", num: "9152987821" },
              { label: "Vandrevala Foundation", num: "1860-2662-345" },
              { label: "NIMHANS Helpline", num: "080-46110007" },
              { label: "Nepal Mental Health", num: "1660-01-11944" },
            ].map(h => (
              <a key={h.num} href={`tel:${h.num.replace(/[^0-9+]/g, "")}`} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "10px 14px", borderRadius: 10, background: "var(--surface)",
                border: "1px solid var(--border)", textDecoration: "none",
              }}>
                <span style={{ fontSize: 13, color: "var(--text-primary)" }}>{h.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#E53E3E" }}>{h.num}</span>
              </a>
            ))}
          </div>
        </div>
        <button onClick={onRestart} style={{
          width: "100%", padding: "12px", borderRadius: 12,
          border: "1.5px solid var(--border)", background: "transparent",
          color: "var(--text-secondary)", fontSize: 14, cursor: "pointer",
        }}>← Start over</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 12 }}>Based on your answers</div>

      {/* Main recommendation */}
      <div style={{
        background: color, color: "white",
        borderRadius: 16, padding: "18px 20px", marginBottom: 12,
      }}>
        <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.7, marginBottom: 6 }}>
          Recommended
        </div>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 400, marginBottom: 10, lineHeight: 1.3 }}>
          {rec.title}
        </div>
        <p style={{ fontSize: 13, opacity: 0.88, lineHeight: 1.6 }}>{rec.reason}</p>
      </div>

      {/* Cultural note */}
      {rec.culturalNote && (
        <div style={{
          background: "var(--saffron-light)", border: "1px solid var(--saffron)",
          borderRadius: 12, padding: "12px 14px", marginBottom: 12,
          fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6,
        }}>
          🌏 {rec.culturalNote}
        </div>
      )}

      {/* Specialties */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
          Matched specialties
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {rec.specialties.map(s => (
            <span key={s} style={{
              fontSize: 12, padding: "4px 10px", borderRadius: 20,
              background: "rgba(46,125,140,0.12)", color: "var(--teal-500)",
              border: "1px solid rgba(46,125,140,0.25)",
            }}>{s}</span>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button onClick={handleFind} style={{
        width: "100%", padding: "15px", borderRadius: 13,
        background: "var(--saffron)", color: "white", border: "none",
        fontSize: 15, fontWeight: 600, cursor: "pointer", marginBottom: 10,
      }}>
        Show me matching therapists →
      </button>
      <button onClick={onRestart} style={{
        width: "100%", padding: "12px", borderRadius: 12,
        border: "1.5px solid var(--border)", background: "transparent",
        color: "var(--text-secondary)", fontSize: 14, cursor: "pointer",
      }}>← Start over</button>
    </div>
  );
}

// ── Main wizard ───────────────────────────────────────────────────────────────

const TOTAL_STEPS = 7; // 0=forWhom, 1=crisis, 2=concern, 3=duration, 4=severity, 5=before, 6=support

export default function StartPage() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState<Answers>({
    forWhom: "", crisis: "", concern: [], duration: "", severity: "", before: "", support: "",
  });

  const set = (key: keyof Answers, val: string | string[]) =>
    setAnswers(a => ({ ...a, [key]: val }));

  const toggleConcern = (val: string) => {
    setAnswers(a => {
      const cur = a.concern;
      if (cur.includes(val)) return { ...a, concern: cur.filter(x => x !== val) };
      if (cur.length >= 2) return { ...a, concern: [cur[1], val] };
      return { ...a, concern: [...cur, val] };
    });
  };

  const next = () => {
    // Skip steps based on answers
    if (step === 1 && answers.crisis === "yes") { setDone(true); return; }
    if (step < TOTAL_STEPS - 1) setStep(s => s + 1);
    else setDone(true);
  };
  const back = () => setStep(s => Math.max(0, s - 1));
  const restart = () => { setStep(0); setDone(false); setAnswers({ forWhom: "", crisis: "", concern: [], duration: "", severity: "", before: "", support: "" }); };

  const rec = done ? getRecommendation(answers) : null;

  const stepLabel = [
    "Who is this for?", "Quick check", "What's happening?",
    "How long?", "Day-to-day impact", "Previous support", "What feels right?",
  ][step];

  return (
    <div style={{
      minHeight: "100dvh",
      background: "var(--ground)",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        background: "var(--teal-700)", padding: "14px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: "var(--saffron)", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16,
          }}>🌏</div>
          <span style={{ fontFamily: "Georgia, serif", fontSize: 16, color: "white", fontWeight: 400 }}>AsianTherapist</span>
        </Link>
        {!done && (
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.55)" }}>
            Step {step + 1} of {TOTAL_STEPS}
          </span>
        )}
      </div>

      {/* Card */}
      <div style={{
        flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center",
        padding: "24px 16px 40px",
      }}>
        <div style={{
          width: "100%", maxWidth: 480,
          background: "var(--surface)",
          borderRadius: 20, padding: "24px 20px",
          border: "1px solid var(--border)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
        }}>

          {done && rec ? (
            <>
              <div style={{ fontFamily: "Georgia, serif", fontSize: 22, fontWeight: 400, marginBottom: 4, color: "var(--text-primary)" }}>
                Here's our recommendation
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
                Take 2 min to read this — it's built for your situation.
              </div>
              <ResultCard rec={rec} onRestart={restart} />
            </>
          ) : (
            <>
              <ProgressBar step={step} total={TOTAL_STEPS} />
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--teal-500)", marginBottom: 6 }}>
                {stepLabel}
              </div>

              {/* ── Step 0: For whom ── */}
              {step === 0 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    Who are you finding help for?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    This helps us personalise the questions.
                  </p>
                  {[
                    { val: "self", icon: "🙋", label: "Myself", sublabel: "I'm looking for support for me" },
                    { val: "child", icon: "🧒", label: "My child or teenager", sublabel: "Under 18" },
                    { val: "partner", icon: "💑", label: "My partner / family member", sublabel: "An adult I care about" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.forWhom === o.val} onClick={() => set("forWhom", o.val)} />
                  ))}
                  <NavButtons step={step} onNext={next} nextDisabled={!answers.forWhom} />
                </>
              )}

              {/* ── Step 1: Crisis gate ── */}
              {step === 1 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    A quick, important check
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Are you having thoughts of hurting yourself or ending your life right now?
                  </p>
                  {[
                    { val: "yes", icon: "🆘", label: "Yes — I'm having these thoughts", sublabel: "We'll connect you to immediate help" },
                    { val: "no",  icon: "✅", label: "No — I'm not in immediate danger", sublabel: "Continue to find the right therapist" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.crisis === o.val} onClick={() => set("crisis", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.crisis} />
                </>
              )}

              {/* ── Step 2: Concern ── */}
              {step === 2 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    What's been bothering you most?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Pick up to 2 that feel closest.
                  </p>
                  {[
                    { val: "mood",          icon: "😔", label: "Low mood, emptiness, or hopelessness",         sublabel: "Depression, burnout, loss of meaning" },
                    { val: "fear",          icon: "😰", label: "Fear, panic, flashbacks, or feeling unsafe",   sublabel: "Anxiety, trauma, OCD, PTSD" },
                    { val: "focus",         icon: "🧩", label: "Focus, concentration, or thinking differently", sublabel: "ADHD, autism, sensory overwhelm" },
                    { val: "relationships", icon: "💔", label: "Relationships, family pressure, or grief",      sublabel: "Family conflict, immigration, cultural identity" },
                    { val: "severe",        icon: "🧠", label: "Serious or overwhelming symptoms",             sublabel: "Hearing things, unable to function, extreme mood swings" },
                    { val: "unsure",        icon: "🤷", label: "Something feels off — I can't name it",        sublabel: "I just feel stuck or not myself" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.concern.includes(o.val)} onClick={() => toggleConcern(o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={answers.concern.length === 0} />
                </>
              )}

              {/* ── Step 3: Duration ── */}
              {step === 3 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    How long has this been going on?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Even a rough sense helps us match you better.
                  </p>
                  {[
                    { val: "weeks",    icon: "📅", label: "Less than a month",              sublabel: "Something recent triggered this" },
                    { val: "months",   icon: "🗓️",  label: "A few months",                  sublabel: "It's been building up" },
                    { val: "year",     icon: "📆", label: "About a year or more",            sublabel: "It's been a long time" },
                    { val: "lifelong", icon: "🧬", label: "Most of my life / since childhood", sublabel: "This feels like part of who I am" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.duration === o.val} onClick={() => set("duration", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.duration} />
                </>
              )}

              {/* ── Step 4: Severity ── */}
              {step === 4 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    How much is this affecting daily life?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Be honest — there's no wrong answer.
                  </p>
                  {[
                    { val: "cant-function", icon: "🔴", label: "I can barely function",               sublabel: "Work, sleep, eating — everything is affected" },
                    { val: "struggling",    icon: "🟡", label: "It's difficult but I'm getting through", sublabel: "Manageable, but exhausting" },
                    { val: "mostly-ok",     icon: "🟢", label: "Daily life is mostly okay",            sublabel: "It bothers me but I'm functioning" },
                    { val: "unsure",        icon: "❓", label: "I'm honestly not sure",                sublabel: "Maybe I'm fine, maybe I'm not" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.severity === o.val} onClick={() => set("severity", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.severity} />
                </>
              )}

              {/* ── Step 5: Before ── */}
              {step === 5 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    Have you seen a mental health professional before?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Your experience helps us find the right fit.
                  </p>
                  {[
                    { val: "helped",  icon: "👍", label: "Yes — it helped",                            sublabel: "Looking to continue or find someone new" },
                    { val: "bad",     icon: "😞", label: "Yes — it was a bad experience",              sublabel: "Didn't feel understood or culturally safe" },
                    { val: "current", icon: "🔄", label: "Yes — I'm currently seeing someone",         sublabel: "Seeking a second opinion or specialist" },
                    { val: "first",   icon: "🌱", label: "No — this is my first time",                 sublabel: "I've never sought help before" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.before === o.val} onClick={() => set("before", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.before} />
                </>
              )}

              {/* ── Step 6: Support type ── */}
              {step === 6 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    What kind of support feels right?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Don't worry — your therapist will help you decide once you meet.
                  </p>
                  {[
                    { val: "talk",       icon: "🗣️",  label: "Someone to talk to",          sublabel: "Processing feelings, being heard, understanding myself" },
                    { val: "tools",      icon: "🧰", label: "Practical tools & strategies", sublabel: "Coping plans, techniques, structured therapy like CBT" },
                    { val: "medication", icon: "💊", label: "Medication evaluation",         sublabel: "Find out if medication could help" },
                    { val: "unsure",     icon: "🤷", label: "I'm not sure yet",              sublabel: "Help me figure out what I need" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.support === o.val} onClick={() => set("support", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextLabel="See my recommendation →" nextDisabled={!answers.support} />
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Footer note */}
      {!done && (
        <div style={{ textAlign: "center", padding: "0 16px 24px", fontSize: 12, color: "var(--text-muted)" }}>
          🔒 Anonymous · No account needed · Takes 2 minutes
        </div>
      )}
    </div>
  );
}
