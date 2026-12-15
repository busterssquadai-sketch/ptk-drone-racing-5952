import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/utils";

export type OgKey =
  | "site"
  | "team"
  | "fleet"
  | "wiki"
  | "media"
  | "contact"
  | "privacy"
  | "not-found"
  | `article-${string}`
  | `drone-${string}`;

interface PageMetaInput {
  /** Заголовок без шаблона «· ПТК 5952» — его добавит template из layout */
  title: string;
  description: string;
  /** Путь от корня: "/team", "/wiki/slug" — для canonical и og:url */
  path: string;
  /** Ключ OG-картинки в public/og/<key>.png */
  og: OgKey;
  /** Заголовок для соцсетей (если отличается от <title>) */
  ogTitle?: string;
  ogDescription?: string;
  keywords?: string[];
  /** type=article для материалов базы знаний */
  article?: {
    publishedTime?: string;
    modifiedTime: string;
    section: string;
    tags: string[];
  };
  /** Закрыть от индексации (служебные страницы) */
  noIndex?: boolean;
}

const OG_SIZE = { width: 1200, height: 630 };

/** Единый конструктор metadata: title + description + canonical + OG/Twitter + 1200×630 */
export function pageMetadata(input: PageMetaInput): Metadata {
  const ogImage = {
    url: `/og/${input.og}.png`,
    width: OG_SIZE.width,
    height: OG_SIZE.height,
    alt: input.ogTitle ?? input.title,
    type: "image/png",
  };
  const fullTitle = input.title.includes(SITE.name) ? input.title : `${input.title} · ${SITE.name}`;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    alternates: { canonical: input.path },
    openGraph: {
      type: input.article ? "article" : "website",
      locale: "ru_RU",
      siteName: SITE.name,
      url: input.path,
      title: input.ogTitle ?? fullTitle,
      description: input.ogDescription ?? input.description,
      images: [ogImage],
      ...(input.article
        ? {
            publishedTime: input.article.publishedTime,
            modifiedTime: input.article.modifiedTime,
            section: input.article.section,
            tags: input.article.tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.ogTitle ?? fullTitle,
      description: input.ogDescription ?? input.description,
      images: [ogImage.url],
    },
    ...(input.noIndex
      ? { robots: { index: false, follow: true } }
      : {
          robots: {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              "max-image-preview": "large",
              "max-snippet": -1,
              "max-video-preview": -1,
            },
          },
        }),
  };
}

/* ── JSON-LD ─────────────────────────────────────────────── */

/** Хлебные крошки: «Главная → … → Текущая страница» */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const base = getBase();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.path === "/" ? base : `${base}${item.path}`,
    })),
  };
}

/** Article для материала базы знаний */
export function articleJsonLd(article: {
  slug: string;
  title: string;
  excerpt: string;
  updatedAt: string;
  readTime: number;
  tags: string[];
  categoryLabel: string;
}) {
  const base = getBase();
  const url = `${base}/wiki/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: [`${base}/og/article-${article.slug}.png`],
    dateModified: `${article.updatedAt}T00:00:00+03:00`,
    datePublished: `${article.updatedAt}T00:00:00+03:00`,
    inLanguage: "ru-RU",
    articleSection: article.categoryLabel,
    keywords: article.tags.join(", "),
    timeRequired: `PT${article.readTime}M`,
    author: {
      "@type": "Organization",
      name: "Команда гонок дронов ПТК 5952",
      url: base,
    },
    publisher: {
      "@type": "Organization",
      name: "Команда гонок дронов ПТК 5952",
      logo: { "@type": "ImageObject", url: `${base}/icons/icon-512.png` },
    },
  };
}

/** VideoObject для роликов на /media */
export function videoJsonLd(video: {
  id: string;
  title: string;
  description: string;
  date: string;
  duration?: string;
  url: string;
  embedUrl: string;
  thumbnail?: string;
  fallbackThumb?: string;
  author: string;
}) {
  const base = getBase();
  const thumb = video.thumbnail?.startsWith("http") ? video.thumbnail : `${base}${video.fallbackThumb}`;
  const payload: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description,
    uploadDate: `${video.date}T00:00:00+03:00`,
    url: video.url,
    embedUrl: video.embedUrl,
    thumbnailUrl: video.fallbackThumb ? [thumb, `${base}${video.fallbackThumb}`] : [thumb],
    inLanguage: "ru-RU",
    publisher: {
      "@type": "Organization",
      name: "Команда гонок дронов ПТК 5952",
      logo: { "@type": "ImageObject", url: `${base}/icons/icon-512.png` },
    },
  };
  if (video.duration) {
    const m = /^(\d+):(\d+)$/.exec(video.duration);
    if (m) payload.duration = `PT${Number(m[1])}M${Number(m[2])}S`;
  }
  return payload;
}
function getBase(): string {
  return getSiteUrl();
}
