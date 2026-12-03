import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { canAccessClinicianResources } from "@/lib/resources/clinician-access";
import ResourceDownloadActions from "@/components/resources/ResourceDownloadActions";
import { ResourcePreviewProvider } from "@/components/resources/ResourcePreviewProvider";
import ResourcePreviewThumbnail from "@/components/resources/ResourcePreviewThumbnail";
import { ResourceWorksheetSheet } from "@/components/resources/ResourceWorksheetSheet";
import { ResourceBody } from "@/lib/resources/content";
import {
  CATEGORY_LABELS,
  RESOURCES,
  getResourceBySlug,
  resourceNeedsAuthToView,
} from "@/lib/resources/manifest";
import { getRelatedResources } from "@/lib/resources/related";
import { RESOURCE_USAGE } from "@/lib/resources/usage";
import { resourceJsonLd, resourceSeoDescription, resourceSeoTitle } from "@/lib/resources/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return RESOURCES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = getResourceBySlug(slug);
  if (!r) return { title: "Resource — AsianTherapist" };
  const title = resourceSeoTitle(r);
  const description = resourceSeoDescription(r);
  return {
    title,
    description,
    alternates: { canonical: `/resources/${r.slug}` },
    openGraph: { title, description, url: `/resources/${r.slug}`, type: "article" },
  };
}

