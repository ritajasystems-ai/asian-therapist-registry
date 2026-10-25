import Link from "next/link";
import ClinicianAvatar from "@/components/ClinicianAvatar";

type SpotlightClinician = {
  slug: string;
  full_name: string | null;
  clinician_type: string;
  city: string | null;
  country: string;
  photo_url: string | null;
  subscription_tier: string;
};

export default function SearchSpotlight({ clinicians }: { clinicians: SpotlightClinician[] }) {
  const featured = clinicians.filter(
    (c) => c.subscription_tier === "featured" || c.subscription_tier === "professional",
  );
  if (featured.length === 0) return null;

  return (
    <section className="mb-6 md:col-span-3" aria-labelledby="search-spotlight-heading">
      <div className="flex items-baseline justify-between gap-3 mb-3 px-0.5">
        <h2 id="search-spotlight-heading" className="font-serif text-lg font-normal m-0" style={{ color: "var(--text-primary)" }}>
          Providers in the spotlight
        </h2>
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Verified · culturally matched
        </span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide snap-x snap-mandatory">
        {featured.slice(0, 8).map((c) => {
          const loc = [c.city, c.country].filter(Boolean).join(", ");
          const type = c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1);
          return (
            <Link
              key={c.slug}
              href={`/therapists/${c.slug}`}
              className="snap-start shrink-0 no-underline rounded-2xl border p-4 flex gap-3 min-w-[240px] max-w-[280px] transition-shadow hover:shadow-md"
              style={{
                background: "var(--surface)",
                borderColor: c.subscription_tier === "featured" ? "var(--saffron)" : "var(--border)",
              }}
            >
              <ClinicianAvatar
                photoUrl={c.photo_url}
                name={c.full_name}
                slug={c.slug}
                size={200}
                className="w-12 h-12 rounded-full object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {c.full_name ?? c.slug}
                </div>
                <div className="text-xs truncate mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  {type}
                  {loc ? ` · ${loc}` : ""}
                </div>
                {c.subscription_tier === "featured" && (
                  <div className="text-xs mt-1 font-medium" style={{ color: "var(--saffron)" }}>
                    Featured
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
