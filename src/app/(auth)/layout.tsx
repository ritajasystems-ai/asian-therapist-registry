import type { Metadata } from "next";

// Login, signup and password pages are account screens, not search results.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen" style={{ background: "var(--ground)" }}>{children}</div>;
}
