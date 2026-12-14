import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  code: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  meta?: { label: string; value: string }[];
  aside?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/**
 * Шапка внутренней страницы: blueprint-фон, OSD-засечки, код раздела.
 * Серверный компонент — без клиентского JS.
 */
export function PageHero({
  code,
  eyebrow,
  title,
  description,
  meta,
  aside,
  children,
  className,
}: PageHeroProps) {
  return (
    <section className={cn("relative overflow-hidden border-b border-zinc-200 bg-[#fafafa]", className)}>
      {/* Blueprint-сетка с затуханием */}
      <div aria-hidden className="absolute inset-0 bg-blueprint mask-fade-b opacity-80" />
      <div
        aria-hidden
        className="absolute -right-24 top-1/2 hidden h-[460px] w-[460px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.12),transparent_62%)] lg:block"
      />
      {/* Засечки по краям секции */}
      <div aria-hidden className="pointer-events-none absolute inset-x-4 top-4 hidden justify-between md:flex lg:inset-x-8">
        <span className="size-3 border-l-2 border-t-2 border-zinc-400" />
        <span className="size-3 border-r-2 border-t-2 border-zinc-400" />
      </div>

      <div className="container-x relative py-12 sm:py-16 lg:py-20">
        <div className={cn("grid gap-10", aside && "lg:grid-cols-12 lg:items-end")}>
          <div className={cn(aside ? "lg:col-span-7" : "max-w-4xl")}>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
              <span className="inline-flex items-center gap-2 border border-zinc-300 bg-white/85 px-2.5 py-1 text-zinc-800">
                <span className="text-orange-600">{code}</span>
                <span className="text-zinc-300">/</span>
                {eyebrow}
              </span>
              <span aria-hidden className="hidden h-px w-16 bg-zinc-300 sm:block" />
              <span className="hidden text-zinc-400 sm:inline">ПТК НовГУ · 5952 КСИК</span>
            </div>

            <h1 className="mt-6 font-display text-balance text-4xl font-bold uppercase leading-[0.98] tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              {title}
            </h1>

            {description && (
              <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-zinc-600 sm:text-lg">
                {description}
              </p>
            )}

            {meta && meta.length > 0 && (
              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
                {meta.map((m) => (
                  <div key={m.label} className="border-l-2 border-zinc-300 pl-3">
                    <dt className="label-mono text-zinc-500">{m.label}</dt>
                    <dd className="num mt-1 text-sm font-semibold text-zinc-900">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>

        {children}
      </div>
    </section>
  );
}
