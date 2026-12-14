import type { MetadataRoute } from "next";
import { NAV_ITEMS } from "@/lib/site";
import { getArticles } from "@/lib/data";
import { getSiteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date("2026-12-14T00:00:00.000Z");

  const staticRoutes: MetadataRoute.Sitemap = NAV_ITEMS.map((item) => ({
    url: `${base}${item.href === "/" ? "" : item.href}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: item.href === "/" ? 1 : 0.8,
  }));

  const articleRoutes: MetadataRoute.Sitemap = getArticles().map((a) => ({
    url: `${base}/wiki/${a.slug}`,
    lastModified: new Date(`${a.updatedAt}T00:00:00.000Z`),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...articleRoutes];
}
