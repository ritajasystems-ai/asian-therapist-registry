import Link from "next/link";
import InquiryForm from "@/components/InquiryForm";
import { getAdminSupabase } from "@/lib/admin-auth";

// Static mock clinician data — replace with DB query once clinicians table is fully wired
const clinician = {
  initials: "RP",
  name: "Dr. Riya Pradhan",
  credentials: "PhD Clinical Psychology · MNR Lic. #12834 · 9 years experience",
  title: "Clinical Psychologist",
  location: "Kathmandu, Nepal & Online",
  ethnicity: "Nepali",
  langs: ["नेपाली", "Hindi", "English"],
  specs: ["Anxiety & stress","Trauma & PTSD","Cultural identity","Depression","Family conflict","Immigration adjustment","Academic pressure","Grief & loss"],
  therapyTypes: ["CBT","ACT","Mindfulness-based","Narrative therapy","Psychodynamic"],
  fee: "NPR 1,800",
  feePer: "50-min session",
  accepting: true,
  formats: ["Online video","In-person (Kathmandu)","Phone"],
  bio: "I am a Nepali clinical psychologist with 9 years of experience working with individuals across South Asia and the diaspora. My practice is grounded in culturally-informed, trauma-aware approaches — I understand the unique pressures of collectivist family structures, academic stress, and the identity challenges faced by South Asian communities globally. I offer sessions in Nepali, Hindi, and English.",
  slots: [
    { day: "Mon", time: null },
    { day: "Tue", time: null },
    { day: "Wed", time: "2pm" },
    { day: "Thu", time: "3pm" },
    { day: "Fri", time: "10am" },
    { day: "Sat", time: "11am" },
  ],
};

