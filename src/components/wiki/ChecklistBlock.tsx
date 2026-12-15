"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";
import { Check, ListChecks, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

/** Версия схемы ключей localStorage (смена формата = безопасный сброс) */
export const CHECKLIST_STORAGE_VERSION = "v1";

interface ChecklistBlockProps {
  items: string[];
  /** Базовый ключ (articleId + индекс блока); версия добавляется здесь */
  storageKey: string;
}

/**
 * Интерактивный чек-лист: отметки сохраняются в localStorage,
 * сверху — индикатор прогресса. Работает и как «распечатай и отметь».
 */
export function ChecklistBlock({ items, storageKey: baseKey }: ChecklistBlockProps) {
  const storageKey = `ptk5952:checklist:${CHECKLIST_STORAGE_VERSION}:${baseKey}`;
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === items.length) {
          const next = items.map((_, i) => Boolean(parsed[i]));
          // Синхронизация с localStorage после гидратации
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setChecked(next);
        }
      }
    } catch {
      /* приватный режим или повреждённые данные — игнорируем */
    }
    setHydrated(true);
  }, [items, storageKey]);

  const toggle = (index: number) => {
    setChecked((prev) => {
      const next = prev.map((v, i) => (i === index ? !v : v));
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* нет доступа к хранилищу — просто не сохраняем */
      }
      return next;
    });
  };

  const reset = () => {
    const empty = items.map(() => false);
    setChecked(empty);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* noop */
    }
  };

  const done = checked.filter(Boolean).length;
  const total = items.length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const complete = done === total && total > 0;

  return (
    <div
      className={cn(
        "relative border bg-white transition-colors",
        complete ? "border-emerald-400" : "border-zinc-300",
      )}
      data-hydrated={hydrated ? "true" : "false"}
    >
      {/* Шапка чек-листа */}
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-[#fafafa] px-4 py-2.5">
        <span className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-zinc-700">
          <ListChecks className={cn("size-4", complete ? "text-emerald-700" : "text-orange-700")} aria-hidden />
          Чек-лист
          <span className="text-zinc-300">/</span>
          <span className={cn("num", complete ? "text-emerald-700" : "text-orange-700")}>
            {done}/{total}
          </span>
        </span>
        <button
          type="button"
          onClick={reset}
          disabled={done === 0}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500 transition-colors hover:text-orange-700 disabled:pointer-events-none disabled:opacity-40"
        >
          <RotateCcw className="size-3" aria-hidden />
          Сбросить
        </button>
      </div>

      {/* Прогресс */}
      <div
        role="progressbar"
        aria-label="Прогресс чек-листа"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={`${done} из ${total}`}
        className="h-1.5 w-full bg-zinc-100"
      >
        <m.div
          className={cn("h-full", complete ? "bg-emerald-500" : "bg-orange-500")}
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
        />
      </div>

      {/* Пункты */}
      <ul className="divide-y divide-zinc-100">
        {items.map((item, i) => {
          const active = checked[i] ?? false;
          return (
            <li key={item}>
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-3 px-4 py-3 text-[14px] leading-snug transition-colors",
                  active ? "bg-emerald-50/60 text-zinc-500" : "text-zinc-800 hover:bg-zinc-50",
                )}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggle(i)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 flex size-[18px] shrink-0 items-center justify-center border transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-1",
                    active
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-zinc-400 bg-white text-transparent",
                  )}
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
                <span className={cn("transition-all", active && "line-through decoration-zinc-400")}>{item}</span>
              </label>
            </li>
          );
        })}
      </ul>

      {complete && (
        <div className="border-t border-emerald-200 bg-emerald-50 px-4 py-2.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          ✓ Чек-лист пройден — можно выходить на старт
        </div>
      )}
    </div>
  );
}
