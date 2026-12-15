import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Crosshair } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { OsdFrame } from "@/components/ui/OsdFrame";

/**
 * 404 не индексируется: Next 16 сам добавляет <meta name="robots" content="noindex">
 * для not-found, поэтому свой robots здесь не нужен (иначе тег дублируется).
 */
export const metadata: Metadata = {
  title: "Страница не найдена",
  description: "Такой страницы нет на портале команды ПТК 5952. Вернитесь на главную или в базу знаний.",
};

export default function NotFound() {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden py-24">
      <div aria-hidden className="absolute inset-0 bg-blueprint mask-fade-edges opacity-70" />
      <div className="container-x relative flex justify-center">
        <div className="lab-card relative w-full max-w-2xl px-6 py-10 sm:px-10 sm:py-12">
          <OsdFrame tone="orange" size={14} />
          <div className="flex items-center gap-2 label-mono text-zinc-500">
            <span className="text-orange-700">ERR 404</span>
            <span aria-hidden className="text-zinc-300">/</span>
            <span>SIGNAL LOST</span>
          </div>
          <div className="mt-6 flex items-center gap-5">
            <span aria-hidden className="flex size-16 shrink-0 items-center justify-center border border-zinc-300 bg-zinc-50 text-orange-700">
              <Crosshair className="size-8" />
            </span>
            <p className="font-display text-6xl font-bold leading-none tracking-tight text-zinc-900 sm:text-7xl">
              404
            </p>
          </div>
          <h1 className="mt-6 font-display text-2xl font-semibold uppercase tracking-tight text-zinc-900 sm:text-3xl">
            Маршрут не найден
          </h1>
          <p className="mt-3 max-w-lg text-pretty leading-relaxed text-zinc-600">
            Такой страницы нет на карте портала. Возможно, ссылка устарела или в маршруте опечатка.
            Вернитесь на базу и выберите раздел заново.
          </p>
          <pre className="mt-6 overflow-x-auto border border-zinc-200 bg-zinc-50 px-4 py-3 font-mono text-[11px] leading-relaxed text-zinc-600">
{`> NAV.SCAN ............ 0 MATCH
> LINK.STATUS ......... LOST
> ACTION .............. RETURN TO BASE`}
          </pre>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className={buttonClass("primary", "md")}>
              <ArrowLeft aria-hidden className="size-4" />
              На главную
            </Link>
            <Link href="/wiki" className={buttonClass("outline", "md")}>
              В базу знаний
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
