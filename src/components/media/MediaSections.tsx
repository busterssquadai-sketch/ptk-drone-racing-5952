"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Clapperboard, Images } from "lucide-react";
import type { PhotoItem, VideoItem, VideoPlatform } from "@/lib/types";
import { cn, pad2 } from "@/lib/utils";
import { VideoCard, EmbedNotice } from "./VideoCard";
import { PhotoGallery } from "./PhotoGallery";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { StatusDot } from "@/components/ui/Tag";
import { easeOutExpo, springSnappy } from "@/lib/motion";

type PlatformFilter = "all" | VideoPlatform;
type MediaTab = "videos" | "photos";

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
        "relative inline-flex min-h-11 items-center gap-2 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors",
        active ? "text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
      )}
    >
      {active && (
        <m.span
          layoutId={layoutId}
          transition={springSnappy}
          className="absolute inset-0 bg-zinc-900"
        />
      )}
      <span className="relative">{children}</span>
      <span className={cn("num relative text-[10px]", active ? "text-orange-300" : "text-zinc-700")}>
        {pad2(count)}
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
  const [tab, setTab] = useState<MediaTab>("videos");
  const [platform, setPlatform] = useState<PlatformFilter>("all");
  const [tag, setTag] = useState<string>("all");
  const tabRefs = useRef<Record<MediaTab, HTMLButtonElement | null>>({ videos: null, photos: null });

  // Deep-link: /media#photos, /media#videos, /media#video-<id>
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (hash === "#photos") setTab("photos");
      else if (hash === "#videos" || hash.startsWith("#video-")) setTab("videos");
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const chooseTab = (next: MediaTab) => {
    setTab(next);
    const url = new URL(window.location.href);
    url.hash = next === "photos" ? "photos" : "videos";
    window.history.replaceState(null, "", url.toString());
  };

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

  const tabs: { value: MediaTab; label: string; icon: typeof Clapperboard; count: number; hint: string }[] = [
    {
      value: "videos",
      label: "Видео",
      icon: Clapperboard,
      count: videos.length,
      hint: "Адаптивные плееры YouTube и VK Видео",
    },
    {
      value: "photos",
      label: "Фото",
      icon: Images,
      count: photos.length,
      hint: "Галерея с лайтбоксом по клику",
    },
  ];

  return (
    <div>
      {/* ── Вкладки «Видео» / «Фото» ─────────────────────── */}
      <div className="relative border border-zinc-200 bg-white p-2">
        <OsdFrame tone="zinc" size={10} offset={-5} />
        <div
          role="tablist"
          aria-label="Разделы медиа"
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
            e.preventDefault();
            const idx = tabs.findIndex((t) => t.value === tab);
            const nextIdx =
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? tabs.length - 1
                  : (idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
            const next = tabs[nextIdx].value;
            chooseTab(next);
            tabRefs.current[next]?.focus();
          }}
          className="grid gap-1.5 sm:grid-cols-2"
        >
          {tabs.map((t) => {
            const active = tab === t.value;
            const Icon = t.icon;
            return (
              <button
                key={t.value}
                ref={(el) => {
                  tabRefs.current[t.value] = el;
                }}
                type="button"
                role="tab"
                id={`media-tab-${t.value}`}
                aria-selected={active}
                aria-controls={`${t.value}`}
                tabIndex={active ? 0 : -1}
                onClick={() => chooseTab(t.value)}
                className={cn(
                  "relative flex min-h-11 items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors",
                  active ? "text-white" : "text-zinc-700 hover:bg-zinc-100",
                )}
              >
                {active && (
                  <m.span
                    layoutId="media-tab-pill"
                    transition={springSnappy}
                    className="absolute inset-0 bg-zinc-900"
                  />
                )}
                <span className="relative flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center border",
                      active
                        ? "border-white/20 bg-white/10 text-orange-400"
                        : "border-zinc-200 bg-[#fafafa] text-zinc-500",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-display text-[17px] font-bold uppercase leading-none tracking-tight">
                      {t.label}
                    </span>
                    <span
                      className={cn(
                        "mt-1.5 block font-mono text-[9.5px] uppercase tracking-[0.08em]",
                        active ? "text-zinc-600" : "text-zinc-600",
                      )}
                    >
                      {t.hint}
                    </span>
                  </span>
                </span>
                <span
                  className={cn(
                    "num relative text-2xl font-bold",
                    active ? "text-orange-300" : "text-zinc-600",
                  )}
                >
                  {pad2(t.count)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {tab === "videos" ? (
          <m.section
            key="videos"
            id="videos"
            role="tabpanel"
            tabIndex={0}
            aria-labelledby="media-tab-videos"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={easeOutExpo}
            className="mt-10 scroll-mt-28 outline-none"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <span aria-hidden className="h-px w-8 bg-orange-500" />
                  <span className="label-mono text-zinc-500">
                    <span className="text-orange-700">01</span> / Видео
                  </span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-zinc-900 sm:text-3xl">
                  Записи <span className="text-orange-700">и разборы</span>
                </h2>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-zinc-600">
                  Адаптивные эмбеды YouTube и VK Видео: плеер подгружается по клику, превью — всегда
                  лёгкое. Подборка этапов, чемпионатов и разборов полётов.
                </p>
              </div>

              <div className="relative shrink-0 border border-zinc-200 bg-white p-1.5">
                <OsdFrame tone="zinc" size={8} offset={-4} />
                <div className="flex flex-wrap gap-1" role="group" aria-label="Площадка видео">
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

            <m.div layout className="mt-6 grid items-start gap-6 lg:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleVideos.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </AnimatePresence>
            </m.div>

            {visibleVideos.length === 0 && (
              <p className="mt-6 border border-dashed border-zinc-300 px-6 py-10 text-center font-mono text-xs uppercase tracking-[0.14em] text-zinc-500">
                На этой площадке пока нет роликов
              </p>
            )}
          </m.section>
        ) : (
          <m.section
            key="photos"
            id="photos"
            role="tabpanel"
            tabIndex={0}
            aria-labelledby="media-tab-photos"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={easeOutExpo}
            className="mt-10 scroll-mt-28 outline-none"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <span aria-hidden className="h-px w-8 bg-blue-600" />
                  <span className="label-mono text-zinc-500">
                    <span className="text-blue-700">02</span> / Фотогалерея
                  </span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-zinc-900 sm:text-3xl">
                  Плейты <span className="text-blue-700">и галерея</span>
                </h2>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-zinc-600">
                  {photos.length} иллюстративных OSD-плейтов: пит-зона, мастерская, трасса. Нажмите на
                  плейт, чтобы открыть крупно: работают стрелки ← →, Esc и Tab внутри окна.
                </p>
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Фильтр фото по тегам"
              >
                <button
                  type="button"
                  onClick={() => setTag("all")}
                  aria-pressed={tag === "all"}
                  className={cn(
                    "min-h-11 border px-3 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] transition-colors",
                    tag === "all"
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900",
                  )}
                >
                  Все · {pad2(photos.length)}
                </button>
                {tags.map(([t, count]) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTag(t)}
                    aria-pressed={tag === t}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 border px-3 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] transition-colors",
                      tag === t
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-zinc-300 bg-white text-zinc-600 hover:border-blue-300 hover:text-blue-700",
                    )}
                  >
                    {t}
                    <span className={cn("num text-[9.5px]", tag === t ? "text-blue-100" : "text-zinc-600")}>
                      {pad2(count)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
              <StatusDot tone="cobalt" pulse={false} />
              Показано {pad2(visiblePhotos.length)} из {pad2(photos.length)} · клавиши ← → переключают кадры
              <span className="ml-auto hidden items-center gap-1.5 sm:inline-flex">
                <Images className="size-3.5 text-blue-700" aria-hidden />
                Кликните по кадру для просмотра
              </span>
            </div>

            <div className="mt-5">
              <PhotoGallery photos={visiblePhotos} />
            </div>
          </m.section>
        )}
      </AnimatePresence>
    </div>
  );
}
