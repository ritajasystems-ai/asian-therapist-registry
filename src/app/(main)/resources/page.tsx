import Link from "next/link";
import type { Metadata } from "next";
import { resourcesHubJsonLd } from "@/lib/resources/seo";
import ResourceWorksheetPreview from "@/components/resources/ResourceWorksheetPreview";
import {
  CATEGORY_LABELS,
  RESOURCE_FORMAT_LABELS,
  RESOURCES,
  type ResourceCategory,
  type ResourceTier,
} from "@/lib/resources/manifest";

export const metadata: Metadata = {
  title: "Free Therapy Worksheets (CBT, DBT, Anxiety) | AsianTherapist",
  description:
    "57 free CBT, DBT, anxiety, depression, OCD and trauma worksheets, culturally adapted for Asian and diaspora clients. Read free online; print as PDF or Word.",
  alternates: { canonical: "/resources" },
};

const TIER_TABS: { id: ResourceTier | "all"; label: string }[] = [
  { id: "all", label: "All resources" },
  { id: "clinical", label: "Clinical handouts" },
  { id: "practice", label: "Practice operations" },
];

export default async function ResourcesHubPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const tier = (sp.tier === "clinical" || sp.tier === "practice" ? sp.tier : "all") as
    | ResourceTier
    | "all";
  const category = sp.category as ResourceCategory | undefined;
  const q = (sp.q ?? "").trim().toLowerCase();

  let items = [...RESOURCES];
  if (tier !== "all") items = items.filter((r) => r.tier === tier);
  if (category && category in CATEGORY_LABELS) items = items.filter((r) => r.category === category);
  if (q) {
    items = items.filter((r) => {
      const haystack = [
        r.title,
        r.excerpt,
        CATEGORY_LABELS[r.category],
        ...r.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  items.sort((a, b) => a.title.localeCompare(b.title));

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(resourcesHubJsonLd()) }} />
      <section style={{ background: "var(--teal-700)" }} className="py-16 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-medium tracking-widest uppercase mb-4" style={{ color: "rgba(255,255,255,0.65)" }}>
            Free for clinicians
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal text-white mb-4 leading-tight">
            Resource library
          </h1>
          <p className="text-lg leading-relaxed mb-8" style={{ color: "rgba(255,255,255,0.75)" }}>
            CBT, DBT, anxiety, depression, OCD, and phobia worksheets — plus private-practice templates.
            Every resource is available as <strong>Print / PDF / Word</strong>; free clinician account to download
            and save.
          </p>
          <Link
            href="/signup/clinician"
            className="inline-block px-8 py-3 rounded-lg text-sm font-medium no-underline"
            style={{ background: "var(--saffron)", color: "white" }}
          >
            List your practice free →
          </Link>
        </div>
      </section>

      <section className="py-10 px-6 max-w-screen-lg mx-auto">
        <form method="get" className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            type="search"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Search (e.g. DBT, OCD, exposure, depression)…"
            className="flex-1 px-4 py-2.5 rounded-lg border text-sm outline-none"
            style={{
              borderColor: "var(--border-strong)",
              background: "var(--surface)",
              color: "var(--text-primary)",
            }}
          />
          {tier !== "all" && <input type="hidden" name="tier" value={tier} />}
          {category && <input type="hidden" name="category" value={category} />}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg text-sm font-medium text-white"
            style={{ background: "var(--teal-700)" }}
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2 mb-6">
          {TIER_TABS.map((tab) => {
            const href =
              tab.id === "all"
                ? `/resources${q ? `?q=${encodeURIComponent(sp.q ?? "")}` : ""}`
                : `/resources?tier=${tab.id}${q ? `&q=${encodeURIComponent(sp.q ?? "")}` : ""}`;
            const active = tier === tab.id;
            return (
              <Link
                key={tab.id}
                href={href}
                className="text-sm px-4 py-1.5 rounded-full no-underline border"
                style={{
                  borderColor: active ? "var(--teal-700)" : "var(--border)",
                  background: active ? "var(--teal-50)" : "var(--surface)",
                  color: active ? "var(--on-accent-soft)" : "var(--text-secondary)",
                }}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 mb-10">
          <Link
            href={`/resources${tier !== "all" ? `?tier=${tier}` : ""}`}
            className="text-xs px-3 py-1 rounded-full no-underline"
            style={{
              background: !category ? "var(--teal-700)" : "var(--ground)",
              color: !category ? "white" : "var(--text-secondary)",
            }}
          >
            All topics
          </Link>
          {(Object.keys(CATEGORY_LABELS) as ResourceCategory[]).map((cat) => {
            const params = new URLSearchParams();
            if (tier !== "all") params.set("tier", tier);
            params.set("category", cat);
            if (sp.q) params.set("q", sp.q);
            const active = category === cat;
            return (
              <Link
                key={cat}
                href={`/resources?${params.toString()}`}
                className="text-xs px-3 py-1 rounded-full no-underline border"
                style={{
                  borderColor: "var(--border)",
                  background: active ? "var(--teal-50)" : "var(--surface)",
                  color: active ? "var(--teal-800)" : "var(--text-secondary)",
                }}
              >
                {CATEGORY_LABELS[cat]}
              </Link>
            );
          })}
        </div>

        <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
          {items.length} resource{items.length === 1 ? "" : "s"} · Formats: {RESOURCE_FORMAT_LABELS.join(" · ")} · Free
          account to download
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((r) => (
            <Link
              key={r.slug}
              href={`/resources/${r.slug}`}
              className="rounded-2xl border p-5 no-underline block transition-shadow hover:shadow-md"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            >
              <div className="flex gap-4">
                <ResourceWorksheetPreview
                  title={r.title}
                  categoryLabel={CATEGORY_LABELS[r.category]}
                  pageCount={r.pageCount}
                  seed={r.slug}
                  compact
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ background: "var(--teal-50)", color: "var(--teal-800)" }}
                    >
                      {CATEGORY_LABELS[r.category]}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ background: "var(--ground)", color: "var(--text-muted)" }}
                    >
                      {r.publicFullView ? "Preview free · print with account" : "Preview on detail · print with account"}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-normal mb-2" style={{ color: "var(--text-primary)" }}>
                    {r.title}
                  </h2>
                  <p className="text-sm leading-relaxed m-0" style={{ color: "var(--text-secondary)" }}>
                    {r.excerpt}
                  </p>
                  <p
                    className="text-xs mt-3 m-0 flex flex-wrap gap-2 items-center"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <span>
                      {r.pageCount} page{r.pageCount === 1 ? "" : "s"} · {r.languages.join(", ")}
                    </span>
                    <span className="opacity-80">· {RESOURCE_FORMAT_LABELS.join(" · ")}</span>
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {items.length === 0 && (
          <p className="text-center py-12 text-sm" style={{ color: "var(--text-muted)" }}>
            No resources match your filters.{" "}
            <Link href="/resources" className="underline" style={{ color: "var(--link)" }}>
              Clear filters
            </Link>
          </p>
        )}
      </section>

      <section className="py-12 px-6 text-center" style={{ background: "var(--ground)" }}>
        <p className="text-sm max-w-lg mx-auto mb-4" style={{ color: "var(--text-muted)" }}>
          More CBT and DBT sheets added regularly. Create a free clinician account to print or download PDF and Word
          files; practice templates also require sign-in to view on screen.
        </p>
        <Link href="/practice-room" className="text-sm font-medium no-underline" style={{ color: "var(--link)" }}>
          Join The Practice Room →
        </Link>
      </section>
    </main>
  );
}
