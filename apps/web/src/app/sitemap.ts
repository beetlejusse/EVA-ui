import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { searchIndex } from "@/lib/search-index";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // Docs live on their own origin (see NEXT_PUBLIC_DOCS_URL) with their own
  // sitemap, so this one covers just the marketing site's routes.
  const pages = ["", "/components", "/themes"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));
  const entries = searchIndex.components.map(({ href }) => ({
    url: `${siteConfig.url}${href}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));
  return [...pages, ...entries];
}
