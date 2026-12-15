import type { MetadataRoute } from "next";
import { NAV_ITEMS } from "@/lib/site";
import { getArticles, getDataUpdatedAt, getWikiUpdatedAt } from "@/lib/data";
import { getSiteUrl } from "@/lib/utils";

/**
 * Карта сайта: все статические разделы + материалы базы знаний + /privacy.
 * lastmod берётся из `updatedAt` в src/data/*.json (не из «сегодняшней» даты),
 * чтобы поисковики видели реальные даты обновления.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const dataUpdated = new Date(`${getDataUpdatedAt()}T00:00:00.000Z`);
  const wikiUpdated = new Date(`${getWikiUpdatedAt()}T00:00:00.000Z`);

  const staticRoutes: MetadataRoute.Sitemap = NAV_ITEMS.map((item) => ({
    url: `${base}${item.href === "/" ? "" : item.href}`,
    lastModified: item.href === "/wiki" ? wikiUpdated : dataUpdated,
    changeFrequency: "monthly",
    priority: item.href === "/" ? 1 : 0.8,
  }));

  const articleRoutes: MetadataRoute.Sitemap = getArticles().map((a) => ({
    url: `${base}/wiki/${a.slug}`,
    lastModified: new Date(`${a.updatedAt}T00:00:00.000Z`),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...articleRoutes,
    {
      url: `${base}/privacy`,
      lastModified: new Date("2026-12-15T00:00:00.000Z"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
