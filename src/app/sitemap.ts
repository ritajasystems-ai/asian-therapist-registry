import { MetadataRoute } from "next";
import { COUNTRIES } from "@/lib/countries";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import { getAllNeighbourhoodParams } from "@/lib/neighbourhoods";
import { RESOURCES } from "@/lib/resources/manifest";
import { ALL_POSTS } from "./(main)/blog/posts";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://www.asiantherapist.app";
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/search`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/therapists`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/for-clinicians`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/verification`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${base}/resources`, lastModified: now, changeFrequency: "weekly", priority: 0.75 },
    { url: `${base}/practice-room`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
    ...RESOURCES.map((r) => ({
      url: `${base}/resources/${r.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    })),
    { url: `${base}/start`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Blog posts — clinician-facing guides carry higher priority because they
  // target commercial-intent queries from the clinicians we want to convert.
  const blogPages: MetadataRoute.Sitemap = ALL_POSTS.map((p) => ({
    url: `${base}/blog/${p.slug}`,
    lastModified: p.updated ? new Date(p.updated) : now,
    changeFrequency: "monthly" as const,
    priority: p.category === "For Clinicians" ? 0.8 : 0.6,
  }));

  const countryPages: MetadataRoute.Sitemap = COUNTRIES.map((c) => ({
    url: `${base}/therapists/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));


  // Verified clinician profiles — the pages we most want search engines
  // and AI crawlers to index. Degrades gracefully if the DB is unreachable.
  let clinicianPages: MetadataRoute.Sitemap = [];
  const cityPages: MetadataRoute.Sitemap = [];
  try {
    const sb = tryGetAdminSupabase();
    if (sb) {
      const { data } = await sb
        .from("clinicians")
        .select("slug, updated_at, city, country")
        .eq("verification_status", "verified")
        .is("deleted_at", null)
        .not("slug", "is", null);
      // City hubs that actually list a verified clinician. Empty hubs and the
      // neighbourhood pages are noindexed, so they stay out of the sitemap.
      const seen = new Set<string>();
      for (const n of getAllNeighbourhoodParams()) {
        const key = `${n.slug}/${n.city}`;
        if (seen.has(key)) continue;
        const cityName = n.city.replace(/-/g, " ").toLowerCase();
        if ((data ?? []).some((c) => (c.city ?? "").toLowerCase() === cityName)) {
          seen.add(key);
          cityPages.push({ url: `${base}/therapists/${key}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
        }
      }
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

  return [...staticPages, ...blogPages, ...countryPages, ...cityPages, ...clinicianPages];
}
