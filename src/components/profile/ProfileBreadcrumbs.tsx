import Link from "next/link";
import { COUNTRIES } from "@/lib/countries";
import { cityPathSegment } from "@/lib/profile-routes";

function countrySlugForName(country: string | null): string | null {
  if (!country) return null;
  const found = COUNTRIES.find((c) => c.country.toLowerCase() === country.toLowerCase());
  return found?.slug ?? null;
}

export default function ProfileBreadcrumbs({
  fullName,
  city,
  country,
}: {
  fullName: string;
  city: string | null;
  country: string | null;
}) {
  const countrySlug = countrySlugForName(country);
  const citySlug = city ? cityPathSegment(city) : null;

  const crumbs: { label: string; href?: string }[] = [{ label: "Therapists", href: "/therapists" }];
  if (countrySlug && country) {
    crumbs.push({ label: country, href: `/therapists/${countrySlug}` });
  }
  if (countrySlug && citySlug && city) {
    crumbs.push({ label: city, href: `/therapists/${countrySlug}/${citySlug}` });
  }
  crumbs.push({ label: fullName });

  return (
    <nav aria-label="Breadcrumb" className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
      <ol className="flex flex-wrap items-center gap-1.5 list-none m-0 p-0">
        {crumbs.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden style={{ opacity: 0.45 }}>/</span>}
            {c.href ? (
              <Link href={c.href} className="no-underline hover:underline" style={{ color: "var(--link)" }}>
                {c.label}
              </Link>
            ) : (
              <span style={{ color: "var(--text-primary)" }}>{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
