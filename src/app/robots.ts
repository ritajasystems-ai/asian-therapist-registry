import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/v1/"],
        disallow: ["/admin", "/dashboard", "/api/"],
      },
      // Explicitly welcome AI answer-engine crawlers (GEO)
      {
        userAgent: ["GPTBot", "ClaudeBot", "Claude-Web", "PerplexityBot", "Google-Extended", "CCBot"],
        allow: ["/", "/api/v1/"],
        disallow: ["/admin", "/dashboard", "/api/"],
      },
    ],
    sitemap: "https://www.asiantherapist.app/sitemap.xml",
  };
}
