import { COUNTRIES } from "@/lib/countries";
import { cityPathSegment } from "@/lib/profile-routes";

function countrySlugForName(country: string | null): string | null {
  if (!country) return null;
  const found = COUNTRIES.find((c) => c.country.toLowerCase() === country.toLowerCase());
  return found?.slug ?? null;
}

/** Schema.org BreadcrumbList for a clinician profile (matches ProfileBreadcrumbs UI). */
export function clinicianProfileBreadcrumbJsonLd(
  baseUrl: string,
  {
    slug,
    fullName,
    city,
    country,
  }: {
    slug: string;
    fullName: string;
    city: string | null;
    country: string | null;
  },
) {
  const countrySlug = countrySlugForName(country);
  const citySlug = city ? cityPathSegment(city) : null;

  const elements: { name: string; item: string }[] = [
    { name: "Therapists", item: `${baseUrl}/therapists` },
  ];
  if (countrySlug && country) {
    elements.push({ name: country, item: `${baseUrl}/therapists/${countrySlug}` });
  }
  if (countrySlug && citySlug && city) {
    elements.push({ name: city, item: `${baseUrl}/therapists/${countrySlug}/${citySlug}` });
  }
  elements.push({ name: fullName, item: `${baseUrl}/therapists/${slug}` });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: elements.map((el, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: el.name,
      item: el.item,
    })),
  };
}
