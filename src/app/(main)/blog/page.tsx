import Link from "next/link";
import type { Metadata } from "next";
import { ALL_POSTS } from "./posts";

export const metadata: Metadata = {
  title: "Mental Health Blog — Asian Perspectives | AsianTherapist",
  description: "Articles on mental health in Asian cultural contexts — therapy stigma, language barriers, family dynamics, diaspora identity, and finding the right therapist.",
};

export default function BlogIndexPage() {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px 80px" }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 32, fontWeight: 400, color: "#1B4F5C", margin: "0 0 12px" }}>
          Mental health in Asian contexts
        </h1>
        <p style={{ fontSize: 15, color: "#4A5568", lineHeight: 1.7, margin: 0 }}>
          Cultural guides, practical advice, and honest writing about therapy in South Asia, Southeast Asia, East Asia, and diaspora communities.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {ALL_POSTS.map((post, i) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: "none" }}>
            <div style={{
              padding: "24px 0",
              borderTop: i === 0 ? "none" : "1px solid #E2E8F0",
            }}>
              <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: "#718096", marginBottom: 8 }}>
                {post.category} · {post.readMin} min read
              </div>
              <h2 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 400, color: "#1B4F5C", margin: "0 0 8px", lineHeight: 1.3 }}>
                {post.title}
              </h2>
              <p style={{ fontSize: 14, color: "#4A5568", lineHeight: 1.65, margin: 0 }}>
                {post.excerpt}
              </p>
              <div style={{ fontSize: 12, color: "#A0AEC0", marginTop: 10 }}>{post.date}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
