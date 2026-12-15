import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SiteJsonLd } from "@/components/seo/SiteJsonLd";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/utils";
import { fontVariables } from "@/lib/fonts";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.name} — гонки дронов ПТК НовГУ`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "гонки дронов",
    "FPV",
    "drone racing",
    "ПТК НовГУ",
    "5952",
    "КСИК",
    "квадрокоптеры",
    "Великий Новгород",
    "студенческая команда",
  ],
  authors: [{ name: `${SITE.name} · ${SITE.college}` }],
  creator: `${SITE.name} · ${SITE.college}`,
  publisher: SITE.name,
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: SITE.name,
    url: "/",
    title: `${SITE.name} — гонки дронов ПТК НовГУ`,
    description: SITE.description,
    images: [
      {
        url: "/og/site.png",
        width: 1200,
        height: 630,
        alt: `${SITE.name} — команда гонок дронов ПТК НовГУ`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — гонки дронов ПТК НовГУ`,
    description: SITE.description,
    images: ["/og/site.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#fafafa",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`${fontVariables} h-full`} data-scroll-behavior="smooth">
      <body className="flex min-h-full flex-col bg-[#fafafa] font-sans text-zinc-900 antialiased">
        <a
          href="#main"
          className="skip-link sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-orange-700 focus:bg-white focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-zinc-900"
        >
          Перейти к содержимому
        </a>

        {/* Структурированные данные Organization + WebSite: на всех страницах */}
        <SiteJsonLd />

        <MotionProvider>
          <Navbar />

          <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            {children}
          </main>

          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
