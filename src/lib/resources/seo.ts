import { CATEGORY_LABELS, RESOURCES, type ResourceAsset } from "@/lib/resources/manifest";

const SITE = "https://www.asiantherapist.app";
const BRAND = " | AsianTherapist";

/** Search-style title: "<name>: Free Worksheet | AsianTherapist", trimmed to ~60 chars. */
export function resourceSeoTitle(r: ResourceAsset): string {
  const hasKind = /worksheet|log|guide|template|checklist|plan|form|handout/i.test(r.title);
  const suffix = r.tier === "practice" ? "Free Template" : hasKind ? "Free PDF" : "Free Worksheet";
  const full = `${r.title}: ${suffix}${BRAND}`;
  if (full.length <= 60) return full;
  const noBrand = `${r.title}: ${suffix}`;
  return noBrand.length <= 60 ? noBrand : r.title;
}

/** 120-160 char description built from the excerpt plus what the visitor gets. */
export function resourceSeoDescription(r: ResourceAsset): string {
  const kind = r.tier === "practice" ? "template" : "worksheet";
  const base = r.excerpt.trim().replace(/\.?$/, ".");
  const add = ` Free printable ${kind} (PDF and Word) with when-to-use notes, for clients and therapists.`;
  const short = ` Free printable ${kind}, PDF and Word.`;
  for (const t of [base + add, base + short]) if (t.length <= 160) return t;
  return base.length <= 160 ? base : `${base.slice(0, 157).trimEnd()}...`;
}

export function resourceJsonLd(r: ResourceAsset, whenToUse?: string) {
  const url = `${SITE}/resources/${r.slug}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      "@id": url,
      name: r.title,
      headline: r.title,
      description: whenToUse ? `${r.excerpt} When to use: ${whenToUse}` : r.excerpt,
      url,
      isAccessibleForFree: true,
      learningResourceType: r.tier === "practice" ? "Template" : "Worksheet",
      educationalUse: r.tier === "practice" ? "Practice administration" : "Therapy homework and psychoeducation",
      about: CATEGORY_LABELS[r.category],
      keywords: r.tags.join(", "),
      inLanguage: r.languages.length ? r.languages : ["en"],
      dateModified: r.updatedAt,
      audience: {
        "@type": "Audience",
        audienceType:
          r.audience === "clinician" ? "Therapists and psychologists" : r.audience === "client" ? "Clients" : "Clients and therapists",
      },
      publisher: { "@type": "Organization", name: "AsianTherapist", url: SITE },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Resources", item: `${SITE}/resources` },
        { "@type": "ListItem", position: 2, name: r.title, item: url },
      ],
    },
  ];
}

export function resourcesHubJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free therapy worksheets and practice tools",
    url: `${SITE}/resources`,
    isAccessibleForFree: true,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: RESOURCES.length,
      itemListElement: RESOURCES.map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE}/resources/${r.slug}`,
        name: r.title,
      })),
    },
  };
}

/** Worksheets whose tags or category words appear in the given text (e.g. a blog post). */
export function resourcesForText(text: string, limit = 3): ResourceAsset[] {
  const hay = ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
  const scored = RESOURCES.filter((r) => r.tier === "clinical")
    .map((r) => {
      const words = [...r.tags, r.category.replace(/-/g, " ")].map((t) => t.toLowerCase());
      const score = words.filter((w) => w.length > 2 && hay.includes(` ${w} `)).length;
      return { r, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.r);
}
