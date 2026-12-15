import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Clock } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Tag } from "@/components/ui/Tag";
import { buttonClass } from "@/components/ui/Button";
import {
  ARTICLE_CATEGORY_LABELS,
  ARTICLE_CATEGORY_ORDER,
  getArticles,
} from "@/lib/data";
import { formatDateRu } from "@/lib/utils";

/** Превью базы знаний: свежие материалы + категории */
export function KbPreview() {
  const articles = [...getArticles()]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  return (
    <section className="relative border-b border-zinc-200 bg-[#f4f4f5] py-16 sm:py-20 lg:py-24">
      <div aria-hidden className="absolute inset-0 bg-blueprint opacity-50" />
      <div className="container-x relative">
        <SectionHeading
          code="04"
          eyebrow="База знаний"
          title={
            <>
              Учимся <span className="text-orange-700">вслух</span>
            </>
          }
          description="Гайды для новичков, чек-листы предполётной проверки и регламенты команды — всё, что мы знаем, записано и открыто."
          aside={
            <Link href="/wiki" className={buttonClass("outline", "md")}>
              Открыть базу
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          }
        />

        {/* Категории */}
        <div className="mt-8 grid gap-px overflow-hidden border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-4">
          {ARTICLE_CATEGORY_ORDER.map((cat, i) => {
            const list = getArticles().filter((a) => a.category === cat);
            return (
              <Link
                key={cat}
                href={`/wiki?category=${cat}`}
                className="group flex items-center justify-between bg-white px-4 py-3.5 transition-colors hover:bg-orange-50/60"
              >
                <span className="flex items-center gap-3">
                  <span className="label-mono text-zinc-600 group-hover:text-orange-700">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-zinc-800">
                    {ARTICLE_CATEGORY_LABELS[cat]}
                  </span>
                </span>
                <span className="num text-[12px] text-zinc-500">{String(list.length).padStart(2, "0")}</span>
              </Link>
            );
          })}
        </div>

        {/* Свежие материалы */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {articles.map((a, i) => (
            <Reveal key={a.id} delay={i * 0.06}>
              <Link
                href={`/wiki/${a.slug}`}
                className="group flex h-full flex-col justify-between gap-4 border border-zinc-200 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_24px_48px_-36px_rgba(24,24,27,0.4)] sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag variant="accent">{ARTICLE_CATEGORY_LABELS[a.category]}</Tag>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-600">
                      <Clock className="size-3" aria-hidden />
                      {a.readTime} мин
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold uppercase leading-tight tracking-tight text-zinc-900 transition-colors group-hover:text-orange-700">
                    {a.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-zinc-600">{a.excerpt}</p>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-600">
                    обновлено {formatDateRu(a.updatedAt)}
                  </p>
                </div>
                <span className="inline-flex size-10 shrink-0 items-center justify-center border border-zinc-200 text-zinc-500 transition-all duration-300 group-hover:border-orange-700 group-hover:bg-orange-700 group-hover:text-white">
                  <ArrowUpRight aria-hidden className="size-4" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
          <BookOpen className="size-3.5 text-orange-700" aria-hidden />
          {getArticles().length} материалов · {getArticles().filter((a) => a.category === "checklists").length} чек-листа · обновляется командой
        </p>
      </div>
    </section>
  );
}