export default async function ResourceDetailPage({ params }: Props) {
  const { slug } = await params;
  const resource = getResourceBySlug(slug);
  if (!resource) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isLoggedIn = Boolean(user?.email);
  const canDownload = await canAccessClinicianResources(user?.email);
  const needsAuthToView = resourceNeedsAuthToView(resource);
  const showFullPrintable = canDownload;
  const showGuestFullRead = !canDownload && Boolean(resource.publicFullView);
  const showClippedPreview =
    !canDownload && !showGuestFullRead && resource.tier === "clinical" && !needsAuthToView;
  const related = getRelatedResources(slug);
  const previewEnabled = !canDownload;
  const previewContent = (
    <>
      <div className="mb-4 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="font-serif text-lg" style={{ color: "var(--link)" }}>
          AsianTherapist
        </div>
        <div className="text-xs" style={{ color: "var(--text-muted)" }}>
          www.asiantherapist.app/resources/{resource.slug}
        </div>
      </div>
      <ResourceBody slug={resource.slug} />
    </>
  );

  return (
    <ResourcePreviewProvider
      slug={slug}
      title={resource.title}
      canDownload={canDownload}
      previewEnabled={previewEnabled}
      previewContent={previewContent}
    >
    <main className="max-w-4xl mx-auto px-6 py-10 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(resourceJsonLd(resource, RESOURCE_USAGE[slug]?.whenToUse)) }}
      />
      <Link href="/resources" className="resource-no-print text-sm no-underline mb-6 inline-block" style={{ color: "var(--link)" }}>
        ← All resources
      </Link>

      <div className="flex flex-wrap gap-2 mb-3">
        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--teal-50)", color: "var(--teal-800)" }}>
          {CATEGORY_LABELS[resource.category]}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--ground)", color: "var(--text-muted)" }}>
          {resource.tier === "clinical" ? "Clinical handout" : "Practice template"}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--ground)", color: "var(--text-muted)" }}>
          Print · PDF · Word
        </span>
      </div>

      <h1 className="font-serif text-3xl font-normal mb-3" style={{ color: "var(--text-primary)" }}>
        {resource.title}
      </h1>
      <p className="text-base leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
        {resource.excerpt}
      </p>

      {RESOURCE_USAGE[slug] && (
        <div
          className="rounded-xl p-4 mb-6 text-sm leading-relaxed"
          style={{ background: "var(--teal-50)", color: "var(--text-secondary)" }}
        >
          <p>
            <strong style={{ color: "var(--teal-800)" }}>When to use:</strong> {RESOURCE_USAGE[slug].whenToUse}
          </p>
          {RESOURCE_USAGE[slug].clinicianTip && (
            <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
              <strong>Clinician tip:</strong> {RESOURCE_USAGE[slug].clinicianTip}
            </p>
          )}
        </div>
      )}

      {!canDownload && (
        <div className="mb-8 resource-no-print grid grid-cols-1 md:grid-cols-[1fr_min(280px,38%)] gap-6 items-start">
          <p className="text-sm leading-relaxed m-0" style={{ color: "var(--text-secondary)" }}>
            {resource.excerpt} Use the worksheet in session or as homework. Preview the layout on the right — tap
            it or choose <strong>View full preview</strong> below for the complete on-screen version.
          </p>
          <ResourcePreviewThumbnail
            title={resource.title}
            categoryLabel={CATEGORY_LABELS[resource.category]}
            pageCount={resource.pageCount}
            seed={resource.slug}
            canDownload={canDownload}
          />
        </div>
      )}

      <div className="mb-8 resource-no-print">
        <ResourceDownloadActions
          slug={slug}
          canDownload={canDownload}
          isLoggedIn={isLoggedIn}
          pdfPath={resource.pdfPath}
          docxPath={resource.docxPath}
        />
      </div>

      {showFullPrintable ? (
        <article
          id="resource-print-area"
          className="resource-worksheet-sheet resource-worksheet-paper p-6 md:p-8 mb-8 print:border-0 print:p-0 print:shadow-none"
        >
          <div className="mb-6 pb-4 border-b resource-no-print" style={{ borderColor: "var(--border)" }}>
            <div className="font-serif text-lg" style={{ color: "var(--link)" }}>
              AsianTherapist
            </div>
            <div className="text-xs" style={{ color: "var(--text-muted)" }}>
              www.asiantherapist.app/resources/{resource.slug}
            </div>
          </div>
          <ResourceBody slug={resource.slug} />
        </article>
      ) : showGuestFullRead ? (
        <article className="resource-worksheet-sheet resource-worksheet-paper p-6 md:p-8 mb-8 resource-guest-read">
          <div className="mb-6 pb-4 border-b resource-no-print" style={{ borderColor: "var(--border)" }}>
            <div className="font-serif text-lg" style={{ color: "var(--link)" }}>
              AsianTherapist
            </div>
            <p className="text-xs mt-1 m-0" style={{ color: "var(--text-muted)" }}>
              Free to read · use the buttons above to create a clinician account and print or save.
            </p>
          </div>
          <ResourceBody slug={resource.slug} />
        </article>
      ) : showClippedPreview ? (
        <div className="mb-8 resource-no-print">
          <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>
            Worksheet preview (scroll inside) — print and download require a free clinician account below.
          </p>
          <div className="resource-preview-clip-sheet resource-worksheet-viewer p-0 sm:p-0">
            <ResourceWorksheetSheet className="resource-worksheet-paper border-0 shadow-none p-6 md:p-8">
              <ResourceBody slug={resource.slug} />
            </ResourceWorksheetSheet>
          </div>
        </div>
      ) : (
        <div
          className="rounded-2xl border p-8 mb-8 text-center resource-no-print"
          style={{ borderColor: "var(--border)", background: "var(--ground)" }}
        >
          <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
            Use <strong>Preview worksheet</strong> above to read on screen. Create a free clinician account to print or
            download{resource.tier === "practice" ? " this practice template" : ""}.
          </p>
          <Link
            href={`/signup/clinician?next=${encodeURIComponent(`/resources/${slug}`)}`}
            className="inline-block px-6 py-3 rounded-lg text-sm font-medium text-white no-underline"
            style={{ background: "var(--saffron)" }}
          >
            Create free account
          </Link>
        </div>
      )}

      {related.length > 0 && (
        <section className="resource-no-print mb-8">
          <h2 className="font-serif text-xl font-normal mb-4" style={{ color: "var(--text-primary)" }}>
            Related resources
          </h2>
          <ul className="space-y-3 list-none m-0 p-0">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/resources/${r.slug}`}
                  className="block rounded-xl border p-4 no-underline hover:shadow-sm transition-shadow"
                  style={{ borderColor: "var(--border)", background: "var(--surface)" }}
                >
                  <span className="text-xs" style={{ color: "var(--teal-800)" }}>
                    {CATEGORY_LABELS[r.category]}
                  </span>
                  <span className="block font-medium text-sm mt-1" style={{ color: "var(--text-primary)" }}>
                    {r.title}
                  </span>
                  <span className="block text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                    {r.excerpt}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div
        className="rounded-xl p-4 text-xs leading-relaxed mb-8"
        style={{ background: "var(--ground)", color: "var(--text-muted)" }}
      >
        <strong style={{ color: "var(--text-secondary)" }}>Disclaimer:</strong> For professional use in
        your practice only. Not emergency care. Not legal or medical advice. Customize templates for your
        jurisdiction and ethics code. You may use with clients; do not resell or republish as your own
        product without permission.
      </div>

      <div className="resource-no-print flex flex-wrap gap-4">
        <Link
          href="/signup/clinician"
          className="px-6 py-3 rounded-lg text-sm font-medium text-white no-underline"
          style={{ background: "var(--saffron)" }}
        >
          List your practice free
        </Link>
        <Link
          href="/resources"
          className="px-6 py-3 rounded-lg text-sm font-medium no-underline border"
          style={{ borderColor: "var(--border)", color: "var(--link)" }}
        >
          Browse more resources
        </Link>
      </div>
    </main>
    </ResourcePreviewProvider>
  );
}
