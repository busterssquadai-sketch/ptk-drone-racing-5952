import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircuitBoard, Code2, Joystick, Wrench } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { TeamDirectory } from "@/components/team/TeamDirectory";
import { CtaBand } from "@/components/home/CtaBand";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClass } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { getPilots, getTeamStats, ROLE_LABELS, ROLE_ORDER } from "@/lib/data";
import { pluralRu } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Команда",
  description:
    "Состав команды гонок дронов ПТК НовГУ — группы 5952 (КСИК): пилоты, инженеры, схемотехники и бортовые программисты. Позывные, роли, сетап оборудования и телеметрия.",
  path: "/team",
  og: "team",
});

const ROLE_ICONS = {
  pilot: Joystick,
  engineer: Wrench,
  circuit: CircuitBoard,
  software: Code2,
} as const;

const ROLE_DESCRIPTIONS = {
  pilot: "Летают на боевых бортах, откатывают симулятор, разбирают заезды по логам и защищают честь колледжа на этапах.",
  engineer: "Собирают борта с нуля, чинят после крашей, отвечают за кевлар, кейс ЗИП и готовность техники к выезду.",
  circuit: "Проектируют питание и силовую часть, считают фильтры и тепло, следят за ресурсом аккумуляторов.",
  software: "Настраивают Betaflight и ELRS, читают логи, ведут портал команды и медиа-архив.",
} as const;

export default function TeamPage() {
  const pilots = getPilots();
  const stats = getTeamStats();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Команда", path: "/team" },
        ])}
      />
      <PageHero
        code="01"
        eyebrow="Команда"
        title={
          <>
            Экипаж <span className="text-orange-700">5952</span>
          </>
        }
        description={`${stats.pilots} ${pluralRu(stats.pilots, ["человек", "человека", "человек"])}, ${stats.pilotRoles} ${pluralRu(stats.pilotRoles, ["роль", "роли", "ролей"])}, один общий кейс с инструментом. Познакомьтесь с пилотами и инженерами группы 5952 — у каждого свой позывной, зона ответственности и сетап.`}
        meta={[
          { label: "Состав", value: `${stats.pilots} ${pluralRu(stats.pilots, ["человек", "человека", "человек"])}` },
          { label: "Роли", value: "Пилоты · Инженеры · Схемотехники · ПО" },
          { label: "Группа", value: `${SITE.group} · ${SITE.city}` },
        ]}
        aside={
          <div className="lab-card p-5">
            <div className="flex items-center justify-between">
              <span className="label-mono text-zinc-500">Структура экипажа</span>
              <Tag variant="accent">2026/27</Tag>
            </div>
            <ul className="mt-4 grid gap-px overflow-hidden border border-zinc-200 bg-zinc-200">
              {ROLE_ORDER.map((role) => {
                const Icon = ROLE_ICONS[role];
                const count = pilots.filter((p) => p.role === role).length;
                return (
                  <li key={role} className="flex items-center justify-between gap-3 bg-white px-3.5 py-3">
                    <span className="flex items-center gap-2.5">
                      <span className="flex size-8 items-center justify-center border border-zinc-200 bg-[#fafafa] text-zinc-700">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.1em] text-zinc-800">
                        {ROLE_LABELS[role]}
                      </span>
                    </span>
                    <span className="num text-lg font-bold text-orange-700">
                      {String(count).padStart(2, "0")}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-4">
              <span className="label-mono text-zinc-600">Налёт экипажа</span>
              <span className="num text-sm font-bold text-zinc-900">{stats.totalHours} ч</span>
            </div>
          </div>
        }
      />

      {/* Роли: как устроен полный цикл */}
      <section className="border-b border-zinc-200 bg-white py-14 sm:py-16">
        <div className="container-x">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-zinc-900 sm:text-3xl">
              {stats.pilotRoles === 4 ? "Четыре роли" : `${stats.pilotRoles} ${pluralRu(stats.pilotRoles, ["роль", "роли", "ролей"])}`}{" "}
              <span className="text-orange-700">— один цикл</span>
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-zinc-600">
              Борт проходит путь от схемы до старта. На каждом этапе — свой человек из группы 5952.
            </p>
          </div>

          <ol className="mt-8 grid gap-px overflow-hidden border border-zinc-200 bg-zinc-200 md:grid-cols-2 xl:grid-cols-4">
            {ROLE_ORDER.map((role, i) => {
              const Icon = ROLE_ICONS[role];
              return (
                <Reveal key={role} as="li" delay={i * 0.06} className="bg-white">
                  <div className="group flex h-full flex-col gap-3 p-5 transition-colors hover:bg-[#fafafa]">
                    <div className="flex items-center justify-between">
                      <span className="label-mono text-zinc-600">
                        STEP <span className="text-orange-700">0{i + 1}</span>
                      </span>
                      <Icon className="size-5 text-zinc-600 transition-colors group-hover:text-orange-700" aria-hidden />
                    </div>
                    <h3 className="font-display text-lg font-bold uppercase tracking-tight text-zinc-900">
                      {ROLE_LABELS[role]}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-zinc-600">{ROLE_DESCRIPTIONS[role]}</p>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Каталог участников с фильтром */}
      <section className="bg-[#fafafa] py-14 sm:py-16 lg:py-20">
        <div className="container-x">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-px w-8 bg-orange-500" />
                <span className="label-mono text-zinc-500">
                  <span className="text-orange-700">02</span> / Состав группы 5952
                </span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-zinc-900 sm:text-3xl">
                Карточки участников
              </h2>
            </div>
            <Link href="/contact" className={buttonClass("outline", "md")}>
              Хочу в экипаж
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>

          <TeamDirectory pilots={pilots} />

          <p className="mt-8 border-l-2 border-zinc-300 pl-4 text-[13px] leading-relaxed text-zinc-500">
            Состав обновляется каждый семестр: часть ребят уходит на практику, на их место приходят
            новички с курса. Если тебя ещё нет в списке — самое время{" "}
            <Link href="/contact" className="font-medium text-orange-700 underline-offset-4 hover:underline">
              отправить заявку
            </Link>
            .
          </p>
        </div>
      </section>

      <div data-print="hide">
        <CtaBand />
      </div>
    </>
  );
}
