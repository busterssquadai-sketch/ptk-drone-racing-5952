"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { PhotoItem } from "@/lib/types";
import { cn, formatDateRu } from "@/lib/utils";
import { easeOutExpo } from "@/lib/motion";

interface PhotoGalleryProps {
  photos: PhotoItem[];
}

/**
 * Сетка фото с модальным просмотром (lightbox):
 * клавиатура ← → Esc, счётчик кадров, блокировка прокрутки фона.
 */
export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [active, setActive] = useState<number | null>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setActive(null), []);
  const step = useCallback(
    (dir: 1 | -1) => {
      setActive((cur) => (cur === null ? cur : (cur + dir + photos.length) % photos.length));
    },
    [photos.length],
  );

  useEffect(() => {
    if (active === null) return;
    lastFocused.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // Фокус на кнопку закрытия для клавиатурных пользователей
    const t = window.setTimeout(() => closeButtonRef.current?.focus(), 30);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(t);
      lastFocused.current?.focus?.();
    };
  }, [active, close, step]);

  const current = active !== null ? photos[active] : null;

  return (
    <>
      {/* Сетка */}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, i) => {
          const featured = i === 0;
          return (
            <motion.li
              key={photo.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ ...easeOutExpo, delay: (i % 4) * 0.05 }}
              className={cn(featured && "col-span-2 row-span-2 sm:col-span-2 lg:col-span-2")}
            >
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Открыть фото: ${photo.caption}`}
                className="group relative block size-full overflow-hidden border border-zinc-200 bg-[#f4f4f5] text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_26px_50px_-34px_rgba(24,24,27,0.5)]"
              >
                {/* Фото: фиксированная пропорция ячейки */}
                <span className={cn("relative block w-full overflow-hidden", featured ? "aspect-[16/10]" : "aspect-[4/3]")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(24,24,27,0.62)_100%)] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  {/* Тег */}
                  <span className="absolute left-2.5 top-2.5 border border-white/20 bg-white/92 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-zinc-900">
                    {photo.tag}
                  </span>
                  {/* Иконка приближения */}
                  <span className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center border border-white/25 bg-zinc-900/60 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                    <Maximize2 className="size-3.5" aria-hidden />
                  </span>
                  {/* Подпись */}
                  <span className="absolute inset-x-0 bottom-0 p-3">
                    <span className="line-clamp-2 block text-[12.5px] font-medium leading-snug text-white">
                      {photo.caption}
                    </span>
                    <span className="mt-1 block font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/70">
                      {photo.location} · {formatDateRu(photo.date)}
                    </span>
                  </span>
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>

      {/* Модальный просмотр */}
      <AnimatePresence>
        {current && active !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Фото ${active + 1} из ${photos.length}: ${current.caption}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6"
          >
            {/* Затемнение (светлое, но контрастное для фокуса на кадре) */}
            <div
              aria-hidden
              className="absolute inset-0 bg-zinc-900/72 backdrop-blur-sm"
              onClick={close}
            />

            <motion.figure
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ ...easeOutExpo, duration: 0.35 }}
              className="relative z-10 flex max-h-full w-full max-w-5xl flex-col border border-zinc-200 bg-white shadow-[0_50px_120px_-40px_rgba(0,0,0,0.6)]"
            >
              {/* Верхняя панель */}
              <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-[#fafafa] px-4 py-2.5">
                <span className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-600">
                  <span className="num text-orange-600">
                    {String(active + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                  </span>
                  <span className="text-zinc-300">|</span>
                  <span className="truncate">{current.tag}</span>
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={close}
                  aria-label="Закрыть просмотр"
                  className="inline-flex size-9 items-center justify-center border border-zinc-300 bg-white text-zinc-700 transition-colors hover:border-orange-500 hover:text-orange-600"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Кадр */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#f4f4f5]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={current.id}
                    src={current.src}
                    alt={current.alt}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="max-h-[62vh] w-auto max-w-full object-contain sm:max-h-[68vh]"
                  />
                </AnimatePresence>

                {/* Стрелки */}
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Предыдущее фото"
                  className="absolute left-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center border border-zinc-300 bg-white/95 text-zinc-800 shadow-sm transition-colors hover:border-orange-500 hover:text-orange-600"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Следующее фото"
                  className="absolute right-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center border border-zinc-300 bg-white/95 text-zinc-800 shadow-sm transition-colors hover:border-orange-500 hover:text-orange-600"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>

              {/* Подпись */}
              <figcaption className="border-t border-zinc-200 bg-white px-4 py-3.5 sm:px-5">
                <p className="text-[14px] font-medium leading-snug text-zinc-900">{current.caption}</p>
                <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
                  <span>{current.location}</span>
                  <span className="text-zinc-300">/</span>
                  <span>{formatDateRu(current.date)}</span>
                  <span className="text-zinc-300">/</span>
                  <span>{current.credit}</span>
                </p>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
