"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clapperboard, Images } from "lucide-react";
import type { PhotoItem, VideoItem, VideoPlatform } from "@/lib/types";
import { cn } from "@/lib/utils";
import { VideoCard, EmbedNotice } from "./VideoCard";
import { PhotoGallery } from "./PhotoGallery";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { StatusDot } from "@/components/ui/Tag";
import { springSnappy } from "@/lib/motion";

type PlatformFilter = "all" | VideoPlatform;

function FilterPill({
  active,
  layoutId,
  onClick,
  children,
  count,
}: {
  active: boolean;
  layoutId: string;
  onClick: () => void;
  children: React.ReactNode;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "relative inline-flex items-center gap-2 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors",
        active ? "text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
      )}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          transition={springSnappy}
          className="absolute inset-0 bg-zinc-900"
        />
      )}
      <span className="relative">{children}</span>
      <span className={cn("num relative text-[10px]", active ? "text-orange-400" : "text-zinc-400")}>
        {String(count).padStart(2, "0")}
      </span>
    </button>
  );
}

export function MediaSections({
  videos,
  photos,
}: {
  videos: VideoItem[];
  photos: PhotoItem[];
}) {
  const [platform, setPlatform] = useState<PlatformFilter>("all");
  const [tag, setTag] = useState<string>("all");

  const platformCounts = useMemo(
    () => ({
      all: videos.length,
      youtube: videos.filter((v) => v.platform === "youtube").length,
      vk: videos.filter((v) => v.platform === "vk").length,
    }),
    [videos],
  );

  const tags = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of photos) map.set(p.tag, (map.get(p.tag) ?? 0) + 1);
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [photos]);

  const visibleVideos = useMemo(
    () => videos.filter((v) => platform === "all" || v.platform === platform),
    [videos, platform],
  );

  const visiblePhotos = useMemo(
    () => photos.filter((p) => tag === "all" || p.tag === tag),
    [photos, tag],
  );

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* ── ВИДЕО ─────────────────────────────────────────── */}
      <section id="videos" className="scroll-mt-28">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-orange-500" />
              <span className="label-mono text-zinc-500">
                <span className="text-orange-600">01</span> / Видео
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-zinc-900 sm:text-3xl">
              Записи <span className="text-orange-600">и разборы</span>
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-zinc-600">
              Адаптивные эмбеды YouTube и VK Видео: плеер подгружается по клику, превью — всегда
              лёгкое. Подборка этапов, чемпионатов и разборов полётов.
            </p>
          </div>

          <div className="relative shrink-0 border border-zinc-200 bg-white p-1.5">
            <OsdFrame tone="zinc" size={8} offset={-4} />
            <div className="flex flex-wrap gap-1">
              <FilterPill
                active={platform === "all"}
                layoutId="media-platform-pill"
                onClick={() => setPlatform("all")}
                count={platformCounts.all}
              >
                Все
              </FilterPill>
              <FilterPill
                active={platform === "youtube"}
                layoutId="media-platform-pill"
                onClick={() => setPlatform("youtube")}
                count={platformCounts.youtube}
              >
                YouTube
              </FilterPill>
              <FilterPill
                active={platform === "vk"}
                layoutId="media-platform-pill"
                onClick={() => setPlatform("vk")}
                count={platformCounts.vk}
              >
                VK Видео
              </FilterPill>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <EmbedNotice />
        </div>

        <motion.div layout className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </AnimatePresence>
        </motion.div>

        {visibleVideos.length === 0 && (
          <p className="mt-6 border border-dashed border-zinc-300 px-6 py-10 text-center font-mono text-xs uppercase tracking-[0.14em] text-zinc-500">
            На этой площадке пока нет роликов
          </p>
        )}
      </section>

      {/* ── ФОТО ──────────────────────────────────────────── */}
      <section id="photos" className="scroll-mt-28">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-orange-600" />
              <span className="label-mono text-zinc-500">
                <span className="text-blue-600">02</span> / Фотогалерея
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-zinc-900 sm:text-3xl">
              Кадры <span className="text-blue-600">с трассы</span>
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-zinc-600">
              {photos.length} кадров из пит-зоны, мастерской и с трассы. Нажмите на фото, чтобы
              открыть крупно: работают стрелки ← → и Esc.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Фильтр фото по тегам">
            <button
              type="button"
              onClick={() => setTag("all")}
              aria-pressed={tag === "all"}
              className={cn(
                "border px-3 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] transition-colors",
                tag === "all"
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900",
              )}
            >
              Все · {String(photos.length).padStart(2, "0")}
            </button>
            {tags.map(([t, count]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(t)}
                aria-pressed={tag === t}
                className={cn(
                  "inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] transition-colors",
                  tag === t
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-zinc-300 bg-white text-zinc-600 hover:border-blue-300 hover:text-blue-700",
                )}
              >
                {t}
                <span className={cn("num text-[9.5px]", tag === t ? "text-blue-100" : "text-zinc-400")}>
                  {String(count).padStart(2, "0")}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
          <StatusDot tone="cobalt" pulse={false} />
          Показано {String(visiblePhotos.length).padStart(2, "0")} из {String(photos.length).padStart(2, "0")}
          <span className="ml-auto hidden items-center gap-1.5 sm:inline-flex">
            <Images className="size-3.5 text-blue-600" aria-hidden />
            <Clapperboard className="size-3.5 text-orange-600" aria-hidden />
            Кликните по кадру для просмотра
          </span>
        </div>

        <div className="mt-5">
          <PhotoGallery photos={visiblePhotos} />
        </div>
      </section>
    </div>
  );
}
