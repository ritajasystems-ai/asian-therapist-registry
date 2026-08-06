"use client";
import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";

const ethnicities = ["Nepali","Indian","Sri Lankan","Pakistani","Bangladeshi","Chinese","Japanese","Korean","Filipino","Vietnamese","Thai","Indonesian","Malaysian","Singaporean","Other Asian"];
const specialtiesList = ["Anxiety & stress","Depression","Trauma & PTSD","Family & couples","ADHD","Immigration stress","Cultural identity","Grief & loss","Academic pressure","Eating disorders","Addiction","Women's issues","Men's issues","LGBTQ+"];
const therapyTypesList = ["CBT","DBT","ACT","Mindfulness-based","Psychodynamic","Narrative therapy","EMDR","Person-centred","Systemic","Solution-focused"];
const currencies = ["NPR","USD","GBP","AUD","CAD","INR","BDT","PKR","LKR","SGD","MYR","EUR"];
const asianCountries = ["Nepal","India","Sri Lanka","Pakistan","Bangladesh","China","Japan","South Korea","Philippines","Vietnam","Thailand","Indonesia","Malaysia","Singapore","Myanmar","Cambodia","Bhutan","Maldives","Afghanistan","Kazakhstan","Uzbekistan","Other"];
const weekDays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const hours = ["06:00","07:00","08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00","20:00","21:00","22:00"];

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
          <button
            key={o}
            type="button"
            onClick={() => !disabled && onToggle(o)}
            style={{
              padding: "6px 14px",
              borderRadius: 20,
              fontSize: 13,
              border: active ? "1.5px solid var(--teal-700)" : "1.5px solid var(--border)",
              background: active ? "var(--teal-700)" : "var(--surface)",
              color: active ? "#fff" : disabled ? "var(--text-muted)" : "var(--text-primary)",
              cursor: disabled ? "not-allowed" : "pointer",
              opacity: disabled ? 0.5 : 1,
            }}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

export default function EditProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [bio, setBio] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [selEth, setSelEth] = useState<string[]>([]);
  const [selSpecs, setSelSpecs] = useState<string[]>([]);
  const [selTherapy, setSelTherapy] = useState<string[]>([]);
  const [selFormats, setSelFormats] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [serveGlobal, setServeGlobal] = useState(false);
  const [currency, setCurrency] = useState("NPR");
  const [feeAmount, setFeeAmount] = useState("");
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

  const toggle = (arr: string[], set: (v: string[]) => void, val: string) =>
    arr.includes(val) ? set(arr.filter(x => x !== val)) : set([...arr, val]);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/clinician/profile");
      if (!res.ok) { setLoading(false); return; }
      const { clinician: c } = await res.json();
      if (!c) { setLoading(false); return; }
      setBio(c.bio ?? "");
      setAffiliation(c.affiliation ?? "");
      setSelEth(c.ethnicity ?? []);
      setSelSpecs(c.specialties ?? []);
      setSelTherapy(c.therapy_types ?? []);
      setSelFormats(c.session_formats ?? []);
      setCountries(c.countries_served ?? []);
      setServeGlobal(c.serve_global ?? false);
      setCurrency(c.fee_currency ?? "NPR");
      setFeeAmount(c.fee_amount ? String(c.fee_amount) : "");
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

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data: { session } } = await sb.auth.getSession();
    const token = session?.access_token;

    const res = await fetch("/api/clinician/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        bio, affiliation,
        ethnicity: selEth,
        specialties: selSpecs,
        therapy_types: selTherapy,
        session_formats: selFormats,
        countries_served: countries,
        serve_global: serveGlobal,
        fee_currency: currency,
        fee_amount: feeAmount ? Number(feeAmount) : null,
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
    return (
      <div style={{ padding: "60px 24px", textAlign: "center", color: "var(--text-muted)" }}>
        Loading your profile…
      </div>
    );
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
            <label style={labelStyle}>Professional photo URL</label>
            <input value={photoUrl} onChange={e => setPhotoUrl(e.target.value)} placeholder="https://..." style={inputStyle} />
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "6px 0 0" }}>Upload your photo to any image host (e.g. Google Drive, Cloudinary) and paste the public link here. Shown on Professional and Featured plans.</p>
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

        {/* Bio */}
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
            <label style={labelStyle}>Affiliation / organisation</label>
            <input value={affiliation} onChange={e => setAffiliation(e.target.value)} placeholder="Hospital, clinic, or private practice name" style={inputStyle} />
          </div>
        </Section>

        {/* Ethnicity */}
        <Section title="Background">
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

        {/* Practice */}
        <Section title="Practice & fees">
          <div>
            <label style={labelStyle}>Countries served</label>
            <ChipGroup options={asianCountries} selected={countries} onToggle={v => toggle(countries, setCountries, v)} />
            <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 13, color: "var(--text-muted)", cursor: "pointer" }}>
              <input type="checkbox" checked={serveGlobal} onChange={e => setServeGlobal(e.target.checked)} />
              I serve clients globally (online)
            </label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Currency</label>
              <select value={currency} onChange={e => setCurrency(e.target.value)} style={inputStyle}>
                {currencies.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Fee per session</label>
              <input type="number" value={feeAmount} onChange={e => setFeeAmount(e.target.value)} placeholder="e.g. 3000" style={inputStyle} />
            </div>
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
              color: "#fff",
              border: "none",
              borderRadius: 12,
              padding: "13px 32px",
              fontSize: 15,
              fontWeight: 600,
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
