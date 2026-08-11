"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// ── Country data ──────────────────────────────────────────────────────────────

type HelplineEntry = {
  org: string;
  number: string;
  hours: string;
  whatsapp?: string;
  chat?: string;
  note?: string;
};

type CountryData = {
  name: string;
  flag: string;
  emergency: string; // police/ambulance
  lines: HelplineEntry[];
};

const COUNTRIES: Record<string, CountryData> = {
  NP: { name: "Nepal", flag: "🇳🇵", emergency: "100 (police) · 102 (ambulance)",
    lines: [
      { org: "1166 National Helpline (TPO Nepal)", number: "1166", hours: "8 AM – 6 PM daily", note: "Government-backed. Not 24/7." },
      { org: "TPO Nepal Crisis Line", number: "+977 16600102005", hours: "8 AM – 8 PM daily", whatsapp: "+977 9847386158" },
    ]},
  IN: { name: "India", flag: "🇮🇳", emergency: "112 (all emergencies)",
    lines: [
      { org: "KIRAN — Ministry of Social Justice (Govt)", number: "1800-599-0019", hours: "24/7 · Free · 13 languages" },
      { org: "Vandrevala Foundation", number: "1860-266-2345", hours: "24/7", chat: "vandrevalafoundation.com" },
      { org: "iCall (TISS)", number: "9152987821", hours: "Mon–Sat, 8 AM–10 PM" },
    ]},
  BD: { name: "Bangladesh", flag: "🇧🇩", emergency: "999 (police & ambulance)",
    lines: [
      { org: "Kaan Pete Roi", number: "01779-554391", hours: "Evenings only", note: "No 24/7 line available. If after hours → go to nearest hospital ER." },
      { org: "NIMH (National Institute of Mental Health)", number: "09118171", hours: "Office hours only" },
    ]},
  PK: { name: "Pakistan", flag: "🇵🇰", emergency: "15 (police) · 1122 (rescue)",
    lines: [
      { org: "Umang Mental Health Helpline", number: "0311-7786264", hours: "24/7" },
      { org: "Umang (alternate)", number: "042-35765751", hours: "24/7" },
    ]},
  LK: { name: "Sri Lanka", flag: "🇱🇰", emergency: "119 (police) · 110 (ambulance)",
    lines: [
      { org: "Govt Mental Health Helpline", number: "1926", hours: "24/7 · Free" },
      { org: "1333 Crisis Support Line", number: "1333", hours: "24/7 · Anonymous" },
      { org: "Sumithrayo", number: "0707 308 308", hours: "24/7", whatsapp: "0767 520 620" },
    ]},
  GB: { name: "United Kingdom", flag: "🇬🇧", emergency: "999 (all emergencies) · 112",
    lines: [
      { org: "Samaritans", number: "116 123", hours: "24/7 · Free · Does not appear on phone bill" },
      { org: "Shout Crisis Text Line", number: "Text SHOUT to 85258", hours: "24/7 · Text only" },
      { org: "NHS 111 (mental health option)", number: "111", hours: "24/7 · Select 'mental health'" },
    ]},
  AU: { name: "Australia", flag: "🇦🇺", emergency: "000 (all emergencies)",
    lines: [
      { org: "Lifeline", number: "13 11 14", hours: "24/7", whatsapp: "0477 13 11 14 (text)", chat: "lifeline.org.au" },
      { org: "Beyond Blue", number: "1300 22 4636", hours: "24/7" },
      { org: "Suicide Call Back Service", number: "1300 659 467", hours: "24/7" },
    ]},
  CA: { name: "Canada", flag: "🇨🇦", emergency: "911 (all emergencies)",
    lines: [
      { org: "9-8-8 Suicide Crisis Helpline (Federal)", number: "9-8-8", hours: "24/7 · Call or text · English & French" },
    ]},
  US: { name: "USA", flag: "🇺🇸", emergency: "911 (all emergencies)",
    lines: [
      { org: "988 Suicide & Crisis Lifeline (Federal)", number: "988", hours: "24/7 · Call, text, or chat", chat: "988lifeline.org" },
      { org: "Crisis Text Line", number: "Text HOME to 741741", hours: "24/7 · Text only" },
    ]},
  AE: { name: "UAE", flag: "🇦🇪", emergency: "999 (all emergencies) · 998 (ambulance)",
    lines: [
      { org: "800-HOPE National Line", number: "800-4673", hours: "24/7" },
      { org: "800-SAKINA (Abu Dhabi DoH)", number: "800-725462", hours: "24/7 · Arabic & English" },
      { org: "Dubai Mental Health Hotline", number: "800-506", hours: "24/7" },
    ]},
  SG: { name: "Singapore", flag: "🇸🇬", emergency: "999 (police) · 995 (ambulance)",
    lines: [
      { org: "Samaritans of Singapore (SOS)", number: "1767", hours: "24/7", whatsapp: "9151 1767" },
      { org: "IMH Emergency Line", number: "6389 2000", hours: "24/7 · Government psychiatric hospital" },
    ]},
  MY: { name: "Malaysia", flag: "🇲🇾", emergency: "999 (all emergencies)",
    lines: [
      { org: "Befrienders KL", number: "03-7627 2929", hours: "24/7" },
      { org: "Talian Kasih (Welfare Dept, Govt)", number: "15999", hours: "24/7" },
    ]},
  NZ: { name: "New Zealand", flag: "🇳🇿", emergency: "111 (all emergencies)",
    lines: [
      { org: "1737 National Helpline (Govt)", number: "1737", hours: "24/7 · Call or text" },
      { org: "Lifeline NZ", number: "0800 543 354", hours: "24/7" },
    ]},
  HK: { name: "Hong Kong", flag: "🇭🇰", emergency: "999 (all emergencies)",
    lines: [
      { org: "The Samaritans (multilingual)", number: "2382 0000", hours: "24/7 · English, Cantonese, Mandarin, Tagalog, Hindi" },
      { org: "Samaritan Befrienders HK", number: "2389 2222", hours: "24/7", whatsapp: "5779 7356" },
    ]},
  JP: { name: "Japan", flag: "🇯🇵", emergency: "110 (police) · 119 (ambulance)",
    lines: [
      { org: "TELL Lifeline (English)", number: "03-5774-0992", hours: "9 AM–11 PM daily", chat: "telljp.com", note: "Primary English line in Japan." },
      { org: "Inochi no Denwa (Japanese)", number: "0570-783-556", hours: "24/7 (charged rate)" },
    ]},
  KR: { name: "South Korea", flag: "🇰🇷", emergency: "112 (police) · 119 (ambulance)",
    lines: [
      { org: "Ministry of Health & Welfare Crisis Line", number: "129", hours: "24/7" },
      { org: "LifeLine Korea", number: "1588-9191", hours: "24/7" },
    ]},
  PH: { name: "Philippines", flag: "🇵🇭", emergency: "911 (all emergencies)",
    lines: [
      { org: "NCMH Crisis Hotline (Govt)", number: "1553", hours: "24/7 · Free" },
      { org: "NCMH (Globe/TM mobile)", number: "0917-899-8727", hours: "24/7" },
    ]},
  ID: { name: "Indonesia", flag: "🇮🇩", emergency: "112 (all emergencies)",
    lines: [
      { org: "Ministry of Health Crisis Line", number: "119 ext. 8", hours: "24/7" },
    ]},
  TH: { name: "Thailand", flag: "🇹🇭", emergency: "191 (police) · 1669 (ambulance)",
    lines: [
      { org: "DMH Mental Health Hotline (Govt)", number: "1323", hours: "24/7" },
      { org: "Tourist Police (English)", number: "1155", hours: "24/7" },
    ]},
  DE: { name: "Germany", flag: "🇩🇪", emergency: "110 (police) · 112 (ambulance)",
    lines: [
      { org: "Telefonseelsorge", number: "0800 111 0 111", hours: "24/7 · Free", chat: "online.telefonseelsorge.de" },
      { org: "Telefonseelsorge (alternate)", number: "0800 111 0 222", hours: "24/7 · Free" },
    ]},
  NL: { name: "Netherlands", flag: "🇳🇱", emergency: "112 (all emergencies)",
    lines: [
      { org: "113 Zelfmoordpreventie (Govt)", number: "0800-0113", hours: "24/7 · Free · Dutch & English", chat: "113.nl" },
      { org: "113 (short number)", number: "113", hours: "24/7" },
    ]},
};

