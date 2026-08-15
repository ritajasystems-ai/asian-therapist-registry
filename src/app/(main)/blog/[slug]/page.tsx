import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ALL_POSTS } from "../posts";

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
  return {
    title: `${post.title} | AsianTherapist Blog`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = ALL_POSTS.find(p => p.slug === slug);
  if (!post) notFound();

  const others = ALL_POSTS.filter(p => p.slug !== slug).slice(0, 3);

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "40px 24px 80px" }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: "#718096", marginBottom: 24, display: "flex", gap: 6, alignItems: "center" }}>
        <Link href="/blog" style={{ color: "#2E7D8E", textDecoration: "none" }}>Blog</Link>
        <span>›</span>
        <span>{post.category}</span>
      </div>

      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#718096", marginBottom: 12 }}>
          {post.category} · {post.readMin} min read · {post.date}
        </div>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 30, fontWeight: 400, color: "#1B4F5C", margin: "0 0 14px", lineHeight: 1.25 }}>
          {post.title}
        </h1>
        <p style={{ fontSize: 16, color: "#4A5568", lineHeight: 1.7, margin: "0 0 18px", fontStyle: "italic" }}>
          {post.excerpt}
        </p>
        {/* Byline */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img
            src="/founder-damber-raj-bhatta.png"
            alt="Damber Raj Bhatta"
            style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
          />
          <div style={{ fontSize: 13, color: "#4A5568" }}>
            By <strong style={{ color: "#1B4F5C" }}>Damber Raj Bhatta</strong> — Psychologist · Founder, AsianTherapist
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: "2px solid #1B4F5C", width: 40, marginBottom: 32, opacity: 0.4 }} />

      {/* JSON-LD BlogPosting */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            datePublished: post.date,
            author: {
              "@type": "Person",
              name: "Damber Raj Bhatta",
              jobTitle: "Psychologist",
              url: "https://www.asiantherapist.app/about",
            },
            publisher: { "@type": "Organization", name: "AsianTherapist", url: "https://asiantherapist.app" },
            url: `https://asiantherapist.app/blog/${post.slug}`,
          }),
        }}
      />

      {/* Content */}
      <div
        style={{ fontSize: 16, lineHeight: 1.8, color: "#2D3748" }}
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* CTA */}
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
