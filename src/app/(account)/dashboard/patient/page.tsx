import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function PatientDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login/patient");

  const { data: profile } = await supabase
    .from("profiles")
    .select("account_type, full_name, email")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login/patient");
  if (profile.account_type === "clinician") redirect("/dashboard/clinician");

  return (
    <div className="max-w-screen-lg mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl font-normal" style={{ color: "var(--text-primary)" }}>Welcome back, {profile.full_name || "there"}</h1>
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
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              No appointments yet. Reach out to a clinician from their profile to get started — they&apos;ll follow up by email.
            </p>
          </div>

          {/* Saved clinicians */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-normal" style={{ color: "var(--text-primary)" }}>Saved therapists</h2>
              <Link href="/search" className="text-xs no-underline" style={{ color: "var(--teal-500)" }}>Browse more →</Link>
            </div>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              You haven&apos;t saved any therapists yet.
            </p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h3 className="font-serif text-base font-normal mb-4" style={{ color: "var(--text-primary)" }}>Your profile</h3>
            <div className="flex flex-col gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              <div className="flex justify-between"><span>Name</span><span style={{ color: "var(--text-primary)" }}>{profile.full_name || "—"}</span></div>
              <div className="flex justify-between"><span>Email</span><span style={{ color: "var(--text-primary)" }}>{profile.email || user.email}</span></div>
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