const COUNTRY_ORDER = ["NP","IN","BD","PK","LK","SG","MY","PH","ID","TH","HK","JP","KR"];

// ── Types ────────────────────────────────────────────────────────────────────

type Answers = {
  country: string;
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
    return { type: "crisis", title: "Please reach out for immediate support", reason: "", specialties: [] };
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

// All countries searchable (Asian grid + diaspora countries)
const ALL_SEARCHABLE = [
  ...COUNTRY_ORDER,
  "GB","AU","NZ","CA","US","AE","DE","NL",
].map(code => ({ code, ...COUNTRIES[code] })).concat([
  // extra countries not in COUNTRIES map — name/flag only, no helpline data
]);

// Include every key from COUNTRIES for search
const SEARCH_POOL = Object.entries(COUNTRIES).map(([code, d]) => ({ code, name: d.name, flag: d.flag }));

function CountryStep({
  selected, onSelect, onNext,
}: { selected: string; onSelect: (code: string) => void; onNext: () => void }) {
  const [query, setQuery] = useState("");

  // If a country is locked, show the locked state
  const locked = selected && selected !== "";
  const lockedData = locked ? (COUNTRIES[selected] ?? { name: "Other", flag: "🌍" }) : null;

  // Filter logic: show grid countries when no query; filter all when searching
  const filtered = query.trim().length === 0
    ? null  // show grid
    : SEARCH_POOL.filter(c =>
        c.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        c.code.toLowerCase().includes(query.trim().toLowerCase())
      ).slice(0, 8);

  const handleSelect = (code: string) => {
    onSelect(code);
    setQuery("");
  };

  return (
    <>
      <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
        Which country are you in?
      </div>
      <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.6 }}>
        This lets us show the right crisis helplines and therapists near you.
      </p>

      {/* Search bar */}
      {!locked && (
        <div style={{ position: "relative", marginBottom: 14 }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 15, pointerEvents: "none", color: "var(--text-muted)" }}>🔍</span>
          <input
            autoFocus
            type="text"
            placeholder="Type your country…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              width: "100%", boxSizing: "border-box",
              padding: "11px 12px 11px 36px",
              borderRadius: 12, fontSize: 14,
              border: "1.5px solid var(--border)",
              background: "var(--surface)",
              color: "var(--text-primary)",
              outline: "none",
            }}
            onFocus={e => (e.target.style.borderColor = "var(--teal-500)")}
            onBlur={e => (e.target.style.borderColor = "var(--border)")}
          />
        </div>
      )}

      {/* Locked state */}
      {locked && lockedData && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 16px", borderRadius: 14, marginBottom: 14,
          border: "2px solid var(--teal-500)", background: "rgba(46,125,140,0.10)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 28 }}>{lockedData.flag}</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "var(--teal-500)" }}>{lockedData.name}</div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 1 }}>Tap to change</div>
            </div>
          </div>
          <button
            onClick={() => { onSelect(""); setQuery(""); }}
            style={{
              background: "transparent", border: "1.5px solid var(--border)",
              borderRadius: 8, padding: "5px 10px", fontSize: 12,
              color: "var(--text-muted)", cursor: "pointer",
            }}
          >Change</button>
        </div>
      )}

      {/* Search results dropdown */}
      {!locked && filtered !== null && (
        <div style={{ marginBottom: 12, borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: "12px 14px", fontSize: 13, color: "var(--text-muted)" }}>
              No match — try "Other country" below
            </div>
          ) : filtered.map(c => (
            <button key={c.code} onClick={() => handleSelect(c.code)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 12,
              padding: "11px 14px", border: "none", borderBottom: "1px solid var(--border)",
              background: "var(--surface)", cursor: "pointer", textAlign: "left",
            }}>
              <span style={{ fontSize: 20 }}>{c.flag}</span>
              <span style={{ fontSize: 14, color: "var(--text-primary)", fontWeight: 500 }}>{c.name}</span>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--text-muted)" }}>{c.code}</span>
            </button>
          ))}
        </div>
      )}

      {/* Asian country grid (shown when no search query and not locked) */}
      {!locked && filtered === null && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 10 }}>
            {COUNTRY_ORDER.map(code => {
              const c = COUNTRIES[code];
              return (
                <button key={code} onClick={() => handleSelect(code)} style={{
                  padding: "10px 6px", borderRadius: 12,
                  border: "1.5px solid var(--border)",
                  background: "var(--surface)",
                  cursor: "pointer", textAlign: "center", transition: "all 0.12s",
                }}>
                  <div style={{ fontSize: 22, marginBottom: 3 }}>{c.flag}</div>
                  <div style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.2 }}>{c.name}</div>
                </button>
              );
            })}
          </div>
          <button onClick={() => handleSelect("OTHER")} style={{
            width: "100%", padding: "11px", borderRadius: 12, marginBottom: 4,
            border: "1.5px solid var(--border)",
            background: "var(--surface)",
            cursor: "pointer", fontSize: 13, color: "var(--text-secondary)",
          }}>🌍 Other country</button>
        </>
      )}

      {/* Not locked yet: also show Other in search results footer */}
      {!locked && filtered !== null && (
        <button onClick={() => handleSelect("OTHER")} style={{
          width: "100%", padding: "11px", borderRadius: 12, marginBottom: 4,
          border: "1.5px solid var(--border)", background: "var(--surface)",
          cursor: "pointer", fontSize: 13, color: "var(--text-secondary)",
        }}>🌍 Other / not listed</button>
      )}

      <NavButtons step={0} onNext={onNext} nextDisabled={!selected} />
    </>
  );
}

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

