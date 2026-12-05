"use client";
import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import PhotoUpload from "@/components/PhotoUpload";
import { CLINICIAN_LANGUAGES } from "@/lib/clinician-languages";

const ethnicities = ["Nepali","Indian","Sri Lankan","Pakistani","Bangladeshi","Chinese","Japanese","Korean","Filipino","Vietnamese","Thai","Indonesian","Malaysian","Singaporean","Other Asian"];
const specialtiesList = ["Anxiety & stress","Depression","Trauma & PTSD","Family & couples","ADHD","Immigration stress","Cultural identity","Grief & loss","Academic pressure","Eating disorders","Addiction","Women's issues","Men's issues","LGBTQ+"];
const therapyTypesList = ["CBT","DBT","ACT","Mindfulness-based","Psychodynamic","Narrative therapy","EMDR","Person-centred","Systemic","Solution-focused"];
const currencies = ["NPR","USD","GBP","AUD","CAD","INR","BDT","PKR","LKR","SGD","MYR","EUR","CNY","JPY","KRW","PHP","VND","THB","IDR","MMK","KHR","MNT","TWD","HKD","MOP","BTN","MVR","AFN","KZT","UZS","Other"];
const asianCountries = ["Nepal","India","Sri Lanka","Pakistan","Bangladesh","China","Japan","South Korea","Philippines","Vietnam","Thailand","Indonesia","Malaysia","Singapore","Myanmar","Cambodia","Bhutan","Maldives","Afghanistan","Kazakhstan","Uzbekistan","Other"];
const weekDays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const hours = ["06:00","07:00","08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00","20:00","21:00","22:00"];

const PSYCHOLOGIST_SESSION_TYPES = ["Individual", "Couple", "Family", "Child & adolescent", "Group"];
const PSYCHIATRIST_SESSION_TYPES = ["Initial consultation", "Follow-up consultation", "Medication review"];
const DURATION_OPTIONS = [30, 45, 50, 60, 75, 90, 120];

interface SessionFee {
  type: string;
  fee: string;
  currency: string;
  duration_min: number;
}

type BookingView = {
  available: boolean;
  linked: boolean;
  state: "none" | "pending" | "ready" | "hidden" | "unlinked";
  show: boolean;
  dismissed: boolean;
  hiddenReason: string | null;
  calendarUrl: string | null;
};

async function postJson(path: string, body?: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, data };
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: 10,
  border: "1px solid var(--border)",
  background: "var(--surface)",
  color: "var(--text-primary)",
  fontSize: 14,
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 500,
  color: "var(--text-muted)",
  marginBottom: 6,
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ borderTop: "1px solid var(--border)", paddingTop: 28, marginTop: 28 }}>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 20px" }}>{title}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>{children}</div>
    </div>
  );
}

function ChipGroup({ options, selected, onToggle, max }: { options: string[]; selected: string[]; onToggle: (v: string) => void; max?: number }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {options.map(o => {
        const active = selected.includes(o);
        const disabled = !active && max !== undefined && selected.length >= max;
        return (
          <button key={o} type="button" onClick={() => !disabled && onToggle(o)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 13,
            border: active ? "1.5px solid var(--teal-700)" : "1.5px solid var(--border)",
            background: active ? "var(--teal-700)" : "var(--surface)",
            color: active ? "#fff" : disabled ? "var(--text-muted)" : "var(--text-primary)",
            cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1,
          }}>{o}</button>
        );
      })}
    </div>
  );
}

function SessionFeeRow({
  row, index, currency, onUpdate, onRemove,
}: {
  row: SessionFee; index: number; currency: string;
  onUpdate: (i: number, field: keyof SessionFee, val: string | number) => void;
  onRemove: (i: number) => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 110px 90px 32px", gap: 8, alignItems: "end" }}>
      <div>
        {index === 0 && <label style={labelStyle}>Session type</label>}
        <input
          value={row.type}
          onChange={e => onUpdate(index, "type", e.target.value)}
          placeholder="e.g. Individual"
          style={inputStyle}
        />
      </div>
      <div>
        {index === 0 && <label style={labelStyle}>Fee ({currency})</label>}
        <input
          type="number"
          value={row.fee}
          onChange={e => onUpdate(index, "fee", e.target.value)}
          placeholder="0"
          style={inputStyle}
        />
      </div>
      <div>
        {index === 0 && <label style={labelStyle}>Duration</label>}
        <select value={row.duration_min} onChange={e => onUpdate(index, "duration_min", Number(e.target.value))} style={inputStyle}>
          {DURATION_OPTIONS.map(d => <option key={d} value={d}>{d} min</option>)}
        </select>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: 1 }}>
        <button
          type="button"
          onClick={() => onRemove(index)}
          style={{ background: "none", border: "1px solid var(--border)", borderRadius: 8, width: 32, height: 40, cursor: "pointer", color: "var(--text-muted)", fontSize: 16 }}
        >×</button>
      </div>
    </div>
  );
}

