import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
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
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: SITE.name,
    title: `${SITE.name} — гонки дронов ПТК НовГУ`,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — гонки дронов ПТК НовГУ`,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fafafa",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className="h-full" data-scroll-behavior="smooth">
      <body className="flex min-h-full flex-col bg-[#fafafa] font-sans text-zinc-900 antialiased">
        {/* Ссылка «к содержимому» для клавиатурной навигации */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-orange-500 focus:bg-white focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest"
        >
          Перейти к содержимому
        </a>

        <Navbar />

        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