function ResultCard({ rec, onRestart, country }: { rec: Recommendation; onRestart: () => void; country: string }) {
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
    const cd = country ? COUNTRIES[country] : null;
    const hasLines = cd && cd.lines.length > 0;
    return (
      <div>
        <div style={{ background: "rgba(229,62,62,0.10)", border: "2px solid #E53E3E", borderRadius: 16, padding: "20px 20px 16px", marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#E53E3E", marginBottom: 8 }}>🚨 Immediate support</div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 18, marginBottom: 8, lineHeight: 1.4, color: "var(--text-primary)" }}>
            Please reach out right now
          </div>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 16 }}>
            What you're feeling matters. You don't have to handle this alone — people are available to help you right now.
          </p>

          {/* Emergency always first */}
          {cd && (
            <div style={{ background: "#E53E3E", borderRadius: 10, padding: "10px 14px", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13, color: "white", fontWeight: 600 }}>🚑 Emergency services ({cd.name})</span>
              <span style={{ fontSize: 14, color: "white", fontWeight: 700 }}>{cd.emergency}</span>
            </div>
          )}

          {/* Country helplines */}
          {hasLines ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {cd!.lines.map((h, i) => (
                <div key={i} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12, color: "var(--text-muted)", flex: 1 }}>{h.org}</span>
                    <a href={`tel:${h.number.replace(/[^0-9+]/g, "")}`} style={{ fontSize: 14, fontWeight: 700, color: "#E53E3E", textDecoration: "none", whiteSpace: "nowrap" }}>{h.number}</a>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{h.hours}</div>
                  {h.note && <div style={{ fontSize: 11, color: "#E8A04A", marginTop: 3 }}>⚠ {h.note}</div>}
                  {h.whatsapp && (
                    <div style={{ marginTop: 6 }}>
                      <a href={`https://wa.me/${h.whatsapp.replace(/[^0-9+]/g, "")}`} style={{ fontSize: 11, color: "#25D366", fontWeight: 600, textDecoration: "none" }}>
                        💬 WhatsApp: {h.whatsapp}
                      </a>
                    </div>
                  )}
                  {h.chat && (
                    <div style={{ marginTop: 4, fontSize: 11, color: "var(--teal-500)" }}>🌐 {h.chat}</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "14px" }}>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 8 }}>
                We don't have a verified helpline for your country yet. Please:
              </p>
              <ul style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.9, paddingLeft: 18 }}>
                <li>Go to your nearest <strong>hospital emergency room</strong></li>
                <li>Call your local <strong>police or emergency services</strong></li>
                <li>Tell someone physically with you right now</li>
              </ul>
              <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 10, fontSize: 12, color: "var(--teal-500)", fontWeight: 600 }}>
                🌐 findahelpline.com — finds your local crisis line automatically
              </a>
            </div>
          )}

          {/* Universal fallback note for partial-hours countries */}
          {(country === "NP" || country === "BD" || country === "JP") && (
            <div style={{ marginTop: 10, padding: "10px 14px", borderRadius: 10, background: "rgba(232,160,74,0.12)", border: "1px solid var(--saffron)", fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
              ⚠ If the helpline is not available right now — <strong>go directly to your nearest hospital emergency room</strong> or call your local police. Booking a therapist will not help you quickly enough right now.
            </div>
          )}

          {/* Global fallback */}
          <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 10, background: "var(--surface)", border: "1px solid var(--border)", fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6 }}>
            🌐 Also see <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer" style={{ color: "var(--teal-500)", fontWeight: 600 }}>findahelpline.com</a> — auto-detects your country and shows verified local lines
          </div>
        </div>

        <button onClick={onRestart} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1.5px solid var(--border)", background: "transparent", color: "var(--text-secondary)", fontSize: 14, cursor: "pointer" }}>
          ← Start over
        </button>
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