export default function EditProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [clinicianType, setClinicianType] = useState<string>("");
  const [bio, setBio] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [city, setCity] = useState("");
  const [selLangs, setSelLangs] = useState<string[]>([]);
  const [yearsExp, setYearsExp] = useState("");
  const [selEth, setSelEth] = useState<string[]>([]);
  const [selSpecs, setSelSpecs] = useState<string[]>([]);
  const [selTherapy, setSelTherapy] = useState<string[]>([]);
  const [selFormats, setSelFormats] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [serveGlobal, setServeGlobal] = useState(false);
  const [currency, setCurrency] = useState("NPR");
  const [customCurrency, setCustomCurrency] = useState("");
  const [sessionFees, setSessionFees] = useState<SessionFee[]>([]);
  const [selDays, setSelDays] = useState<string[]>([]);
  const [availFrom, setAvailFrom] = useState("09:00");
  const [availTo, setAvailTo] = useState("17:00");
  const [bookingMethod, setBookingMethod] = useState<string[]>([]);
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactWhatsApp, setContactWhatsApp] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [booking, setBooking] = useState<BookingView | null>(null);
  const [showNote, setShowNote] = useState(false);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState("");

  const toggle = (arr: string[], set: (v: string[]) => void, val: string) =>
    arr.includes(val) ? set(arr.filter(x => x !== val)) : set([...arr, val]);

  const isPsychiatrist = clinicianType === "psychiatrist";
  const suggestedTypes = isPsychiatrist ? PSYCHIATRIST_SESSION_TYPES : PSYCHOLOGIST_SESSION_TYPES;

  const effectiveCurrency = currency === "Other" ? customCurrency : currency;

  function addSessionFee(type = "") {
    setSessionFees(prev => [...prev, { type, fee: "", currency: effectiveCurrency, duration_min: isPsychiatrist ? 30 : 60 }]);
  }

  function updateSessionFee(i: number, field: keyof SessionFee, val: string | number) {
    setSessionFees(prev => prev.map((r, idx) => idx === i ? { ...r, [field]: val } : r));
  }

  function removeSessionFee(i: number) {
    setSessionFees(prev => prev.filter((_, idx) => idx !== i));
  }

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/clinician/profile");
      if (!res.ok) { setLoading(false); return; }
      const { clinician: c, booking: b } = await res.json();
      if (!c) { setLoading(false); return; }
      if (b?.available) setBooking(b as BookingView);
      setClinicianType(c.clinician_type ?? "");
      setBio(c.bio ?? "");
      setAffiliation(c.affiliation ?? "");
      setCity(c.city ?? "");
      setSelLangs(c.languages ?? []);
      setYearsExp(c.years_experience ? String(c.years_experience) : "");
      setSelEth(c.ethnicity ?? []);
      setSelSpecs(c.specialties ?? []);
      setSelTherapy(c.therapy_types ?? []);
      setSelFormats(c.session_formats ?? []);
      setCountries(c.countries_served ?? []);
      setServeGlobal(c.serve_global ?? false);
      const savedCurrency = c.fee_currency ?? "NPR";
      if (savedCurrency && !currencies.includes(savedCurrency)) {
        setCurrency("Other");
        setCustomCurrency(savedCurrency);
      } else {
        setCurrency(savedCurrency);
      }
      const fees: SessionFee[] = Array.isArray(c.session_fees) && c.session_fees.length > 0
        ? c.session_fees.map((f: { type: string; fee: number; currency: string; duration_min: number }) => ({
            type: f.type ?? "",
            fee: f.fee ? String(f.fee) : "",
            currency: f.currency ?? c.fee_currency ?? "NPR",
            duration_min: f.duration_min ?? 60,
          }))
        : c.fee_amount
          ? [{ type: "Individual", fee: String(c.fee_amount), currency: c.fee_currency ?? "NPR", duration_min: 60 }]
          : [];
      setSessionFees(fees);
      setSelDays(c.availability_days ?? []);
      setAvailFrom(c.availability_from ?? "09:00");
      setAvailTo(c.availability_to ?? "17:00");
      setBookingMethod(c.booking_methods ?? []);
      setContactEmail(c.contact_email ?? "");
      setContactPhone(c.contact_phone ?? "");
      setContactWhatsApp(c.contact_whatsapp ?? "");
      setPhotoUrl(c.photo_url ?? "");
      setLinkedinUrl(c.linkedin_url ?? "");
      setYoutubeUrl(c.youtube_url ?? "");
      setTiktokUrl(c.tiktok_url ?? "");
      setLoading(false);
    }
    load();
  }, []);

  // Opens Ritaja in a new tab. The tab is opened synchronously (so pop-up blockers allow it)
  // and pointed at the one-time setup link once the server has issued it.
  async function startRitajaSetup() {
    if (bookingBusy) return;
    setBookingError("");
    setBookingBusy(true);
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;
    try {
      const { ok, data } = await postJson("/api/clinician/ritaja/start");
      if (!ok || typeof data.url !== "string") {
        tab?.close();
        setBookingError("We couldn't start the setup just now. Please try again in a moment.");
      } else {
        if (tab) tab.location.href = data.url;
        else window.open(data.url, "_blank", "noopener");
        setBooking(b => (b ? { ...b, state: "pending" } : b));
        setShowNote(false);
      }
    } catch {
      tab?.close();
      setBookingError("We couldn't start the setup just now. Please try again in a moment.");
    }
    setBookingBusy(false);
  }

  async function dismissRitajaOffer() {
    setShowNote(false);
    setBooking(b => (b ? { ...b, dismissed: true } : b));
    await postJson("/api/clinician/ritaja/settings", { action: "dismiss" }).catch(() => undefined);
  }

  async function setBookButton(value: boolean) {
    setBookingError("");
    setBooking(b => (b ? { ...b, show: value } : b));
    const { ok } = await postJson("/api/clinician/ritaja/settings", { action: "show", value }).catch(() => ({ ok: false }));
    if (!ok) {
      setBooking(b => (b ? { ...b, show: !value } : b));
      setBookingError("We couldn't save that change. Please try again.");
    }
  }

  async function disconnectRitaja() {
    if (!window.confirm("Disconnect online booking? Clients will see the enquiry form again, and the Book button will be removed from your profile.")) return;
    setBookingError("");
    setBookingBusy(true);
    const { ok } = await postJson("/api/clinician/ritaja/settings", { action: "disconnect" }).catch(() => ({ ok: false }));
    setBookingBusy(false);
    if (ok) setBooking(b => (b ? { ...b, linked: false, state: "unlinked", calendarUrl: null } : b));
    else setBookingError("We couldn't disconnect just now. Please try again.");
  }

  function bookingStatusLine(b: BookingView): string {
    if (!b.show) return "Hidden from clients";
    if (b.state === "ready") return "Your Book button is live";
    if (b.state === "hidden") return b.hiddenReason ? `Hidden from clients: ${b.hiddenReason}` : "Hidden from clients";
    return "Almost ready: Ritaja Practice is finishing your calendar setup";
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (currency === "Other" && !customCurrency.trim()) {
      setError("Currency: please enter your currency code.");
      return;
    }

    setSaving(true);

    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data: { session } } = await sb.auth.getSession();
    const token = session?.access_token;

    // Normalise session fees — strip empty rows, coerce types
    const feesPayload = sessionFees
      .filter(f => f.type.trim() && f.fee !== "")
      .map(f => ({
        type: f.type.trim(),
        fee: Number(f.fee),
        currency: effectiveCurrency,
        duration_min: f.duration_min,
      }));

    // Keep fee_amount/fee_currency as the first row for backwards-compat display
    const firstFee = feesPayload[0];

    const res = await fetch("/api/clinician/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        bio, affiliation,
        city,
        languages: selLangs,
        years_experience: yearsExp ? Number(yearsExp) : null,
        ethnicity: selEth,
        specialties: selSpecs,
        therapy_types: selTherapy,
        session_formats: selFormats,
        countries_served: countries,
        serve_global: serveGlobal,
        fee_currency: effectiveCurrency,
        fee_amount: firstFee ? firstFee.fee : null,
        session_fees: feesPayload,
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
      }),
    });

    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Save failed — please try again.");
    } else {
      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (loading) {
    return <div style={{ padding: "60px 24px", textAlign: "center", color: "var(--text-muted)" }}>Loading your profile…</div>;
  }

  return (
    <main style={{ maxWidth: 700, margin: "0 auto", padding: "40px 24px 80px" }}>
      <h1 style={{ fontFamily: "Georgia, serif", fontSize: 26, fontWeight: 400, color: "var(--text-primary)", margin: "0 0 6px" }}>
        Edit your profile
      </h1>
      <p style={{ fontSize: 14, color: "var(--text-muted)", margin: "0 0 32px" }}>
        Changes are reflected on your public profile immediately after saving.
      </p>

      {success && (
        <div style={{ background: "#F0FFF4", border: "1px solid #C6F6D5", borderRadius: 12, padding: "14px 18px", marginBottom: 24, fontSize: 14, color: "#276749" }}>
          Profile saved successfully.
        </div>
      )}
      {error && (
        <div style={{ background: "#FFF5F5", border: "1px solid #FED7D7", borderRadius: 12, padding: "14px 18px", marginBottom: 24, fontSize: 14, color: "#C53030" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSave}>

        {/* Photo & social */}
        <Section title="Photo & social links">
          <div>
            <label style={labelStyle}>Professional photo (required for verification)</label>
            <PhotoUpload value={photoUrl} onChange={setPhotoUrl} />
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "6px 0 0" }}>
              Upload a clear headshot. We cannot verify your profile without a photo — it appears on search and your public listing.
            </p>
          </div>
          <div>
            <label style={labelStyle}>LinkedIn URL</label>
            <input value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/..." style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>YouTube channel URL</label>
            <input value={youtubeUrl} onChange={e => setYoutubeUrl(e.target.value)} placeholder="https://youtube.com/@..." style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>TikTok URL</label>
            <input value={tiktokUrl} onChange={e => setTiktokUrl(e.target.value)} placeholder="https://tiktok.com/@..." style={inputStyle} />
          </div>
        </Section>

        {/* About */}
        <Section title="About you">
          <div>
            <label style={labelStyle}>Bio</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={5}
              placeholder="Tell potential clients about your approach, background, and what you specialise in…"
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>
          <div>
            <label style={labelStyle}>City you practise in</label>
            <input
              value={city}
              onChange={e => setCity(e.target.value)}
              maxLength={80}
              placeholder="e.g. Kathmandu, Mumbai, Singapore — if fully online, the city you work from"
              style={inputStyle}
            />
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
              Clients often search by city. Your profile appears on that city&apos;s page.
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: 12 }}>
            <div>
              <label style={labelStyle}>Practice / organisation name</label>
              <input value={affiliation} onChange={e => setAffiliation(e.target.value)} placeholder="Hospital, clinic, or private practice name" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Years of experience</label>
              <input
                type="number"
                min={0}
                max={60}
                value={yearsExp}
                onChange={e => setYearsExp(e.target.value)}
                placeholder="e.g. 8"
                style={inputStyle}
              />
            </div>
          </div>
        </Section>

        {/* Background */}
        <Section title="Background">
          <div>
            <label style={labelStyle}>Languages you offer therapy in</label>
            <ChipGroup options={CLINICIAN_LANGUAGES} selected={selLangs} onToggle={v => toggle(selLangs, setSelLangs, v)} />
          </div>
          <div>
            <label style={labelStyle}>Ethnicity / cultural background (select all that apply)</label>
            <ChipGroup options={ethnicities} selected={selEth} onToggle={v => toggle(selEth, setSelEth, v)} />
          </div>
        </Section>

        {/* Specialties */}
        <Section title="Specialties & approach">
          <div>
            <label style={labelStyle}>Specialties (up to 5)</label>
            <ChipGroup options={specialtiesList} selected={selSpecs} onToggle={v => toggle(selSpecs, setSelSpecs, v)} max={5} />
          </div>
          <div>
            <label style={labelStyle}>Therapy approaches</label>
            <ChipGroup options={therapyTypesList} selected={selTherapy} onToggle={v => toggle(selTherapy, setSelTherapy, v)} />
          </div>
          <div>
            <label style={labelStyle}>Session formats</label>
            <ChipGroup options={["online", "in-person", "phone"]} selected={selFormats} onToggle={v => toggle(selFormats, setSelFormats, v)} />
          </div>
        </Section>

        {/* Fees */}
        <Section title="Fees & session types">
          <div>
            <label style={labelStyle}>Currency</label>
            <select
              value={currency}
              onChange={e => {
                const v = e.target.value;
                setCurrency(v);
                if (v !== "Other") {
                  setCustomCurrency("");
                  setSessionFees(prev => prev.map(f => ({ ...f, currency: v })));
                }
              }}
              style={{ ...inputStyle, width: 140 }}
            >
              {currencies.map(c => <option key={c}>{c}</option>)}
            </select>
            {currency === "Other" && (
              <input
                type="text"
                value={customCurrency}
                onChange={e => {
                  const v = e.target.value.toUpperCase();
                  setCustomCurrency(v);
                  setSessionFees(prev => prev.map(f => ({ ...f, currency: v })));
                }}
                placeholder="Enter your currency code (e.g. LAK, KGS…)"
                maxLength={10}
                style={{ ...inputStyle, width: 220, marginTop: 8 }}
              />
            )}
          </div>

          <div>
            <label style={labelStyle}>Session fees</label>
            {sessionFees.length === 0 && (
              <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 12px" }}>
                Add your session types and fees below. Each row is shown on your public profile.
              </p>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {sessionFees.map((row, i) => (
                <SessionFeeRow
                  key={i}
                  row={row}
                  index={i}
                  currency={effectiveCurrency}
                  onUpdate={updateSessionFee}
                  onRemove={removeSessionFee}
                />
              ))}
            </div>

            {/* Quick-add suggested types */}
            <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
              {suggestedTypes
                .filter(t => !sessionFees.some(f => f.type.toLowerCase() === t.toLowerCase()))
                .map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => addSessionFee(t)}
                    style={{
                      padding: "5px 12px", borderRadius: 20, fontSize: 12,
                      border: "1.5px dashed var(--border)",
                      background: "var(--ground)",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                    }}
                  >
                    + {t}
                  </button>
                ))}
              <button
                type="button"
                onClick={() => addSessionFee("")}
                style={{
                  padding: "5px 12px", borderRadius: 20, fontSize: 12,
                  border: "1.5px dashed var(--teal-200)",
                  background: "var(--teal-50)",
                  color: "var(--on-accent-soft)",
                  cursor: "pointer",
                }}
              >
                + Custom type
              </button>
            </div>
          </div>
        </Section>

        {/* Practice coverage */}
        <Section title="Practice coverage">
          <div>
            <label style={labelStyle}>Countries served</label>
            <ChipGroup options={asianCountries} selected={countries} onToggle={v => toggle(countries, setCountries, v)} />
            <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 13, color: "var(--text-muted)", cursor: "pointer" }}>
              <input type="checkbox" checked={serveGlobal} onChange={e => setServeGlobal(e.target.checked)} />
              I serve clients globally (online)
            </label>
          </div>
        </Section>

        {/* Availability */}
        <Section title="Availability">
          <div>
            <label style={labelStyle}>Available days</label>
            <ChipGroup options={weekDays} selected={selDays} onToggle={v => toggle(selDays, setSelDays, v)} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>From</label>
              <select value={availFrom} onChange={e => setAvailFrom(e.target.value)} style={inputStyle}>
                {hours.map(h => <option key={h}>{h}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>To</label>
              <select value={availTo} onChange={e => setAvailTo(e.target.value)} style={inputStyle}>
                {hours.map(h => <option key={h}>{h}</option>)}
              </select>
            </div>
          </div>
        </Section>

        {/* Contact */}
        <Section title="Contact & booking">
          <div>
            <label style={labelStyle}>Booking methods</label>
            <ChipGroup options={["platform","email","phone","whatsapp"]} selected={bookingMethod} onToggle={v => toggle(bookingMethod, setBookingMethod, v)} />
            {booking?.available && (
              <div style={{ marginTop: 10 }}>
                {(() => {
                  const pending = !booking.linked && booking.state === "pending";
                  const active = booking.linked || pending || showNote;
                  const label = booking.linked
                    ? "Online calendar: on"
                    : pending ? "Online calendar: setup not finished" : "Online calendar (free)";
                  return (
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => { if (!booking.linked && !pending) setShowNote(v => !v); }}
                        style={{
                          padding: "6px 14px", borderRadius: 20, fontSize: 13,
                          border: active ? "1.5px solid var(--teal-700)" : "1.5px solid var(--border)",
                          background: active ? "var(--teal-700)" : "var(--surface)",
                          color: active ? "#fff" : "var(--text-primary)",
                          cursor: booking.linked || pending ? "default" : "pointer",
                        }}
                      >{label}</button>
                      {pending && (
                        <button type="button" onClick={startRitajaSetup} disabled={bookingBusy}
                          style={{ background: "none", border: "none", padding: 0, fontSize: 13, color: "var(--link)", cursor: "pointer", textDecoration: "underline" }}>
                          {bookingBusy ? "Opening…" : "Continue setup"}
                        </button>
                      )}
                    </div>
                  );
                })()}

                {showNote && !booking.linked && (
                  <div style={{ marginTop: 12, border: "1px solid var(--border)", borderRadius: 12, background: "var(--surface)", padding: "16px 18px" }}>
                    <div style={{ fontFamily: "Georgia, serif", fontSize: 16, color: "var(--text-primary)", marginBottom: 8 }}>
                      Online booking for your profile
                    </div>
                    <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--text-secondary)", margin: "0 0 8px" }}>
                      Clients who find you here can pick an open time on your calendar and book it themselves. Confirmations and reminders go out on their own.
                    </p>
                    <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--text-secondary)", margin: "0 0 10px" }}>
                      {"It's free, and you decide when it shows on your profile."}
                    </p>
                    <p style={{ fontSize: 12, lineHeight: 1.5, color: "var(--text-muted)", margin: "0 0 14px" }}>
                      Powered by Ritaja Practice. AsianTherapist and Ritaja Practice are both made by Ritaja Systems. Your listing stays free whether you use this or not.
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                      <button type="button" onClick={startRitajaSetup} disabled={bookingBusy}
                        style={{ background: "var(--teal-700)", color: "#fff", border: "none", borderRadius: 10, padding: "9px 18px", fontSize: 14, fontWeight: 600, cursor: bookingBusy ? "not-allowed" : "pointer" }}>
                        {bookingBusy ? "Opening…" : "Set it up"}
                      </button>
                      <button type="button" onClick={dismissRitajaOffer}
                        style={{ background: "var(--surface)", color: "var(--text-secondary)", border: "1px solid var(--border)", borderRadius: 10, padding: "9px 18px", fontSize: 14, cursor: "pointer" }}>
                        Not for me
                      </button>
                    </div>
                  </div>
                )}

                {booking.linked && (
                  <div style={{ marginTop: 12, border: "1px solid var(--border)", borderRadius: 12, background: "var(--surface)", padding: "14px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                    <div style={{ fontSize: 14, color: "var(--text-primary)" }}>{bookingStatusLine(booking)}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18 }}>
                      {booking.calendarUrl && (
                        <a href={booking.calendarUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "var(--link)" }}>
                          Open my calendar
                        </a>
                      )}
                      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-secondary)", cursor: "pointer" }}>
                        <input type="checkbox" role="switch" checked={booking.show} onChange={e => setBookButton(e.target.checked)} />
                        Show Book button
                      </label>
                      <button type="button" onClick={disconnectRitaja} disabled={bookingBusy}
                        style={{ background: "none", border: "none", padding: 0, fontSize: 13, color: "var(--text-muted)", cursor: "pointer", textDecoration: "underline" }}>
                        Disconnect
                      </button>
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div style={{ marginTop: 8, fontSize: 13, color: "var(--text-primary)" }}>{bookingError}</div>
                )}
              </div>
            )}
          </div>
          <div>
            <label style={labelStyle}>Contact email</label>
            <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="your@email.com" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Phone</label>
            <input type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="+977 …" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>WhatsApp number</label>
            <input type="tel" value={contactWhatsApp} onChange={e => setContactWhatsApp(e.target.value)} placeholder="+977 …" style={inputStyle} />
          </div>
        </Section>

        <div style={{ marginTop: 36 }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              background: saving ? "var(--border)" : "var(--teal-700)",
              color: "#fff", border: "none", borderRadius: 12,
              padding: "13px 32px", fontSize: 15, fontWeight: 600,
              cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </main>
  );
}
