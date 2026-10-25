import type { Metadata } from "next";

export const SITE_URL = "https://www.asiantherapist.app";

/** Primary patient-facing description — use on home, search, and OG defaults. */
export const PATIENT_SEO_DESCRIPTION =
  "Find verified Asian therapists, psychologists, and psychiatrists by language, ethnicity, and city. Free patient search across Asia and the global diaspora.";

export const defaultOpenGraph: NonNullable<Metadata["openGraph"]> = {
  type: "website",
  locale: "en_US",
  url: SITE_URL,
  siteName: "AsianTherapist",
  title: "Find an Asian Therapist | AsianTherapist",
  description: PATIENT_SEO_DESCRIPTION,
  images: [
    {
      url: "/opengraph-image",
      width: 1200,
      height: 630,
      alt: "AsianTherapist — culturally matched mental health directory",
    },
  ],
};

export const defaultTwitter: NonNullable<Metadata["twitter"]> = {
  card: "summary_large_image",
  title: "Find an Asian Therapist | AsianTherapist",
  description: PATIENT_SEO_DESCRIPTION,
  images: ["/opengraph-image"],
};

type PageMetaInput = {
  title: string;
  description: string;
  /** Path only, e.g. `/search` */
  pathname: string;
};

/** Consistent canonical, Open Graph URL, and Twitter tags per page. */
export function pageMetadata({ title, description, pathname }: PageMetaInput): Metadata {
  const url = `${SITE_URL}${pathname === "/" ? "" : pathname}`;
  return {
    title,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url,
    },
    twitter: {
      ...defaultTwitter,
      title,
      description,
    },
  };
}

export const homeMetadata: Metadata = pageMetadata({
  title: "Find an Asian Therapist — Verified Directory",
  description: PATIENT_SEO_DESCRIPTION,
  pathname: "/",
});

export const searchMetadata: Metadata = pageMetadata({
  title: "Search Asian Therapists by Language & Location",
  description:
    "Filter verified Asian psychologists and psychiatrists by specialty, language, ethnicity, session format, and city. Updated live from our directory.",
  pathname: "/search",
});