const TOTAL_STEPS = 8; // 0=country, 1=forWhom, 2=crisis, 3=concern, 4=duration, 5=severity, 6=before, 7=support

export default function StartPage() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState<Answers>({
    country: "", forWhom: "", crisis: "", concern: [], duration: "", severity: "", before: "", support: "",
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
    if (step === 2 && answers.crisis === "yes") { setDone(true); return; }
    if (step < TOTAL_STEPS - 1) setStep(s => s + 1);
    else setDone(true);
  };
  const back = () => setStep(s => Math.max(0, s - 1));
  const restart = () => { setStep(0); setDone(false); setAnswers({ country: "", forWhom: "", crisis: "", concern: [], duration: "", severity: "", before: "", support: "" }); };

  const rec = done ? getRecommendation(answers) : null;

  const stepLabel = [
    "Your location", "Who is this for?", "Quick check", "What's happening?",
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
              <ResultCard rec={rec} onRestart={restart} country={answers.country} />
            </>
          ) : (
            <>
              <ProgressBar step={step} total={TOTAL_STEPS} />
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--teal-500)", marginBottom: 6 }}>
                {stepLabel}
              </div>

              {/* ── Step 0: Country ── */}
              {step === 0 && (
                <CountryStep
                  selected={answers.country}
                  onSelect={(code) => { set("country", code); }}
                  onNext={next}
                />
              )}

              {/* ── Step 1: For whom ── */}
              {step === 1 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    Who are you finding help for?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    This helps us personalise the questions.
                  </p>
                  {[
                    { val: "self",    icon: "🙋", label: "Myself",                    sublabel: "I'm looking for support for me" },
                    { val: "child",   icon: "🧒", label: "My child or teenager",       sublabel: "Under 18" },
                    { val: "partner", icon: "💑", label: "My partner / family member", sublabel: "An adult I care about" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.forWhom === o.val} onClick={() => set("forWhom", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.forWhom} />
                </>
              )}

              {/* ── Step 2: Crisis gate ── */}
              {step === 2 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    A quick, important check
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Are you having thoughts of hurting yourself or ending your life right now?
                  </p>
                  {[
                    { val: "yes", icon: "🆘", label: "Yes — I'm having these thoughts",  sublabel: "We'll connect you to immediate help" },
                    { val: "no",  icon: "✅", label: "No — I'm not in immediate danger", sublabel: "Continue to find the right therapist" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.crisis === o.val} onClick={() => set("crisis", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.crisis} />
                </>
              )}

              {/* ── Step 3: Concern ── */}
              {step === 3 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    What's been bothering you most?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Pick up to 2 that feel closest.
                  </p>
                  {[
                    { val: "mood",          icon: "😔", label: "Low mood, emptiness, or hopelessness",          sublabel: "Depression, burnout, loss of meaning" },
                    { val: "fear",          icon: "😰", label: "Fear, panic, flashbacks, or feeling unsafe",    sublabel: "Anxiety, trauma, OCD, PTSD" },
                    { val: "focus",         icon: "🧩", label: "Focus, concentration, or thinking differently",  sublabel: "ADHD, autism, sensory overwhelm" },
                    { val: "relationships", icon: "💔", label: "Relationships, family pressure, or grief",       sublabel: "Family conflict, immigration, cultural identity" },
                    { val: "severe",        icon: "🧠", label: "Serious or overwhelming symptoms",              sublabel: "Hearing things, unable to function, extreme mood swings" },
                    { val: "unsure",        icon: "🤷", label: "Something feels off — I can't name it",         sublabel: "I just feel stuck or not myself" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.concern.includes(o.val)} onClick={() => toggleConcern(o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={answers.concern.length === 0} />
                </>
              )}

              {/* ── Step 4: Duration ── */}
              {step === 4 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    How long has this been going on?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Even a rough sense helps us match you better.
                  </p>
                  {[
                    { val: "weeks",    icon: "📅", label: "Less than a month",                sublabel: "Something recent triggered this" },
                    { val: "months",   icon: "🗓️",  label: "A few months",                    sublabel: "It's been building up" },
                    { val: "year",     icon: "📆", label: "About a year or more",              sublabel: "It's been a long time" },
                    { val: "lifelong", icon: "🧬", label: "Most of my life / since childhood", sublabel: "This feels like part of who I am" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.duration === o.val} onClick={() => set("duration", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.duration} />
                </>
              )}

              {/* ── Step 5: Severity ── */}
              {step === 5 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    How much is this affecting daily life?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Be honest — there's no wrong answer.
                  </p>
                  {[
                    { val: "cant-function", icon: "🔴", label: "I can barely function",                sublabel: "Work, sleep, eating — everything is affected" },
                    { val: "struggling",    icon: "🟡", label: "It's difficult but I'm getting through", sublabel: "Manageable, but exhausting" },
                    { val: "mostly-ok",     icon: "🟢", label: "Daily life is mostly okay",             sublabel: "It bothers me but I'm functioning" },
                    { val: "unsure",        icon: "❓", label: "I'm honestly not sure",                 sublabel: "Maybe I'm fine, maybe I'm not" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.severity === o.val} onClick={() => set("severity", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.severity} />
                </>
              )}

              {/* ── Step 6: Before ── */}
              {step === 6 && (
                <>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, marginBottom: 6, lineHeight: 1.35, color: "var(--text-primary)" }}>
                    Have you seen a mental health professional before?
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.6 }}>
                    Your experience helps us find the right fit.
                  </p>
                  {[
                    { val: "helped",  icon: "👍", label: "Yes — it helped",                  sublabel: "Looking to continue or find someone new" },
                    { val: "bad",     icon: "😞", label: "Yes — it was a bad experience",    sublabel: "Didn't feel understood or culturally safe" },
                    { val: "current", icon: "🔄", label: "Yes — I'm currently seeing someone", sublabel: "Seeking a second opinion or specialist" },
                    { val: "first",   icon: "🌱", label: "No — this is my first time",        sublabel: "I've never sought help before" },
                  ].map(o => (
                    <OptionCard key={o.val} icon={o.icon} label={o.label} sublabel={o.sublabel}
                      selected={answers.before === o.val} onClick={() => set("before", o.val)} />
                  ))}
                  <NavButtons step={step} onBack={back} onNext={next} nextDisabled={!answers.before} />
                </>
              )}

              {/* ── Step 7: Support type ── */}
              {step === 7 && (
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
