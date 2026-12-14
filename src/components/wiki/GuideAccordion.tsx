"use client";

import { useMemo } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  CircleAlert,
  Clock,
  Info,
  ListChecks,
  ListOrdered,
  Table2,
} from "lucide-react";
import type { Article, ArticleBlock } from "@/lib/types";
import { ARTICLE_CATEGORY_LABELS } from "@/lib/data";
import { cn, formatDateRu } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";
import { easeOutExpo, springSnappy } from "@/lib/motion";

const LEVEL_STYLES: Record<string, string> = {
  Новичок: "border-emerald-300 bg-emerald-50 text-emerald-700",
  Базовый: "border-blue-300 bg-blue-50 text-blue-700",
  Продвинутый: "border-violet-300 bg-violet-50 text-violet-700",
  Обязательно: "border-orange-300 bg-orange-50 text-orange-700",
};

interface Digest {
  lead?: string;
  bullets?: string[];
  numbered?: string[];
  checklist?: { items: string[]; title: string };
  table?: { columns: string[]; rows: number };
  notes: { tone: "info" | "warning" | "danger"; title: string; text: string }[];
}

const NOTE_ICON = { info: Info, warning: AlertTriangle, danger: CircleAlert } as const;
const NOTE_STYLE = {
  info: "border-blue-300 bg-blue-50/70 text-blue-800",
  warning: "border-orange-300 bg-orange-50/80 text-orange-800",
  danger: "border-red-300 bg-red-50/80 text-red-800",
} as const;

/**
 * Короткая выжимка гайда для аккордеона на /wiki.
 * Чек-листы показываются статично (без localStorage-состояния):
 * интерактивные отметки живут только на странице материала.
 */
function buildDigest(blocks: ArticleBlock[]): Digest {
  const d: Digest = { notes: [] };
  blocks.forEach((b, i) => {
    switch (b.type) {
      case "p":
        if (!d.lead) d.lead = b.text;
        break;
      case "list":
        d.bullets = [...(d.bullets ?? []), ...b.items].slice(0, 5);
        break;
      case "steps":
        d.numbered = [...(d.numbered ?? []), ...b.items.map((s) => s.title)].slice(0, 6);
        break;
      case "checklist":
        if (!d.checklist) {
          d.checklist = { items: b.items, title: `Чек-лист · блок ${String(i + 1).padStart(2, "0")}` };
        }
        break;
      case "table":
        if (!d.table) d.table = { columns: b.columns, rows: b.rows.length };
        break;
      case "callout":
        d.notes.push({ tone: b.tone, title: b.title, text: b.text });
        break;
    }
  });
  d.notes = d.notes.slice(0, 2);
  return d;
}

