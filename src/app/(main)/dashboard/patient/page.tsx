import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const saved = [
  { initials: "RP", name: "Dr. Riya Pradhan", title: "Clinical Psychologist · Kathmandu & Online", rating: 4.9, accepting: true },
  { initials: "SA", name: "Dr. Sunita Acharya", title: "Psychiatrist · London & Online", rating: 4.7, accepting: true },
];
const appointments = [
  { initials: "RP", name: "Dr. Riya Pradhan", date: "Thu 7 Aug 2026", time: "3:00 PM", format: "Online video", status: "upcoming" },
  { initials: "RP", name: "Dr. Riya Pradhan", date: "Mon 21 Jul 2026", time: "3:00 PM", format: "Online video", status: "completed" },
];

export default async function PatientDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("account_type")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");
  if (profile.account_type === "clinician") redirect("/dashboard/clinician");

  return (
    <div className="max-w-screen-lg mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl font-normal" style={{ color: "var(--text-primary)" }}>Welcome back</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Your mental health journey</p>
        </div>
        <Link href="/search" className="px-4 py-2 rounded-lg text-white text-sm font-medium no-underline" style={{ background: "var(--teal-700)" }}>
          Find a therapist
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main content */}
        <div className="col-span-2 flex flex-col gap-5">

          {/* Appointments */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h2 className="font-serif text-lg font-normal mb-4" style={{ color: "var(--text-primary)" }}>Appointments</h2>
            <div className="flex flex-col gap-3">
              {appointments.map((a, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl" style={{ background: "var(--ground)" }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-serif text-sm shrink-0" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>{a.initials}</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{a.name}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>{a.date} · {a.time} · {a.format}</div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium"
                    style={a.status === "upcoming"
                      ? { background: "#ECFDF5", color: "#065F46" }
                      : { background: "var(--teal-50)", color: "var(--text-muted)" }}>
                    {a.status === "upcoming" ? "Upcoming" : "Completed"}
                  </span>
                  {a.status === "completed" && (
                    <button className="text-xs px-3 py-1 rounded-lg border" style={{ borderColor: "var(--teal-200)", color: "var(--teal-700)" }}>Leave review</button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Saved clinicians */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-normal" style={{ color: "var(--text-primary)" }}>Saved therapists</h2>
              <Link href="/search" className="text-xs no-underline" style={{ color: "var(--teal-500)" }}>Browse more →</Link>
            </div>
            <div className="flex flex-col gap-3">
              {saved.map((s) => (
                <div key={s.name} className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: "var(--border)" }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-serif text-sm shrink-0" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>{s.initials}</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{s.name}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>{s.title}</div>
                  </div>
                  <div className="text-xs" style={{ color: "var(--saffron)" }}>★ {s.rating}</div>
                  <Link href="/therapists/dr-riya-pradhan" className="text-xs px-3 py-1.5 rounded-lg text-white no-underline" style={{ background: "var(--teal-700)" }}>Book</Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h3 className="font-serif text-base font-normal mb-4" style={{ color: "var(--text-primary)" }}>Your profile</h3>
            <div className="flex flex-col gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              <div className="flex justify-between"><span>Name</span><span style={{ color: "var(--text-primary)" }}>Anon Patient</span></div>
              <div className="flex justify-between"><span>Preferences</span><span style={{ color: "var(--teal-500)" }}>Edit</span></div>
              <div className="flex justify-between"><span>Language</span><span style={{ color: "var(--text-primary)" }}>Nepali, English</span></div>
              <div className="flex justify-between"><span>Format</span><span style={{ color: "var(--text-primary)" }}>Online</span></div>
            </div>
          </div>

          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h3 className="font-serif text-base font-normal mb-3" style={{ color: "var(--text-primary)" }}>Crisis resources</h3>
            <p className="text-xs leading-relaxed mb-3" style={{ color: "var(--text-muted)" }}>If you are in immediate danger, please contact emergency services.</p>
            <a href="tel:1166" className="block text-sm font-medium no-underline" style={{ color: "var(--teal-500)" }}>Nepal: 1166 (mental health helpline)</a>
            <a href="tel:116" className="block text-sm font-medium mt-1 no-underline" style={{ color: "var(--teal-500)" }}>UK: 116 123 (Samaritans)</a>
          </div>
        </div>
      </div>
    </div>
  );
}
