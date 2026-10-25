import Link from "next/link";
import ClinicianAvatar from "@/components/ClinicianAvatar";

type Row = {
  slug: string;
  full_name: string | null;
  clinician_type: string;
  city: string | null;
  country: string;
  photo_url: string | null;
};

export default function SimilarTherapists({
  clinicians,
  locationLabel,
}: {
  clinicians: Row[];
  locationLabel: string;
}) {
  if (clinicians.length === 0) return null;

  return (
    <div
      className="rounded-2xl border p-5 mt-4"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <h2 className="font-serif text-lg font-normal m-0 mb-3" style={{ color: "var(--text-primary)" }}>
        Other therapists{locationLabel ? ` in ${locationLabel}` : ""}
      </h2>
      <div className="flex flex-col gap-3">
        {clinicians.map((c) => {
          const type = c.clinician_type
            ? c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1)
            : "Therapist";
          const loc = [c.city, c.country].filter(Boolean).join(", ");
          return (
            <Link
              key={c.slug}
              href={`/therapists/${c.slug}`}
              className="flex gap-3 items-center no-underline rounded-xl p-2 -mx-2 hover:bg-black/[0.03]"
            >
              <ClinicianAvatar
                photoUrl={c.photo_url}
                name={c.full_name}
                slug={c.slug}
                size={200}
                className="w-12 h-12 rounded-lg object-cover border shrink-0"
                style={{ borderColor: "var(--border)" }}
              />
              <div className="min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {c.full_name ?? c.slug}
                </div>
                <div className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
                  {type}
                  {loc ? ` · ${loc}` : ""}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      <Link href="/search" className="inline-block text-sm font-medium mt-3 no-underline" style={{ color: "var(--link)" }}>
        Browse all therapists →
      </Link>
    </div>
  );
}
