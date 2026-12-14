import type { Metadata } from "next";
import { Camera, Clapperboard, Film } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { MediaSections } from "@/components/media/MediaSections";
import { CtaBand } from "@/components/home/CtaBand";
import { getPhotos, getVideos, getTeamStats } from "@/lib/data";

export const metadata: Metadata = {
  title: "Медиа",
  description:
    "Галерея команды ПТК 5952: видео с соревнований и разборы полётов через адаптивные эмбеды YouTube и VK Видео, фотографии с трассы, из пит-зоны и мастерской.",
};

export default function MediaPage() {
  const videos = getVideos();
  const photos = getPhotos();
  const stats = getTeamStats();
  const yt = videos.filter((v) => v.platform === "youtube").length;
  const vk = videos.length - yt;

  return (
    <>
      <PageHero
        code="04"
        eyebrow="Медиа"
        title={
          <>
            Галерея <span className="text-orange-600">5952</span>
          </>
        }
        description="Видеозаписи этапов и разборов полётов, фото из пит-зоны и мастерской. Видео встроены через адаптивные эмбеды YouTube и VK — плеер грузится только по клику."
        meta={[
          { label: "Видео", value: `${videos.length} · YouTube ${yt} / VK ${vk}` },
          { label: "Фото", value: `${photos.length} кадров` },
          { label: "Обновлено", value: "Декабрь 2026" },
        ]}
        aside={
          <div className="lab-card p-5">
            <div className="flex items-center justify-between">
              <span className="label-mono text-zinc-500">Медиа-архив</span>
              <span className="label-mono text-orange-600">2026</span>
            </div>
            <ul className="mt-4 grid gap-px overflow-hidden border border-zinc-200 bg-zinc-200 sm:grid-cols-3">
              {[
                { icon: Clapperboard, k: "Видео", v: stats.videos, tone: "text-orange-600" },
                { icon: Camera, k: "Фото", v: stats.photos, tone: "text-blue-600" },
                { icon: Film, k: "Площадки", v: 2, tone: "text-zinc-900" },
              ].map(({ icon: Icon, k, v, tone }) => (
                <div key={k} className="bg-white px-3 py-4 text-center">
                  <Icon className={`mx-auto size-4 ${tone}`} aria-hidden />
                  <div className={`num mt-2 text-2xl font-bold leading-none ${tone}`}>
                    {String(v).padStart(2, "0")}
                  </div>
                  <div className="label-mono mt-1.5 text-zinc-400">{k}</div>
                </div>
              ))}
            </ul>
            <p className="mt-4 border-t border-zinc-200 pt-3.5 text-[12px] leading-relaxed text-zinc-500">
              Превью-плейты в фотогалерее — иллюстративные OSD-схемы команды. Их можно заменить на
              реальные снимки, сохранив имена файлов в <code className="font-mono text-zinc-700">public/media/</code>.
            </p>
          </div>
        }
      />

      <section className="bg-[#fafafa] py-12 sm:py-14 lg:py-16">
        <div className="container-x">
          <MediaSections videos={videos} photos={photos} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
