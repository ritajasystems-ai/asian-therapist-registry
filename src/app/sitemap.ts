import { MetadataRoute } from "next";
import { COUNTRIES } from "@/lib/countries";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import { getAllNeighbourhoodParams } from "@/lib/neighbourhoods";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://www.asiantherapist.app";
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/search`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/therapists`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/for-clinicians`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/signup`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/signup/clinician`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const countryPages: MetadataRoute.Sitemap = COUNTRIES.map((c) => ({
    url: `${base}/therapists/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // Hyperlocal neighbourhood pages — high-intent local SEO targets
  const neighbourhoodPages: MetadataRoute.Sitemap = getAllNeighbourhoodParams().map((n) => ({
    url: `${base}/therapists/${n.slug}/${n.city}/${n.neighbourhood}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // Verified clinician profiles — the pages we most want search engines
  // and AI crawlers to index. Degrades gracefully if the DB is unreachable.
  let clinicianPages: MetadataRoute.Sitemap = [];
  try {
    const sb = tryGetAdminSupabase();
    if (sb) {
      const { data } = await sb
        .from("clinicians")
        .select("slug, updated_at")
        .eq("verification_status", "verified")
        .not("slug", "is", null);
      clinicianPages = (data ?? []).map((c) => ({
        url: `${base}/therapists/${c.slug}`,
        lastModified: c.updated_at ? new Date(c.updated_at) : now,
        changeFrequency: "weekly" as const,
        priority: 0.9,
      }));
    }
  } catch {
    // sitemap must never fail the build — ship without profile URLs
  }

  return [...staticPages, ...countryPages, ...neighbourhoodPages, ...clinicianPages];
}
