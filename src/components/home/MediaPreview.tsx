import Link from "next/link";
import { ArrowRight, Play, Images, Clapperboard } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Tag } from "@/components/ui/Tag";
import { buttonClass } from "@/components/ui/Button";
import { getVideos, getPhotos } from "@/lib/data";
import { VideoPoster } from "@/components/media/VideoPoster";

/** Превью медиа: крупная «видеокарточка» + коллаж фото */
export function MediaPreview() {
  const videos = getVideos();
  const photos = getPhotos();
  const lead = videos[0];
  const strip = [photos[0], photos[3], photos[1], photos[12]].filter(Boolean);

  return (
    <section className="relative border-b border-zinc-200 bg-white py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          code="05"
          eyebrow="Медиа"
          title={
            <>
              Скорость <span className="text-orange-600">в кадре</span>
            </>
          }
          description="Записи соревнований, разборы полётов и фото из пит-зоны. Видео — через адаптивные эмбеды YouTube и VK."
          aside={
            <Link href="/media" className={buttonClass("outline", "md")}>
              Вся галерея
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          }
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Ведущий ролик */}
          <Reveal className="lg:col-span-7">
            <Link
              href={`/media#video-${lead.id}`}
              className="group relative flex h-full flex-col overflow-hidden border border-zinc-300 bg-[#fafafa]"
            >
              <div className="relative aspect-video overflow-hidden border-b border-zinc-200">
                <VideoPoster
                  src={lead.thumbnail}
                  fallbackSrc={lead.fallbackThumb}
                  platformLabel={lead.platform === "youtube" ? "YouTube" : "VK Видео"}
                  category={lead.category}
                  className="size-full"
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(250,250,250,0.15),rgba(24,24,27,0.35))]"
                />
                <span className="absolute left-4 top-4 osd-pill border-zinc-900/30 bg-white/95 text-zinc-900">
                  <Clapperboard className="size-3 text-orange-600" />
                  {lead.platform === "youtube" ? "YouTube" : "VK Видео"} · {lead.category}
                </span>
                <span className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-orange-500 text-white shadow-[0_18px_40px_-12px_rgba(234,88,12,0.8)] transition-transform duration-300 group-hover:scale-110">
                  <Play className="ml-0.5 size-6 fill-current" aria-hidden />
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-xl font-bold uppercase leading-tight tracking-tight text-zinc-900">
                  {lead.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-zinc-600">{lead.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
                  <span>{lead.author}</span>
                  <span className="text-orange-600 group-hover:text-orange-700">Смотреть →</span>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Коллаж фото */}
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="flex h-full flex-col gap-4">
              <div className="grid flex-1 grid-cols-2 gap-4">
                {strip.map((p, i) => (
                  <Link
                    key={p.id}
                    href="/media#photos"
                    className={`group relative overflow-hidden border border-zinc-200 bg-[#f4f4f5] ${
                      i === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.src}
                      alt={p.alt}
                      className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      loading="lazy"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(24,24,27,0.55),transparent)] px-3 pb-2 pt-8 font-mono text-[10px] uppercase tracking-[0.12em] text-white">
                      {p.tag}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="flex items-center justify-between border border-zinc-200 bg-[#f4f4f5] px-4 py-3">
                <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-700">
                  <Images className="size-3.5 text-orange-600" aria-hidden />
                  {photos.length} фото · {videos.length} видео
                </span>
                <Tag variant="cobalt">YouTube + VK</Tag>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
