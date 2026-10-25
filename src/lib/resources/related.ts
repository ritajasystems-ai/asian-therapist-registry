import { getResourceBySlug, RESOURCES, type ResourceAsset } from "@/lib/resources/manifest";

function scoreRelated(current: ResourceAsset, other: ResourceAsset): number {
  if (other.slug === current.slug) return -1;
  let score = 0;
  if (other.category === current.category) score += 3;
  for (const tag of other.tags) {
    if (current.tags.includes(tag)) score += 1;
  }
  if (other.tier === current.tier) score += 1;
  return score;
}

export function getRelatedResources(slug: string, limit = 4): ResourceAsset[] {
  const current = getResourceBySlug(slug);
  if (!current) return [];

  if (current.relatedSlugs?.length) {
    const linked: ResourceAsset[] = [];
    for (const s of current.relatedSlugs) {
      const r = getResourceBySlug(s);
      if (r && r.slug !== slug) linked.push(r);
    }
    if (linked.length >= limit) return linked.slice(0, limit);
  }

  const ranked = RESOURCES.filter((r) => r.slug !== current.slug)
    .map((r) => ({ r, score: scoreRelated(current, r) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.r.title.localeCompare(b.r.title));

  const seen = new Set<string>();
  const out: ResourceAsset[] = [];

  for (const { r } of ranked) {
    if (seen.has(r.slug)) continue;
    seen.add(r.slug);
    out.push(r);
    if (out.length >= limit) break;
  }

  return out;
}
