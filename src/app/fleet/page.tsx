import type { Metadata } from "next";
import { Boxes, Gauge, Layers, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { FleetCatalog } from "@/components/fleet/FleetCatalog";
import { CtaBand } from "@/components/home/CtaBand";
import { TrackDiagram, TRACK_GATES } from "@/components/ui/LapGraph";
import { Tag } from "@/components/ui/Tag";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { getDrones, getTeamStats, resolveCrew } from "@/lib/data";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { pluralRu } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Флот",
  description:
    "Каталог дронов команды ПТК 5952: whoop-микродроны, гоночные борта 3.5\" и 5\" Race. Фильтр по классам, полные ТТХ, пилоты и инженеры каждого борта.",
  path: "/fleet",
  og: "fleet",
});

const CLASS_INFO = [
  {
    code: "C-01",
    title: "Whoop · 65–75 мм",
    text: "Комнатный класс с защитой винтов. Безопасен для помещений, идеален для первых полётов и отработки газа.",
    icon: ShieldCheck,
  },
  {
    code: "C-02",
    title: "3.5\" · 155–158 мм",
    text: "Компактный гоночный класс: лёгкий, ремонтопригодный, проходит узкие связки ворот и техничные трассы.",
    icon: Layers,
  },
  {
    code: "C-03",
    title: "5\" Race · 220–225 мм",
    text: "Боевой класс больших трасс: 6S-питание, высокая тяговооружённость и максимальная скорость.",
    icon: Gauge,
  },
];

export default function FleetPage() {
  const drones = getDrones();
  const stats = getTeamStats();

  const avgSpeed = Math.round(
    drones.reduce((sum, d) => sum + d.metrics.topSpeed, 0) / Math.max(1, drones.length),
  );

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Флот", path: "/fleet" },
        ])}
      />
      <PageHero
        code="02"
        eyebrow="Наш флот"
        title={
          <>
            Борты <span className="text-orange-700">5952</span>
          </>
        }
        description={`${stats.drones} ${pluralRu(stats.drones, ["борт", "борта", "бортов"])} ${pluralRu(stats.classes, ["класса", "классов", "классов"])} — от комнатного whoop до боевого 5-дюймовика. У каждого борта есть паспорт: комплектация, ТТХ, закреплённый пилот и инженеры, которые за него отвечают.`}
        meta={[
          { label: "Бортов в каталоге", value: `${stats.drones} · в строю ${stats.activeDrones}` },
          { label: "Классы", value: "Whoop · 3.5\" · 5\" Race" },
          { label: "Средняя Vmax", value: `${avgSpeed} км/ч` },
        ]}
        aside={
          <div className="lab-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <Tag variant="accent">
                <Boxes className="size-3" aria-hidden />
                {'Схема трассы под 5"'}
              </Tag>
              <span className="label-mono text-zinc-600">PLAN VIEW</span>
            </div>
            <div className="relative bg-white p-2">
              <TrackDiagram accent="orange" lapTarget={stats.bestLap} gates={TRACK_GATES} />
              <OsdFrame tone="orange" size={10} offset={10} />
            </div>
            <div className="grid grid-cols-3 gap-px border-t border-zinc-200 bg-zinc-200">
              {[
                { k: "Ворот", v: String(TRACK_GATES) },
                { k: "Эталон", v: `${stats.bestLap} с` },
                { k: "Класс", v: "5\"" },
              ].map((row) => (
                <div key={row.k} className="bg-white px-3 py-2.5 text-center">
                  <div className="label-mono text-zinc-600">{row.k}</div>
                  <div className="num mt-1 text-sm font-bold text-zinc-900">{row.v}</div>
                </div>
              ))}
            </div>
          </div>
        }
      />

      {/* Классы бортов */}
      <section className="border-b border-zinc-200 bg-white py-14 sm:py-16">
        <div className="container-x">
          <div className="grid gap-px overflow-hidden border border-zinc-200 bg-zinc-200 lg:grid-cols-3">
            {CLASS_INFO.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.code} className="group bg-white p-6 transition-colors hover:bg-[#fafafa]">
                  <div className="flex items-center justify-between">
                    <span className="label-mono text-zinc-600 group-hover:text-orange-700">{c.code}</span>
                    <Icon className="size-5 text-zinc-600 transition-colors group-hover:text-orange-700" aria-hidden />
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold uppercase tracking-tight text-zinc-900">
                    {c.title}
                  </h2>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-600">{c.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Каталог с фильтром */}
      <section className="bg-[#fafafa] py-14 sm:py-16 lg:py-20">
        <div className="container-x">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-orange-500" />
              <span className="label-mono text-zinc-500">
                <span className="text-orange-700">01</span> / Каталог бортов
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-zinc-900 sm:text-3xl">
              Выбери класс
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-zinc-600">
              Фильтруйте борта по классу и раскрывайте карточку: полная таблица ТТХ, особенности,
              закреплённые пилоты и экипаж.
            </p>
          </div>

          <FleetCatalog
            drones={drones.map((d) => ({
              ...d,
              pilotRefs: resolveCrew(d.pilots),
              crewRefs: resolveCrew(d.crew),
            }))}
          />
        </div>
      </section>

      <div data-print="hide">
        <CtaBand />
      </div>
    </>
  );
}
