"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import { ArrowUpRight, ChevronDown, Clock, LayoutGrid, ListTree, Search, X } from "lucide-react";
import type { Article, ArticleCategory } from "@/lib/types";
import { ARTICLE_CATEGORY_LABELS, ARTICLE_CATEGORY_ORDER } from "@/lib/labels";
import { cn, formatDateRu } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { springSnappy, staggerContainer, staggerItem } from "@/lib/motion";
import { GuideAccordionItem } from "./GuideAccordion";

type ViewMode = "guides" | "cards";

type CategoryFilter = "all" | ArticleCategory;

const LEVEL_STYLES: Record<string, string> = {
  Новичок: "border-emerald-300 bg-emerald-50 text-emerald-700",
  Базовый: "border-blue-300 bg-blue-50 text-blue-700",
  Продвинутый: "border-violet-300 bg-violet-50 text-violet-700",
  Обязательно: "border-orange-300 bg-orange-50 text-orange-700",
};

function normalize(value: string): string {
  return value.toLowerCase().replace(/ё/g, "е").trim();
}

function isCategory(value: string | null): value is ArticleCategory {
  return Boolean(value) && (ARTICLE_CATEGORY_ORDER as string[]).includes(value as string);
}

export function WikiBrowser({ articles }: { articles: Article[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  // Вид выдачи: аккордеон гайдов (по умолчанию) или сетка карточек
  const [view, setView] = useState<ViewMode>("guides");
  // Раскрытый гайд в аккордеоне (один в момент времени)
  const [openId, setOpenId] = useState<string | null>(null);

  /**
   * ?category=… читаем из location после монтирования, а не через
   * useSearchParams: так нет Suspense-фолбэка и расхождения SSR/CSR
   * (источник CLS на /wiki), а статический HTML содержит полный список.
   */
  useEffect(() => {
    const applyLocation = () => {
      const params = new URLSearchParams(window.location.search);
      const value = params.get("category");
      setCategory(isCategory(value) ? value : "all");
    };
    applyLocation();
    window.addEventListener("popstate", applyLocation);
    return () => window.removeEventListener("popstate", applyLocation);
  }, []);

  const counts = useMemo(() => {
    const map: Record<CategoryFilter, number> = {
      all: articles.length,
      basics: 0,
      checklists: 0,
      regulations: 0,
      engineering: 0,
    };
    for (const a of articles) map[a.category] += 1;
    return map;
  }, [articles]);

  const visible = useMemo(() => {
    const q = normalize(query);
    return articles
      .filter((a) => category === "all" || a.category === category)
      .filter((a) => {
        if (!q) return true;
        const haystack = normalize([a.title, a.excerpt, a.level, ...a.tags].join(" "));
        return haystack.includes(q);
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [articles, category, query]);

  const chooseCategory = (next: CategoryFilter) => {
    setCategory(next);
    // Обновляем URL без перезагрузки и без скролла
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", next);
    window.history.replaceState(null, "", url.toString());
  };

  const filters: { value: CategoryFilter; label: string }[] = [
    { value: "all", label: "Все материалы" },
    ...ARTICLE_CATEGORY_ORDER.map((c) => ({ value: c as CategoryFilter, label: ARTICLE_CATEGORY_LABELS[c] })),
  ];

  return (
    <div>
      {/* Панель управления: поиск + категории */}
      <div className="relative border border-zinc-200 bg-white p-2.5">
        <OsdFrame tone="zinc" size={10} offset={-5} />
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <label className="relative flex h-11 flex-1 items-center border border-zinc-200 bg-[#fafafa] focus-within:border-orange-400">
            <Search aria-hidden className="pointer-events-none absolute left-3 size-4 text-zinc-600" />
            <span className="sr-only">Поиск по базе знаний</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск: чек-лист, LiPo, Betaflight…"
              className="h-full w-full bg-transparent pl-9 pr-10 font-mono text-[12.5px] text-zinc-900 outline-none placeholder:text-zinc-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Очистить поиск"
                className="absolute right-2 flex size-7 items-center justify-center text-zinc-600 transition-colors hover:text-zinc-900"
              >
                <X className="size-4" />
              </button>
            )}
          </label>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Категории материалов">
            {filters.map((f) => {
              const active = category === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => chooseCategory(f.value)}
                  aria-pressed={active}
                  className={cn(
                    "relative inline-flex items-center gap-2 px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] transition-colors",
                    active ? "text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
                  )}
                >
                  {active && (
                    <m.span
                      layoutId="wiki-cat-pill"
                      transition={springSnappy}
                      className="absolute inset-0 bg-zinc-900"
                    />
                  )}
                  <span className="relative">{f.label}</span>
                  <span className={cn("num relative text-[10px]", active ? "text-orange-300" : "text-zinc-700")}>
                    {String(counts[f.value]).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <h2 className="sr-only">Материалы базы знаний</h2>
      {/* Сводка + переключатель вида */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
        <span>
          Найдено: <span className="num text-zinc-900">{String(visible.length).padStart(2, "0")}</span> из{" "}
          {String(articles.length).padStart(2, "0")}
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="hidden md:inline">Сортировка: по дате обновления</span>
          <div
            role="group"
            aria-label="Вид списка материалов"
            className="inline-flex border border-zinc-200 bg-white p-0.5"
          >
            {(
              [
                { value: "guides", label: "Гайды", icon: ListTree },
                { value: "cards", label: "Карточки", icon: LayoutGrid },
              ] as const
            ).map(({ value, label, icon: Icon }) => {
              const active = view === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setView(value)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors",
                    active
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
                  )}
                >
                  <Icon className="size-3.5" aria-hidden />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Аккордеон гайдов */}
      {view === "guides" && visible.length > 0 && (
        <div className="mt-6 grid gap-3" aria-label="Гайды базы знаний">
          {visible.map((a, i) => (
            <GuideAccordionItem
              key={a.id}
              article={a}
              index={i}
              open={openId === a.id}
              onToggle={() => setOpenId((cur) => (cur === a.id ? null : a.id))}
            />
          ))}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border border-dashed border-zinc-300 bg-white/60 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <ChevronDown className="size-3.5 text-orange-700" aria-hidden />
              Нажмите на гайд, чтобы раскрыть выжимку
            </span>
            <span>Интерактивные чек-листы — на странице материала</span>
          </div>
        </div>
      )}

      {/* Список материалов (вид «карточки») */}
      {view === "cards" && (
      <m.div
        layout
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mt-6 grid items-start gap-4 md:grid-cols-2"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((a) => (
            <m.article
              key={a.id}
              layout
              variants={staggerItem}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.18 } }}
            >
              <Link
                href={`/wiki/${a.slug}`}
                className="group relative flex h-full flex-col justify-between gap-4 border border-zinc-200 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_26px_54px_-40px_rgba(24,24,27,0.45)] sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag variant="accent">{ARTICLE_CATEGORY_LABELS[a.category]}</Tag>
                    <span
                      className={cn(
                        "inline-flex items-center border px-2 py-1 font-mono text-[10px] uppercase leading-none tracking-[0.12em]",
                        LEVEL_STYLES[a.level] ?? "border-zinc-300 bg-zinc-50 text-zinc-600",
                      )}
                    >
                      {a.level}
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-600">
                      <Clock className="size-3" aria-hidden />
                      {a.readTime} мин
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-semibold uppercase leading-tight tracking-tight text-zinc-900 transition-colors group-hover:text-orange-700">
                    {a.title}
                  </h2>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-zinc-600">{a.excerpt}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {a.tags.map((t) => (
                      <span
                        key={t}
                        className="border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] text-zinc-500"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-200 pt-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-600">
                    обновлено {formatDateRu(a.updatedAt)}
                  </span>
                  <span className="inline-flex size-9 items-center justify-center border border-zinc-200 text-zinc-500 transition-all duration-300 group-hover:border-orange-700 group-hover:bg-orange-700 group-hover:text-white">
                    <ArrowUpRight aria-hidden className="size-4" />
                  </span>
                </div>
              </Link>
            </m.article>
          ))}
        </AnimatePresence>
      </m.div>
      )}

      {visible.length === 0 && (
        <div className="mt-6 border border-dashed border-zinc-300 bg-white/60 px-6 py-12 text-center">
          <p className="font-display text-lg font-semibold uppercase tracking-tight text-zinc-800">
            Ничего не нашлось
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
            Попробуйте изменить запрос или выбрать другую категорию. Если материала действительно не
            хватает — подскажите нам на странице контактов.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              chooseCategory("all");
            }}
            className="mt-5 border border-zinc-300 bg-white px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-800 transition-colors hover:border-orange-400 hover:text-orange-700"
          >
            Сбросить фильтры
          </button>
        </div>
      )}
    </div>
  );
}
