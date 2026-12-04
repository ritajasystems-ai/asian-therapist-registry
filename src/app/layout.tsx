import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { defaultOpenGraph, defaultTwitter } from "@/lib/site-metadata";
import AuthCodeCatcher from "@/components/auth/AuthCodeCatcher";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.asiantherapist.app"),
  title: {
    default: "Find an Asian Therapist | AsianTherapist",
    template: "%s",
  },
  description: defaultOpenGraph.description ?? undefined,
  openGraph: defaultOpenGraph,
  twitter: defaultTwitter,
  verification: {
    google: "6ZiIR1o7wC9Fn1awsHG73dODRqjPRVocxpLF69iz-v4z",
    other: { "msvalidate.01": "9FE1CFF2432CB99AA2283846424694D9" },
  },
};

const siteJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AsianTherapist",
    url: "https://www.asiantherapist.app",
    logo: "https://www.asiantherapist.app/opengraph-image",
    email: "hello@asiantherapist.app",
    description:
      "Global directory of verified Asian psychologists and psychiatrists. Search by ethnicity, language, location and specialty.",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AsianTherapist",
    url: "https://www.asiantherapist.app",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: "https://www.asiantherapist.app/search?q={search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
  },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }} />
        <Suspense fallback={null}>
          <AuthCodeCatcher />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
