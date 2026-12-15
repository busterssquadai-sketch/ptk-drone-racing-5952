import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, CalendarDays, UserRound } from "lucide-react";
import { ArticleBlocks } from "@/components/wiki/ArticleBlocks";
import { ArticleTools } from "@/components/wiki/ArticleTools";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { Tag } from "@/components/ui/Tag";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClass } from "@/components/ui/Button";
import { getArticle, getArticles, ARTICLE_CATEGORY_LABELS } from "@/lib/data";
import { pageMetadata, articleJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { cn, formatDateRu } from "@/lib/utils";

/**
 * Статья целиком зависит от slug из URL и отдаётся из пререндера
 * (generateStaticParams). Разрешаем «блокирующий» переход по ссылкам на статьи:
 * без мелькания скелетона и без предупреждений Instant Navigation.
 */
export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Материал не найден" };
  return pageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/wiki/${article.slug}`,
    keywords: article.tags,
    og: `article-${article.slug}`,
    article: {
      publishedTime: article.publishedAt ?? article.updatedAt,
      modifiedTime: article.updatedAt,
      section: ARTICLE_CATEGORY_LABELS[article.category],
      tags: article.tags,
    },
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const all = getArticles();
  const index = all.findIndex((a) => a.slug === article.slug);
  const prev = all[(index - 1 + all.length) % all.length];
  const next = all[(index + 1) % all.length];
  const related = all
    .filter((a) => a.slug !== article.slug && a.category === article.category)
    .slice(0, 3);

  // Оглавление: заголовки шагов и callout-блоков
  const toc: { id: string; label: string; kind: "step" | "note" }[] = [];
  article.blocks.forEach((b, i) => {
    if (b.type === "steps") {
      b.items.forEach((s, j) => toc.push({ id: `block-${i}-step-${j}`, label: s.title, kind: "step" }));
    } else if (b.type === "callout") {
      toc.push({ id: `block-${i}`, label: b.title, kind: "note" });
    }
  });

  const breadcrumbs = [
    { name: "Главная", path: "/" },
    { name: "База знаний", path: "/wiki" },
    { name: article.title, path: `/wiki/${article.slug}` },
  ];

  return (
    <article className="relative">
      <JsonLd
        data={articleJsonLd({
          slug: article.slug,
          title: article.title,
          excerpt: article.excerpt,
          updatedAt: article.updatedAt,
          readTime: article.readTime,
          tags: article.tags,
          categoryLabel: ARTICLE_CATEGORY_LABELS[article.category],
        })}
      />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      {/* Шапка статьи */}
      <header className="relative overflow-hidden border-b border-zinc-200 bg-[#fafafa]">
        <div aria-hidden className="absolute inset-0 bg-blueprint mask-fade-b opacity-80" />
        <div className="container-x relative py-10 sm:py-14">
          <nav aria-label="Хлебные крошки" className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
            <Link href="/" className="hover:text-orange-700">Главная</Link>
            <span className="text-zinc-300">/</span>
            <Link href="/wiki" className="hover:text-orange-700">База знаний</Link>
            <span className="text-zinc-300">/</span>
            <span className="text-zinc-800">{ARTICLE_CATEGORY_LABELS[article.category]}</span>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Tag variant="accent">{ARTICLE_CATEGORY_LABELS[article.category]}</Tag>
            <Tag variant="outline">{article.level}</Tag>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
              <Clock className="size-3.5 text-orange-700" aria-hidden />
              {article.readTime} мин чтения
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
              <CalendarDays className="size-3.5 text-orange-700" aria-hidden />
              {formatDateRu(article.updatedAt)}
            </span>
          </div>

          <h1 className="mt-5 max-w-4xl font-display text-balance text-3xl font-bold uppercase leading-[1.04] tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>
          <p className="mt-4 max-w-3xl text-pretty text-base leading-relaxed text-zinc-600 sm:text-lg">
            {article.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {article.tags.map((t) => (
              <span key={t} className="border border-zinc-200 bg-white px-2 py-1 font-mono text-[10.5px] text-zinc-600">
                #{t}
              </span>
            ))}
          </div>
          <ArticleTools title={article.title} />
        </div>
      </header>

      {/* Тело статьи + сайдбар */}
      <div className="bg-white py-10 sm:py-14">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          {/* Основной текст */}
          <div className="min-w-0 lg:col-span-8">
            <ArticleBlocks blocks={article.blocks} articleId={article.id} />

            {/* Навигация по статьям */}
            <nav data-print="hide" aria-label="Соседние материалы" className="mt-12 grid grid-cols-1 gap-3 border-t border-zinc-200 pt-8 sm:grid-cols-2">
              <Link
                href={`/wiki/${prev.slug}`}
                className="group flex min-w-0 items-center gap-3 overflow-hidden border border-zinc-200 bg-[#fafafa] p-4 transition-colors hover:border-orange-300 hover:bg-orange-50/50"
              >
                <ArrowLeft className="size-4 shrink-0 text-zinc-600 transition-transform group-hover:-translate-x-0.5 group-hover:text-orange-700" aria-hidden />
                <span className="min-w-0">
                  <span className="label-mono block text-zinc-600">Предыдущий</span>
                  <span className="mt-1 block truncate font-display text-[13px] font-semibold uppercase tracking-tight text-zinc-900">
                    {prev.title}
                  </span>
                </span>
              </Link>
              <Link
                href={`/wiki/${next.slug}`}
                className="group flex min-w-0 items-center justify-end gap-3 overflow-hidden border border-zinc-200 bg-[#fafafa] p-4 text-right transition-colors hover:border-orange-300 hover:bg-orange-50/50"
              >
                <span className="min-w-0">
                  <span className="label-mono block text-zinc-600">Следующий</span>
                  <span className="mt-1 block truncate font-display text-[13px] font-semibold uppercase tracking-tight text-zinc-900">
                    {next.title}
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-700" aria-hidden />
              </Link>
            </nav>
          </div>

          {/* Сайдбар */}
          <aside data-print="hide" className="lg:col-span-4">
            <div className="space-y-5 lg:sticky lg:top-28">
              {toc.length > 0 && (
                <div className="relative lab-card p-5">
                  <OsdFrame tone="cobalt" size={10} offset={-5} />
                  <p className="label-mono text-zinc-500">Содержание</p>
                  <ol className="mt-3 space-y-2">
                    {toc.map((item, i) => (
                      <li key={item.id} className="flex items-start gap-2.5 text-[13px] leading-snug">
                        <span
                          className={cn(
                            "num mt-0.5 shrink-0 text-[10.5px] font-bold",
                            item.kind === "note" ? "text-blue-700" : "text-orange-700",
                          )}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <a href={`#${item.id}`} className="text-zinc-700 underline-offset-4 transition-colors hover:text-orange-700 hover:underline">
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {related.length > 0 && (
                <div className="border border-zinc-200 bg-[#fafafa] p-5">
                  <p className="label-mono text-zinc-500">Ещё по теме</p>
                  <ul className="mt-3 divide-y divide-zinc-200">
                    {related.map((r) => (
                      <li key={r.id}>
                        <Link
                          href={`/wiki/${r.slug}`}
                          className="group flex items-start justify-between gap-3 py-3"
                        >
                          <span className="font-display text-[13px] font-semibold uppercase leading-snug tracking-tight text-zinc-800 transition-colors group-hover:text-orange-700">
                            {r.title}
                          </span>
                          <ArrowRight className="mt-0.5 size-4 shrink-0 text-zinc-300 transition-all group-hover:translate-x-0.5 group-hover:text-orange-700" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="relative overflow-hidden border border-orange-200 bg-orange-50/70 p-5">
                <p className="label-mono text-orange-700">Вопрос по материалу?</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-700">
                  Нашли неточность или хотите дополнить гайд своим опытом? Напишите нам — лучшие
                  правки попадают в базу с указанием автора.
                </p>
                <Link href="/contact" className={buttonClass("primary", "sm", "mt-4")}>
                  <UserRound aria-hidden className="size-3.5" />
                  Связаться с командой
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Reveal data-print="hide" className="border-t border-zinc-200 bg-[#f4f4f5] py-10">
        <div className="container-x flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="label-mono text-zinc-500">База знаний 5952</p>
            <p className="mt-1 font-display text-lg font-semibold uppercase tracking-tight text-zinc-900">
              Все материалы и чек-листы
            </p>
          </div>
          <Link href="/wiki" className={buttonClass("outline", "md")}>
            <ArrowLeft aria-hidden className="size-4" />
            Ко всем материалам
          </Link>
        </div>
      </Reveal>
    </article>
  );
}
