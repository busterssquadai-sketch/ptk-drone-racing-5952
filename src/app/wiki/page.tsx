import type { Metadata } from "next";
import { ClipboardCheck, Gavel, Lightbulb, SlidersHorizontal } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { WikiBrowser } from "@/components/wiki/WikiBrowser";
import { CtaBand } from "@/components/home/CtaBand";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { getArticles, ARTICLE_CATEGORY_LABELS, ARTICLE_CATEGORY_ORDER } from "@/lib/data";
import type { ArticleCategory } from "@/lib/types";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { getWikiUpdatedAt } from "@/lib/data";

export const metadata: Metadata = pageMetadata({
  title: "База знаний",
  description:
    "База знаний команды гонок дронов ПТК 5952: гайды для новичков, чек-листы предполётной проверки, регламенты тренировок и материалы по инженерии FPV-дронов.",
  path: "/wiki",
  og: "wiki",
});

const CATEGORY_ICONS: Record<ArticleCategory, typeof Lightbulb> = {
  basics: Lightbulb,
  checklists: ClipboardCheck,
  regulations: Gavel,
  engineering: SlidersHorizontal,
};

const CATEGORY_HINTS: Record<ArticleCategory, string> = {
  basics: "Старт с нуля: симулятор, whoop, LiPo, связь",
  checklists: "Предполётная проверка пилота и кейс инженера",
  regulations: "Правила тренировок, полигона и кодекс команды",
  engineering: "Betaflight, PID, фильтры, разбор крашей",
};

export default function WikiPage() {
  const articles = getArticles();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "База знаний", path: "/wiki" },
        ])}
      />
      <PageHero
        code="03"
        eyebrow="База знаний"
        title={
          <>
            Учебник <span className="text-orange-700">команды</span>
          </>
        }
        description="Всё, что мы знаем о FPV-гонках, записано и открыто: от первых шагов в симуляторе до настройки PID и регламента безопасности на полигоне. Чек-листы можно отмечать прямо на странице — прогресс сохранится в браузере."
        meta={[
          { label: "Материалов", value: String(articles.length) },
          { label: "Категорий", value: String(ARTICLE_CATEGORY_ORDER.length) },
          { label: "Формат", value: "Гайды · Чек-листы · Регламенты" },
        ]}
        aside={
          <div className="relative lab-card p-5">
            <OsdFrame tone="orange" size={10} offset={-5} />
            <div className="flex items-center justify-between">
              <span className="label-mono text-zinc-500">Разделы базы</span>
              <span className="label-mono text-orange-700">v. {getWikiUpdatedAt().slice(0, 7).replace("-", ".")}</span>
            </div>
            <ul className="mt-4 grid gap-2">
              {ARTICLE_CATEGORY_ORDER.map((cat, i) => {
                const Icon = CATEGORY_ICONS[cat];
                const count = articles.filter((a) => a.category === cat).length;
                return (
                  <li
                    key={cat}
                    className="flex items-start justify-between gap-3 border border-zinc-200 bg-[#fafafa] px-3.5 py-3"
                  >
                    <span className="flex items-start gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center border border-zinc-200 bg-white text-zinc-700">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span>
                        <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-900">
                          <span className="mr-1.5 text-zinc-600">0{i + 1}</span>
                          {ARTICLE_CATEGORY_LABELS[cat]}
                        </span>
                        <span className="mt-0.5 block text-[12px] leading-snug text-zinc-500">
                          {CATEGORY_HINTS[cat]}
                        </span>
                      </span>
                    </span>
                    <span className="num text-lg font-bold text-orange-700">
                      {String(count).padStart(2, "0")}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        }
      />

      <section className="bg-[#fafafa] py-12 sm:py-14 lg:py-16">
        <div className="container-x">
          {/* Без Suspense: ?category=… читается из location на клиенте,
              поэтому SSR-HTML сразу содержит полный список (нет CLS). */}
          <WikiBrowser articles={articles} />
        </div>
      </section>

      <div data-print="hide">
        <CtaBand />
      </div>
    </>
  );
}
