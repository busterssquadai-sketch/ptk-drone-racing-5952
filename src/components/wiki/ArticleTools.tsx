"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Link2, Printer } from "lucide-react";

/**
 * Кнопки статьи: «Скопировать ссылку» (Web Share API на мобильных,
 * иначе clipboard с фолбэком) и «Печать / PDF» (window.print + @media print).
 */
export function ArticleTools({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const announce = useCallback(() => {
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  }, []);

  const copy = useCallback(async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      announce();
    } catch {
      // Фолбэк для старых браузеров / iframe без clipboard-write
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        announce();
      } catch {
        /* ничего не остаётся — ссылка видна в адресной строке */
      }
      document.body.removeChild(ta);
    }
  }, [announce]);

  const btn =
    "inline-flex min-h-11 items-center gap-2 border border-zinc-300 bg-white px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-800 transition-colors hover:border-orange-600 hover:text-orange-800";

  return (
    <div className="mt-6 flex flex-wrap items-center gap-2" data-print="hide">
      <button type="button" onClick={copy} className={btn} aria-describedby={undefined}>
        {copied ? (
          <Check className="size-4 text-emerald-700" aria-hidden />
        ) : (
          <Link2 className="size-4" aria-hidden />
        )}
        {copied ? "Ссылка скопирована" : "Скопировать ссылку"}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className={btn}
        title={`Распечатать или сохранить в PDF: ${title}`}
      >
        <Printer className="size-4" aria-hidden />
        Печать / PDF
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Ссылка на материал скопирована в буфер обмена" : ""}
      </span>
    </div>
  );
}
