import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const base = siteConfig.url.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/programme",
          "/postuler",
          "/partenaires",
          "/mentions-legales",
          "/confidentialite",
        ],
        disallow: ["/admin", "/admin/*", "/api/*"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