function GuideDigest({ article }: { article: Article }) {
  const digest = useMemo(() => buildDigest(article.blocks), [article.blocks]);

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        {digest.lead && (
          <p className="text-pretty text-[14px] leading-relaxed text-zinc-700">{digest.lead}</p>
        )}

        {digest.numbered && digest.numbered.length > 0 && (
          <div>
            <div className="label-mono mb-2 flex items-center gap-1.5 text-zinc-400">
              <ListOrdered className="size-3.5 text-orange-600" aria-hidden />
              Этапы
            </div>
            <ol className="grid gap-1.5">
              {digest.numbered.map((t, i) => (
                <li key={`${t}-${i}`} className="flex items-start gap-2.5 text-[13px] leading-snug text-zinc-700">
                  <span className="num mt-px inline-flex size-5 shrink-0 items-center justify-center border border-zinc-300 bg-white text-[10px] font-bold text-orange-600">
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
        )}

        {digest.bullets && digest.bullets.length > 0 && (
          <ul className="grid gap-1.5">
            {digest.bullets.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[13px] leading-snug text-zinc-700">
                <span aria-hidden className="mt-[7px] h-1.5 w-2.5 shrink-0 bg-orange-500" />
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-4 lg:col-span-5">
        {digest.checklist && (
          <div className="border border-zinc-200 bg-[#fafafa] p-3.5">
            <div className="label-mono flex items-center justify-between gap-2 text-zinc-500">
              <span className="flex items-center gap-1.5">
                <ListChecks className="size-3.5 text-orange-600" aria-hidden />
                {digest.checklist.title}
              </span>
              <span className="num text-zinc-400">{String(digest.checklist.items.length).padStart(2, "0")}</span>
            </div>
            <ul className="mt-2.5 grid gap-1.5" aria-label="Пункты чек-листа (статичный просмотр)">
              {digest.checklist.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-[12.5px] leading-snug text-zinc-600">
                  <span aria-hidden className="mt-[3px] size-3 shrink-0 border border-zinc-400 bg-white" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-2.5 border-t border-dashed border-zinc-200 pt-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-zinc-400">
              Отмечать пункты можно на странице материала
            </p>
          </div>
        )}

        {digest.table && (
          <div className="border border-zinc-200 bg-white p-3.5">
            <div className="label-mono flex items-center gap-1.5 text-zinc-500">
              <Table2 className="size-3.5 text-blue-600" aria-hidden />
              Таблица · {digest.table.rows} строк
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {digest.table.columns.map((c) => (
                <span
                  key={c}
                  className="border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-zinc-600"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {digest.notes.map((note, i) => {
          const Icon = NOTE_ICON[note.tone];
          return (
            <div key={i} className={cn("border-l-4 border p-3.5", NOTE_STYLE[note.tone])}>
              <div className="flex items-start gap-2.5">
                <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
                <div>
                  <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em]">
                    {note.title}
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-700">{note.text}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GuideAccordionItem({
  article,
  open,
  onToggle,
  index,
}: {
  article: Article;
  open: boolean;
  onToggle: () => void;
  index: number;
}) {
  const panelId = `guide-panel-${article.id}`;
  const buttonId = `guide-trigger-${article.id}`;

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...easeOutExpo, delay: Math.min(index, 6) * 0.04 }}
      className={cn(
        "relative border bg-white transition-colors duration-300",
        open ? "border-zinc-300 shadow-[0_28px_58px_-42px_rgba(24,24,27,0.45)]" : "border-zinc-200",
      )}
    >
      {/* Акцентная кромка раскрытого гайда */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 h-[2px] origin-left bg-orange-500 transition-transform duration-300",
          open ? "scale-x-100" : "scale-x-0",
        )}
      />

      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex w-full items-start gap-4 px-4 py-4 text-left transition-colors hover:bg-zinc-50 sm:px-5 sm:py-5"
        >
          <span
            aria-hidden
            className={cn(
              "num mt-0.5 hidden shrink-0 items-center justify-center border px-2 py-1 text-[11px] font-bold sm:inline-flex",
              open
                ? "border-orange-500 bg-orange-500 text-white"
                : "border-zinc-200 bg-zinc-50 text-zinc-400",
            )}
          >
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <Tag variant="accent">{ARTICLE_CATEGORY_LABELS[article.category]}</Tag>
              <span
                className={cn(
                  "inline-flex items-center border px-2 py-1 font-mono text-[10px] uppercase leading-none tracking-[0.12em]",
                  LEVEL_STYLES[article.level] ?? "border-zinc-300 bg-zinc-50 text-zinc-600",
                )}
              >
                {article.level}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                <Clock className="size-3" aria-hidden />
                {article.readTime} мин
              </span>
              <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 md:inline">
                обновлено {formatDateRu(article.updatedAt)}
              </span>
            </span>

            <span className="mt-2.5 block font-display text-[17px] font-semibold uppercase leading-tight tracking-tight text-zinc-900 transition-colors group-hover:text-orange-700 sm:text-xl">
              {article.title}
            </span>
            <span className="mt-1.5 line-clamp-2 block max-w-3xl text-[13px] leading-relaxed text-zinc-600">
              {article.excerpt}
            </span>
          </span>

          <span
            aria-hidden
            className={cn(
              "mt-1 inline-flex size-9 shrink-0 items-center justify-center border transition-colors",
              open
                ? "border-orange-500 bg-orange-500 text-white"
                : "border-zinc-200 bg-white text-zinc-500 group-hover:border-zinc-400 group-hover:text-zinc-900",
            )}
          >
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={springSnappy}
              className="inline-flex"
            >
              <ChevronDown className="size-4" />
            </motion.span>
          </span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="panel"
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-zinc-200 bg-[#fafafa] px-4 py-5 sm:px-5">
              <GuideDigest article={article} />

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {article.tags.map((t) => (
                    <span
                      key={t}
                      className="border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[10px] text-zinc-500"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/wiki/${article.slug}`}
                  className="group/open inline-flex items-center gap-2 border border-zinc-900 bg-zinc-900 px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:border-orange-500 hover:bg-orange-500"
                >
                  Читать полностью
                  <ArrowUpRight
                    aria-hidden
                    className="size-3.5 transition-transform duration-300 group-hover/open:-translate-y-0.5 group-hover/open:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
