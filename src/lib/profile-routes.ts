import { COUNTRY_BY_SLUG } from "@/lib/countries";

/** Public clinician profile (not country hub) — e.g. /therapists/riya-pradhan */
export function isClinicianProfilePath(pathname: string | null): boolean {
  if (!pathname) return false;
  const m = pathname.match(/^\/therapists\/([^/]+)$/);
  if (!m) return false;
  return !(m[1] in COUNTRY_BY_SLUG);
}

export function cityPathSegment(city: string): string {
  return city.trim().toLowerCase().replace(/\s+/g, "-");
}
