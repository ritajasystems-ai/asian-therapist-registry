import Link from "next/link";
import { getAdminSupabase } from "@/lib/admin-auth";

async function getStats() {
  const admin = getAdminSupabase();
  const [{ count: clinicianCount }, { count: countryCount }] = await Promise.all([
    admin.from("clinicians").select("id", { count: "exact", head: true }).eq("verification_status", "verified"),
    admin.from("clinicians").select("countries_served", { count: "exact", head: true }),
  ]);
  return {
    clinicians: clinicianCount ?? 0,
  };
}

async function getFeatured() {
  const admin = getAdminSupabase();
  const { data } = await admin
    .from("clinicians")
    .select("full_name, clinician_type, slug, city, countries_served")
    .in("subscription_tier", ["featured", "professional"])
    .eq("verification_status", "verified")
    .limit(3);
  return data ?? [];
}

export default async function RightSidebar() {
  const [stats, featured] = await Promise.all([getStats(), getFeatured()]);

  const statCards = [
    { num: stats.clinicians > 0 ? stats.clinicians.toLocaleString() : "—", label: "Verified clinicians" },
    { num: "48", label: "Countries" },
    { num: "32", label: "Languages" },
  ];

  return (
    <aside className="flex flex-col gap-4">
      {/* Featured clinicians */}
      {featured.length > 0 && (
        <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-4 py-3 border-b font-serif text-sm" style={{ borderColor: "var(--border)", color: "var(--text-primary)" }}>
            🌟 Featured clinicians
          </div>
          <div className="px-4 py-2">
            {featured.map((c, i) => {
              const initials = (c.full_name ?? "?")
                .split(" ")
                .map((p: string) => p[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();
              const country = Array.isArray(c.countries_served) ? c.countries_served[0] : "";
              return (
                <div
                  key={c.slug}
                  className="flex items-center gap-3 py-3"
                  style={{ borderBottom: i < featured.length - 1 ? "1px solid var(--border)" : "none" }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-serif text-sm shrink-0"
                    style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>{c.full_name}</div>
                    <div className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                      {country}{c.clinician_type ? ` · ${c.clinician_type}` : ""}
                    </div>
                  </div>
                  <Link
                    href={`/therapists/${c.slug}`}
                    className="text-xs px-2.5 py-1 rounded-lg shrink-0 no-underline"
                    style={{ background: "var(--teal-50)", color: "var(--teal-700)" }}
                  >
                    View
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="px-4 py-3 border-b font-serif text-sm" style={{ borderColor: "var(--border)", color: "var(--text-primary)" }}>
          📊 Directory stats
        </div>
        <div className="p-4 grid grid-cols-3 gap-3">
          {statCards.map((s) => (
            <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: "var(--teal-50)" }}>
              <div className="font-serif text-xl tabular-nums" style={{ color: "var(--teal-700)" }}>{s.num}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Clinician promo */}
      <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, var(--teal-700), var(--teal-900))` }}>
        <h3 className="font-serif text-base font-normal mb-2">Are you a psychologist or psychiatrist?</h3>
        <p className="text-xs leading-relaxed mb-4" style={{ color: "rgba(255,255,255,0.7)" }}>
          List your practice on Asia&apos;s most trusted cultural mental health directory. Free to join.
        </p>
        <Link href="/signup/clinician" className="block w-full text-center text-sm font-medium text-white py-2.5 rounded-lg no-underline" style={{ background: "var(--saffron)" }}>
          List your practice →
        </Link>
      </div>
    </aside>
  );
}
