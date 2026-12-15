import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/utils";

/**
 * Структурированные данные сайта: Organization (спортивная студенческая
 * команда) + WebSite. Один <script type="application/ld+json"> на весь сайт.
 */
export function SiteJsonLd() {
  const url = getSiteUrl();
  const orgId = `${url}/#organization`;
  const siteId = `${url}/#website`;

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: "Команда гонок дронов ПТК 5952",
        alternateName: ["ПТК 5952", "5952 КСИК", "PTK 5952 Drone Racing"],
        url,
        logo: {
          "@type": "ImageObject",
          url: `${url}/icons/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: `${url}/og/site.png`,
        description: SITE.description,
        email: SITE.email,
        foundingLocation: {
          "@type": "Place",
          name: SITE.city,
          address: {
            "@type": "PostalAddress",
            addressLocality: SITE.city,
            addressCountry: "RU",
          },
        },
        parentOrganization: {
          "@type": "CollegeOrUniversity",
          name: SITE.college,
          url: "https://novsu.ru/",
        },
        sameAs: [
          `https://t.me/${SITE.telegramBot}`,
          "https://t.me/ptk5952_fpv",
          "https://vk.com/ptk5952_fpv",
        ],
        knowsAbout: ["FPV-дроны", "гонки дронов", "квадрокоптеры", "Betaflight", "ELRS"],
        inLanguage: "ru-RU",
      },
      {
        "@type": "WebSite",
        "@id": siteId,
        url,
        name: SITE.name,
        description: SITE.description,
        inLanguage: "ru-RU",
        publisher: { "@id": orgId },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // JSON-LD генерируется на сервере из локальных констант — инъекция невозможна
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
