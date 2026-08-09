import { MetadataRoute } from "next";
import { COUNTRIES } from "@/lib/countries";
import { getAllNeighbourhoodParams } from "@/lib/neighbourhoods";
import { getAdminSupabase } from "@/lib/admin-auth";
import { ALL_POSTS } from "@/app/(main)/blog/posts";

const BASE = "https://asiantherapist.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/therapists`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/for-clinicians`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ...ALL_POSTS.map(p => ({
      url: `${BASE}/blog/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
  ];

  // Country pages
  const countryRoutes: MetadataRoute.Sitemap = COUNTRIES.map(c => ({
    url: `${BASE}/therapists/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // City pages
  const cityRoutes: MetadataRoute.Sitemap = COUNTRIES.flatMap(c =>
    c.major_cities.map(city => ({
      url: `${BASE}/therapists/${c.slug}/${city.toLowerCase().replace(/\s+/g, "-")}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }))
  );

  // Neighbourhood pages
  const neighbourhoodRoutes: MetadataRoute.Sitemap = getAllNeighbourhoodParams().map(n => ({
    url: `${BASE}/therapists/${n.country}/${n.city}/${n.neighbourhood}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  // Clinician profiles
  let clinicianRoutes: MetadataRoute.Sitemap = [];
  try {
    const sb = getAdminSupabase();
    const { data } = await sb
      .from("clinicians")
      .select("slug, updated_at")
      .eq("verification_status", "verified")
      .limit(2000);
    if (data) {
      clinicianRoutes = data.map(c => ({
        url: `${BASE}/therapists/${c.slug}`,
        lastModified: c.updated_at ? new Date(c.updated_at) : now,
        changeFrequency: "monthly" as const,
        priority: 0.85,
      }));
    }
  } catch {
    // Non-fatal — sitemap still works without DB clinicians
  }

  return [...staticRoutes, ...countryRoutes, ...cityRoutes, ...neighbourhoodRoutes, ...clinicianRoutes];
}
