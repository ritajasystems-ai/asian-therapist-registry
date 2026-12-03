import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { resourcesForText } from "@/lib/resources/seo";
import { ALL_POSTS, getSeriesNeighbours, postIsoDate, FIRST_PRACTICE_SERIES } from "../posts";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return ALL_POSTS.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = ALL_POSTS.find(p => p.slug === slug);
  if (!post) return { title: "AsianTherapist" };
  const meta = pageMetadata({
    title: `${post.title} | AsianTherapist Blog`,
    description: post.excerpt,
    pathname: `/blog/${post.slug}`,
  });
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: postIsoDate(post),
      ...(post.updated ? { modifiedTime: post.updated } : {}),
      section: post.category,
    },
  };
}

const isClinicianPost = (category: string) => category === "For Clinicians";

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = ALL_POSTS.find(p => p.slug === slug);
  if (!post) notFound();

  const clinician = isClinicianPost(post.category);
  const others = ALL_POSTS.filter(
    p => p.slug !== slug && (clinician ? p.category === "For Clinicians" : p.category !== "For Clinicians"),
  ).slice(0, 3);
  const { prev, next, total } = getSeriesNeighbours(post);
  const inSeries = total > 0;

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "40px 24px 80px" }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: "#718096", marginBottom: 24, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/blog" style={{ color: "#2E7D8E", textDecoration: "none" }}>Blog</Link>
        <span>›</span>
        {inSeries && (
          <>
            <Link href={`/blog/${FIRST_PRACTICE_SERIES.pillarSlug}`} style={{ color: "#2E7D8E", textDecoration: "none" }}>
              The First Practice
            </Link>
            <span>›</span>
          </>
        )}
        <span>{post.category}</span>
      </div>

      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#718096", marginBottom: 12 }}>
          {post.category} · {post.readMin} min read · {post.date}
        </div>
        {inSeries && (
          <div style={{ fontSize: 12, fontWeight: 600, color: "#E8A04A", marginBottom: 10 }}>
            {post.seriesOrder === 0 ? "Series guide · Start here" : `Part ${post.seriesOrder} of ${total}`}
          </div>
        )}
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 30, fontWeight: 400, color: "#1B4F5C", margin: "0 0 14px", lineHeight: 1.25 }}>
          {post.title}
        </h1>
        <p style={{ fontSize: 16, color: "#4A5568", lineHeight: 1.7, margin: "0 0 18px", fontStyle: "italic" }}>
          {post.excerpt}
        </p>
        {/* Byline */}
        <div style={{ fontSize: 13, color: "#4A5568" }}>
          By the <strong style={{ color: "#1B4F5C" }}>AsianTherapist team</strong> — written and reviewed under the direction of a practicing Asian psychologist
          {clinician && (
            <div style={{ marginTop: 6, fontSize: 12, color: "#718096" }}>
              Checked against current registration and practice guidance, October 2026. Registration rules change — confirm with your registering body before acting.
            </div>
          )}
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: "2px solid #1B4F5C", width: 40, marginBottom: 32, opacity: 0.4 }} />

      {/* JSON-LD BlogPosting (+ FAQPage) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            datePublished: postIsoDate(post),
            ...(post.updated ? { dateModified: post.updated } : {}),
            author: {
              "@type": "Organization",
              name: "AsianTherapist",
              description: "Content written and reviewed under the direction of a practicing Asian psychologist",
              url: "https://www.asiantherapist.app/about",
            },
            publisher: { "@type": "Organization", name: "AsianTherapist", url: "https://www.asiantherapist.app" },
            url: `https://www.asiantherapist.app/blog/${post.slug}`,
            mainEntityOfPage: `https://www.asiantherapist.app/blog/${post.slug}`,
            ...(inSeries
              ? {
                  isPartOf: {
                    "@type": "CreativeWorkSeries",
                    name: FIRST_PRACTICE_SERIES.name,
                    url: `https://www.asiantherapist.app/blog/${FIRST_PRACTICE_SERIES.pillarSlug}`,
                  },
                }
              : {}),
          }),
        }}
      />
      {post.faq && post.faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: post.faq.map(f => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            }),
          }}
        />
      )}

      {/* Content */}
      <div
        className="blog-content"
        style={{ fontSize: 16, lineHeight: 1.8, color: "#2D3748" }}
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* FAQ */}
      {post.faq && post.faq.length > 0 && (
        <div style={{ marginTop: 44 }}>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 22, fontWeight: 400, color: "#1B4F5C", margin: "0 0 18px" }}>
            Common questions
          </h2>
          {post.faq.map(f => (
            <div key={f.q} style={{ borderTop: "1px solid #E2E8F0", padding: "16px 0" }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#1B4F5C", marginBottom: 6 }}>{f.q}</div>
              <p style={{ fontSize: 14, color: "#4A5568", lineHeight: 1.7, margin: 0 }}>{f.a}</p>
            </div>
          ))}
        </div>
      )}

      {/* CTA */}
      {clinician ? (
        <div style={{ margin: "48px 0", background: "#1B4F5C", borderRadius: 14, padding: "28px 24px" }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#E8A04A", marginBottom: 10 }}>
            For clinicians
          </div>
          <div style={{ fontSize: 20, fontFamily: "Georgia, serif", color: "#fff", marginBottom: 8 }}>
            Be findable by the patients who need you
          </div>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.78)", lineHeight: 1.65, margin: "0 0 18px" }}>
            A free, manually verified listing on AsianTherapist puts you in front of patients searching by language, ethnicity, and city. No listing fee, no commission on your sessions.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/signup/clinician" style={{ display: "inline-block", padding: "10px 20px", background: "#E8A04A", color: "#1B4F5C", borderRadius: 8, fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
              Create your free listing →
            </Link>
            <Link href="/verification" style={{ display: "inline-block", padding: "10px 20px", border: "1px solid rgba(255,255,255,0.35)", color: "#fff", borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: "none" }}>
              How verification works
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ margin: "48px 0", background: "#F8F5F0", border: "1px solid #E2E8F0", borderRadius: 14, padding: "24px 20px" }}>
          <div style={{ fontSize: 18, fontFamily: "Georgia, serif", color: "#1B4F5C", marginBottom: 8 }}>
            Find a therapist who gets it
          </div>
          <p style={{ fontSize: 14, color: "#4A5568", lineHeight: 1.65, margin: "0 0 16px" }}>
            Browse verified psychologists and therapists across Asia and the diaspora. Every clinician is manually verified.
          </p>
          <Link href="/therapists" style={{ display: "inline-block", padding: "10px 20px", background: "#1B4F5C", color: "#fff", borderRadius: 8, fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
            Browse therapists →
          </Link>
        </div>
      )}

      {/* Series navigation */}
      {inSeries && (prev || next) && (
        <div style={{ borderTop: "1px solid #E2E8F0", borderBottom: "1px solid #E2E8F0", padding: "20px 0", marginBottom: 36, display: "grid", gap: 12 }}>
          {prev && (
            <Link href={`/blog/${prev.slug}`} style={{ textDecoration: "none" }}>
              <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#718096", marginBottom: 3 }}>
                ← {prev.seriesOrder === 0 ? "Series guide" : "Previous part"}
              </div>
              <div style={{ fontSize: 15, fontFamily: "Georgia, serif", color: "#1B4F5C", lineHeight: 1.3 }}>{prev.title}</div>
            </Link>
          )}
          {next && (
            <Link href={`/blog/${next.slug}`} style={{ textDecoration: "none", textAlign: "right" }}>
              <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#718096", marginBottom: 3 }}>
                Next part →
              </div>
              <div style={{ fontSize: 15, fontFamily: "Georgia, serif", color: "#1B4F5C", lineHeight: 1.3 }}>{next.title}</div>
            </Link>
          )}
          <Link href={`/blog/${FIRST_PRACTICE_SERIES.pillarSlug}`} style={{ fontSize: 12, color: "#2E7D8E", textDecoration: "none" }}>
            View the full series guide
          </Link>
        </div>
      )}

      {/* Free worksheets matched to this post's topic */}
      {(() => {
        const sheets = resourcesForText(`${post.title} ${post.slug.replace(/-/g, " ")} ${post.excerpt ?? ""}`);
        if (!sheets.length) return null;
        return (
          <div style={{ border: "1px solid #DDE3E8", borderRadius: 12, padding: 20, marginBottom: 40 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#718096", marginBottom: 12 }}>
              Free worksheets for this topic
            </div>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {sheets.map((r) => (
                <li key={r.slug} style={{ marginBottom: 6 }}>
                  <Link href={`/resources/${r.slug}`} style={{ color: "#2E7D8E" }}>{r.title}</Link>
                  <span style={{ color: "#718096", fontSize: 13 }}> — {r.excerpt}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })()}

      {/* Related posts */}
      {others.length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#718096", marginBottom: 16 }}>
            More from the blog
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {others.map((p, i) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} style={{ textDecoration: "none" }}>
                <div style={{ padding: "16px 0", borderTop: i === 0 ? "none" : "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: 11, color: "#718096", marginBottom: 4 }}>{p.category}</div>
                  <div style={{ fontSize: 15, fontFamily: "Georgia, serif", color: "#1B4F5C", lineHeight: 1.3 }}>{p.title}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