function maskName(name: string): string {
  const parts = (name ?? "Anonymous").trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return parts[0] + " " + parts[parts.length - 1][0] + ".";
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ClinicianProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const sb = getAdminSupabase();

  // Look up real clinician by slug
  const { data: dbClinician } = await sb
    .from("clinicians")
    .select("id, full_name, rating, review_count")
    .eq("slug", slug)
    .single();

  // Fetch published reviews if clinician found
  let publishedReviews: Array<{
    id: string;
    patient_name: string | null;
    rating: number;
    body: string | null;
    created_at: string;
  }> = [];

  if (dbClinician?.id) {
    const { data: revs } = await sb
      .from("reviews")
      .select("id, patient_name, rating, body, created_at")
      .eq("clinician_id", dbClinician.id)
      .eq("status", "published")
      .order("created_at", { ascending: false });
    publishedReviews = revs ?? [];
  }

  const aggRating = dbClinician?.rating ?? null;
  const reviewCount = dbClinician?.review_count ?? publishedReviews.length;

  return (
    <div className="max-w-screen-xl mx-auto px-6 py-6 grid gap-6" style={{ gridTemplateColumns: "1fr 320px", alignItems: "start" }}>
      {/* LEFT — profile content */}
      <div className="flex flex-col gap-4">
        {/* Hero card */}
        <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="h-24" style={{ background: `linear-gradient(135deg, var(--teal-700), var(--teal-500))` }} />
          <div className="px-6 pb-6">
            <div className="-mt-10 mb-3">
              <div className="w-20 h-20 rounded-full flex items-center justify-center font-serif text-3xl border-4" style={{ background: "var(--teal-200)", color: "var(--teal-700)", borderColor: "var(--surface)" }}>
                {clinician.initials}
              </div>
            </div>
            <h1 className="font-serif text-2xl font-normal mb-1" style={{ color: "var(--text-primary)" }}>{clinician.name}</h1>
            <p className="text-sm mb-3" style={{ color: "var(--text-muted)" }}>{clinician.credentials}</p>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-3 py-1 rounded-full border flex items-center gap-1" style={{ background: "#ECFDF5", color: "#065F46", borderColor: "#A7F3D0" }}>✓ Identity verified</span>
              <span className="text-xs px-3 py-1 rounded-full border flex items-center gap-1" style={{ background: "#ECFDF5", color: "#065F46", borderColor: "#A7F3D0" }}>✓ License verified</span>
              <span className="text-xs px-3 py-1 rounded-full border" style={{ background: "var(--teal-50)", color: "var(--teal-700)", borderColor: "var(--teal-200)" }}>📍 {clinician.location}</span>
              <span className="text-xs px-3 py-1 rounded-full border" style={{ background: "var(--saffron-light)", color: "#7A4F0A", borderColor: "var(--saffron)" }}>{clinician.ethnicity}</span>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="font-serif text-lg font-normal mb-3 pb-2 border-b" style={{ color: "var(--text-primary)", borderColor: "var(--border)" }}>About</h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{clinician.bio}</p>
        </div>

        {/* Languages */}
        <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="font-serif text-lg font-normal mb-3 pb-2 border-b" style={{ color: "var(--text-primary)", borderColor: "var(--border)" }}>Languages</h2>
          <div className="flex flex-wrap gap-2">
            {clinician.langs.map((l) => (
              <span key={l} className="text-sm px-3 py-1 rounded-full" style={{ background: "#EEF2FF", color: "#3730A3" }}>{l}</span>
            ))}
          </div>
        </div>

        {/* Specialties */}
        <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="font-serif text-lg font-normal mb-3 pb-2 border-b" style={{ color: "var(--text-primary)", borderColor: "var(--border)" }}>Specialties</h2>
          <div className="flex flex-wrap gap-2">
            {clinician.specs.map((s) => (
              <span key={s} className="text-sm px-3 py-1.5 rounded-lg" style={{ background: "var(--teal-50)", color: "var(--teal-700)" }}>{s}</span>
            ))}
          </div>
        </div>

        {/* Therapy types */}
        <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="font-serif text-lg font-normal mb-3 pb-2 border-b" style={{ color: "var(--text-primary)", borderColor: "var(--border)" }}>Therapy approaches</h2>
          <div className="flex flex-wrap gap-2">
            {clinician.therapyTypes.map((t) => (
              <span key={t} className="text-sm px-3 py-1.5 rounded-lg border" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>{t}</span>
            ))}
          </div>
        </div>

        {/* Reviews — live from DB */}
        <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="flex items-center justify-between mb-4 pb-2 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-serif text-lg font-normal" style={{ color: "var(--text-primary)" }}>
              Patient reviews
              {reviewCount > 0 && (
                <span className="font-sans text-sm font-normal ml-2" style={{ color: "var(--text-muted)" }}>
                  ({reviewCount} verified)
                </span>
              )}
            </h2>
            {aggRating !== null && reviewCount > 0 && (
              <div className="flex items-center gap-2">
                <span style={{ color: "var(--saffron)", fontSize: 18 }}>
                  {"★".repeat(Math.round(aggRating))}{"☆".repeat(5 - Math.round(aggRating))}
                </span>
                <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{aggRating.toFixed(1)}</span>
              </div>
            )}
          </div>

          {publishedReviews.length === 0 ? (
            <div className="text-center py-8" style={{ color: "var(--text-muted)" }}>
              <div className="text-sm">No reviews yet — be the first to share your experience.</div>
            </div>
          ) : (
            <div className="flex flex-col divide-y" style={{ "--tw-divide-opacity": 1 } as React.CSSProperties}>
              {publishedReviews.map((r) => {
                const masked = maskName(r.patient_name ?? "Anonymous");
                const initial = masked[0]?.toUpperCase() ?? "A";
                const dateStr = new Date(r.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" });
                return (
                  <div key={r.id} className="py-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>{initial}</div>
                      <div>
                        <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{masked}</div>
                        <div className="text-xs" style={{ color: "var(--saffron)" }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
                      </div>
                      <div className="ml-auto text-xs" style={{ color: "var(--text-muted)" }}>{dateStr}</div>
                    </div>
                    {r.body && (
                      <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{r.body}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* JSON-LD for AI discoverability */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Physician",
          "name": clinician.name,
          "description": clinician.bio,
          "medicalSpecialty": clinician.specs,
          "availableLanguage": clinician.langs,
          "address": { "@type": "PostalAddress", "addressLocality": "Kathmandu", "addressCountry": "NP" },
          "priceRange": clinician.fee,
          ...(aggRating !== null && reviewCount > 0 ? {
            "aggregateRating": { "@type": "AggregateRating", "ratingValue": aggRating, "reviewCount": reviewCount },
          } : {}),
        }) }} />
      </div>

      {/* RIGHT — booking panel + inquiry form */}
      <div className="flex flex-col gap-4" style={{ position: "sticky", top: 100 }}>
      <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="p-5 text-white" style={{ background: "var(--teal-700)" }}>
          <div className="font-serif text-2xl">{clinician.fee} <span className="text-sm font-sans opacity-70">/ {clinician.feePer}</span></div>
          <div className="text-xs mt-1 opacity-80 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: "#48BB78" }}></span>
            Accepting new patients · Online & in-person
          </div>
        </div>
        <div className="p-5 flex flex-col gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Session type</div>
            <select className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}>
              {clinician.formats.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>

          <div>
            <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Available slots this week</div>
            <div className="grid grid-cols-3 gap-2">
              {clinician.slots.map((s) => (
                <button key={s.day} disabled={!s.time}
                  className="border rounded-lg py-2 text-xs text-center transition-colors"
                  style={s.day === "Thu"
                    ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
                    : s.time
                    ? { borderColor: "var(--border)", color: "var(--text-secondary)", background: "var(--ground)" }
                    : { borderColor: "var(--border)", color: "var(--text-muted)", background: "var(--ground)", opacity: 0.4 }}>
                  <div>{s.day}</div>
                  <div>{s.time ?? "Full"}</div>
                </button>
              ))}
            </div>
          </div>

          <button className="w-full py-3 rounded-lg text-white font-medium text-sm" style={{ background: "var(--saffron)" }}>
            Request appointment
          </button>

          <div className="pt-3 border-t text-xs text-center" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
            <div className="mb-1">Share this profile</div>
            <div className="flex justify-center gap-3">
              <button style={{ color: "var(--teal-500)" }}>Copy link</button>
              <span>·</span>
              <button style={{ color: "var(--teal-500)" }}>WhatsApp</button>
            </div>
          </div>
        </div>
      </div>
      <InquiryForm clinicianId={clinician.initials} clinicianName={clinician.name} />
      </div>
    </div>
  );
}
