"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowUpRight, Check, Clock, Play, X } from "lucide-react";
import type { VideoItem } from "@/lib/types";
import { cn, formatDateRu } from "@/lib/utils";
import { VideoPoster } from "./VideoPoster";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { easeOutExpo } from "@/lib/motion";

/** Разрешения iframe для адаптивных эмбедов YouTube / VK Видео */
const IFRAME_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";

function platformLabel(p: VideoItem["platform"]) {
  return p === "youtube" ? "YouTube" : "VK Видео";
}

/** Построение URL эмбеда с автозапуском после явного клика пользователя */
function autoplayEmbedUrl(video: VideoItem): string {
  if (video.platform === "youtube") {
    return `${video.embedUrl}${video.embedUrl.includes("?") ? "&" : "?"}autoplay=1`;
  }
  // VK video_ext.php: добавляем autoplay=1 (совместимо с vkvideo)
  const sep = video.embedUrl.includes("?") ? "&" : "?";
  return `${video.embedUrl}${sep}autoplay=1`;
}

export function VideoCard({ video }: { video: VideoItem }) {
  const [playing, setPlaying] = useState(false);

  return (
    <m.article
      id={`video-${video.id}`}
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={easeOutExpo}
      className="group relative flex scroll-mt-28 flex-col overflow-hidden border border-zinc-200 bg-white transition-shadow duration-300 hover:shadow-[0_34px_70px_-50px_rgba(24,24,27,0.55)]"
    >
      {/* Медиазона 16:9 */}
      <div className="relative aspect-video overflow-hidden border-b border-zinc-200 bg-[#f4f4f5]">
        <AnimatePresence mode="wait" initial={false}>
          {playing ? (
            <m.div
              key="player"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
            >
              <iframe
                src={autoplayEmbedUrl(video)}
                title={video.title}
                className="absolute inset-0 size-full"
                allow={IFRAME_ALLOW}
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                loading="lazy"
              />
              <button
                type="button"
                onClick={() => setPlaying(false)}
                className="absolute right-2 top-2 z-10 inline-flex min-h-9 items-center gap-1.5 border border-white/25 bg-zinc-900/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition-colors hover:bg-orange-700"
              >
                <X className="size-3.5" aria-hidden />
                Закрыть плеер
              </button>
            </m.div>
          ) : (
            <m.button
              key="poster"
              type="button"
              onClick={() => setPlaying(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 block size-full cursor-pointer text-left"
            >
              {/* Доступное имя = «Воспроизвести видео: <название>» + видимый текст
                  внутри кнопки (площадка, длительность) — это проходит axe
                  label-content-name-mismatch, в отличие от aria-label. */}
              <span className="sr-only">Воспроизвести видео: {video.title}. </span>
              <VideoPoster
                src={video.fallbackThumb}
                fallbackSrc={video.thumbnail}
                platformLabel={platformLabel(video.platform)}
                category={video.category}
                className="size-full"
                imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              {/* Вуаль для читаемости */}
              <span
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.05)_0%,rgba(15,23,42,0.42)_100%)]"
              />
              {/* Play-кнопка */}
              <span aria-hidden className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-orange-700 text-white shadow-[0_20px_44px_-14px_rgba(194,65,12,0.85)] transition-transform duration-300 group-hover:scale-110">
                <Play className="ml-0.5 size-6 fill-current" aria-hidden />
              </span>
              {/* Бейджи */}
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-zinc-900/20 bg-white/95 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-900">
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full",
                    video.platform === "youtube" ? "bg-red-500" : "bg-blue-600",
                  )}
                />
                {platformLabel(video.platform)}
              </span>
              {video.duration && (
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 border border-white/25 bg-zinc-900/75 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-sm">
                  <Clock className="size-3" aria-hidden />
                  {video.duration}
                </span>
              )}
              <OsdFrame tone="orange" size={12} offset={8} className="hidden sm:block" />
            </m.button>
          )}
        </AnimatePresence>
      </div>

      {/* Описание */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
          <span className="text-orange-700">{video.category}</span>
          <span>{formatDateRu(video.date)}</span>
        </div>
        <h3 className="mt-2.5 font-display text-lg font-bold uppercase leading-tight tracking-tight text-zinc-900">
          {video.title}
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-zinc-600">{video.description}</p>
        <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3.5">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-zinc-500">
            {video.author}
          </span>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-zinc-800 transition-colors hover:text-orange-700"
          >
            {playing ? "Открыть на площадке" : "Смотреть на площадке"}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>
    </m.article>
  );
}

/** Примечание о сторонних эмбедах (используется на /media) */
export function EmbedNotice() {
  return (
    <p className="flex items-start gap-2 border border-dashed border-zinc-300 px-4 py-3 text-[12.5px] leading-relaxed text-zinc-500">
      <Check className="mt-0.5 size-3.5 shrink-0 text-orange-700" aria-hidden />
      Плеер загружается только после нажатия на превью: страница не тянет сторонние скрипты до
      явного действия. Если площадка недоступна, ролик откроется по ссылке в новой вкладке.
    </p>
  );
}
