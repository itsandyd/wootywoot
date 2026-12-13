import type { MetadataRoute } from "next";
import { siteConfig } from "@/site.config";
import { DISALLOWED_ROBOTS_PATHS } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...DISALLOWED_ROBOTS_PATHS],
    },
    sitemap: `${siteConfig.brand.url}/sitemap.xml`,
  };
}
