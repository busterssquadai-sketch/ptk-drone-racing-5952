"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  BatteryCharging,
  Check,
  Gauge,
  Scale,
  Timer,
  UserRound,
  Wrench,
} from "lucide-react";
import type { Drone, DroneClass } from "@/lib/types";
import { CLASS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { DroneSilhouette } from "@/components/ui/DroneSilhouette";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { ProtocolBadges } from "@/components/ui/ProtocolBadges";
import { StatusDot } from "@/components/ui/Tag";
import { ACCENT } from "@/components/ui/accents";
import { springSnappy, staggerContainer, staggerItem } from "@/lib/motion";

type ClassFilter = "all" | DroneClass;

export type PilotRef = { id: string; callsign: string; roleLabel: string };

const SPEC_ROWS: { key: keyof Drone["specs"]; label: string }[] = [
  { key: "wheelbase", label: "Колёсная база" },
  { key: "weight", label: "Полётная масса" },
  { key: "motors", label: "Моторы" },
  { key: "props", label: "Пропеллеры" },
  { key: "battery", label: "Аккумулятор" },
  { key: "fc", label: "Полётный контроллер" },
  { key: "esc", label: "ESC / регуляторы" },
  { key: "vtx", label: "Видеопередатчик" },
  { key: "rx", label: "Приёмник управления" },
  { key: "camera", label: "Камера" },
];

function DroneCard({
  drone,
  index,
  pilotRefs,
  crewRefs,
}: {
  drone: Drone;
  index: number;
  pilotRefs: PilotRef[];
  crewRefs: PilotRef[];
}) {
  const a = ACCENT[drone.accent];
  const statusTone =
    drone.status === "active" ? "text-emerald-700 border-emerald-300 bg-emerald-50" : drone.status === "build" ? "text-orange-700 border-orange-300 bg-orange-50" : "text-blue-700 border-blue-300 bg-blue-50";

  return (
    <m.article
      id={drone.id}
      data-index={index}
      layout
      variants={staggerItem}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, y: 14, transition: { duration: 0.22 } }}
      className="group relative flex scroll-mt-28 flex-col border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_34px_70px_-48px_rgba(24,24,27,0.55)]"
    >
      <OsdFrame tone={drone.accent} size={12} offset={-1} onHover className="z-30 hidden sm:block" />

      {/* Шапка карточки */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3">
        <span className="label-mono flex items-center gap-2 text-zinc-500">
          <span className="num text-zinc-900">{drone.board}</span>
          <span className="text-zinc-300">/</span>
          <span className={a.text}>{drone.classLabel}</span>
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em]",
            statusTone,
          )}
        >
          <StatusDot tone={drone.status === "active" ? "green" : drone.accent} pulse={drone.status === "active"} />
          {drone.statusLabel}
        </span>
      </div>

      {/* Силуэт-превью */}
      <div className="relative overflow-hidden border-b border-zinc-200 bg-[#fafafa]">
        <DroneSilhouette
          droneClass={drone.droneClass}
          accent={drone.accent}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        <span
          aria-hidden
          className={cn("absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 bg-gradient-to-r", a.gradient)}
        />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Название */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl font-bold uppercase leading-none tracking-tight text-zinc-900">
              {drone.name}
            </h3>
            <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
              {drone.purpose}
            </p>
          </div>
          <span
            aria-hidden
            className={cn(
              "mt-1 hidden size-9 shrink-0 items-center justify-center border sm:flex",
              a.borderSoft,
              a.bgSoft,
              a.text,
            )}
          >
            <Gauge className="size-4" />
          </span>
        </div>

        <p className="mt-4 text-[13.5px] leading-relaxed text-zinc-600">{drone.description}</p>

        {/* Протоколы и стек борта */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="label-mono text-zinc-600">Протоколы</span>
          <ProtocolBadges protocols={drone.protocols} />
        </div>

        {/* Ключевые метрики */}
        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden border border-zinc-200 bg-zinc-200 sm:grid-cols-4">
          {[
            { icon: Gauge, k: "Vmax", v: drone.metrics.topSpeed, u: "км/ч" },
            { icon: BatteryCharging, k: "T/W", v: drone.metrics.thrustToWeight, u: "" },
            { icon: Timer, k: "Полёт", v: drone.metrics.flightTime, u: "мин" },
            { icon: Scale, k: "Масса", v: drone.metrics.weightGrams, u: "г" },
          ].map(({ icon: Icon, k, v, u }) => (
            <div key={k} className="bg-[#fafafa] px-3 py-2.5">
              <dt className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-500">
                <Icon className="size-3 text-zinc-600" aria-hidden />
                {k}
              </dt>
              <dd className="num mt-1 text-[19px] font-bold leading-none text-zinc-900">
                {v}
                {u && <span className="ml-1 font-mono text-[9px] font-medium text-zinc-600">{u}</span>}
              </dd>
            </div>
          ))}
        </dl>

        {/* Особенности */}
        <ul className="mt-4 grid gap-1.5">
          {drone.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2 text-[13px] leading-snug text-zinc-700">
              <Check className={cn("mt-0.5 size-3.5 shrink-0", a.text)} aria-hidden />
              {h}
            </li>
          ))}
        </ul>

        {/* Таблица ТТХ */}
        <div className="mt-5">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
            <span className="label-mono text-zinc-500">
              <span className="text-zinc-300">{"//"}</span> Технические характеристики
            </span>
            <span className="label-mono text-zinc-600">SHEET {drone.board}</span>
          </div>
          <dl className="grid sm:grid-cols-2 sm:gap-x-6">
            {SPEC_ROWS.map((row) => (
              <div
                key={row.key}
                className="flex items-baseline justify-between gap-3 border-b border-dashed border-zinc-200 py-1.5"
              >
                <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-500">
                  {row.label}
                </dt>
                <dd className="text-right font-mono text-[11.5px] font-medium text-zinc-900">
                  {drone.specs[row.key]}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Пилоты и экипаж */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-200 pt-4">
          {pilotRefs.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="label-mono flex items-center gap-1.5 text-zinc-500">
                <UserRound className="size-3.5 text-orange-700" aria-hidden />
                Пилот
              </span>
              {pilotRefs.map((p) => (
                <Link
                  key={p.id}
                  href={`/team#${p.id}`}
                  className="border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-800 transition-colors hover:border-orange-300 hover:text-orange-700"
                >
                  {p.callsign}
                </Link>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="label-mono flex items-center gap-1.5 text-zinc-500">
              <Wrench className="size-3.5 text-blue-700" aria-hidden />
              Экипаж
            </span>
            {crewRefs.map((p) => (
              <Link
                key={p.id}
                href={`/team#${p.id}`}
                className="border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-zinc-600 transition-colors hover:border-blue-300 hover:text-blue-700"
              >
                {p.callsign}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </m.article>
  );
}

/** Борт + заранее разрешённые экипажи (resolveCrew выполняется на сервере) */
export type FleetDrone = Drone & { pilotRefs: PilotRef[]; crewRefs: PilotRef[] };

export function FleetCatalog({ drones }: { drones: FleetDrone[] }) {
  const [filter, setFilter] = useState<ClassFilter>("all");

  const counts = useMemo(() => {
    const map: Record<ClassFilter, number> = { all: drones.length, whoop: 0, "35": 0, "5": 0 };
    for (const d of drones) map[d.droneClass] += 1;
    return map;
  }, [drones]);

  const visible = useMemo(
    () => drones.filter((d) => filter === "all" || d.droneClass === filter),
    [drones, filter],
  );

  const filters: { value: ClassFilter; label: string; hint: string }[] = [
    { value: "all", label: "Все классы", hint: "Полный каталог" },
    { value: "whoop", label: CLASS_LABELS.whoop, hint: "65–75 мм · помещение" },
    { value: "35", label: CLASS_LABELS["35"], hint: "155–158 мм · техничные трассы" },
    { value: "5", label: CLASS_LABELS["5"], hint: "220–225 мм · боевой класс" },
  ];

  return (
    <div>
      {/* Фильтр по классам */}
      <div className="relative border border-zinc-200 bg-white p-2">
        <OsdFrame tone="zinc" size={10} offset={-5} />
        <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
          {filters.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                aria-pressed={active}
                className={cn(
                  "relative flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors",
                  active ? "text-white" : "text-zinc-700 hover:bg-zinc-100",
                )}
              >
                {active && (
                  <m.span
                    layoutId="fleet-filter-pill"
                    transition={springSnappy}
                    className="absolute inset-0 bg-zinc-900"
                  />
                )}
                <span className="relative">
                  <span className="block font-mono text-[11.5px] font-semibold uppercase tracking-[0.1em]">
                    {f.label}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.08em]",
                      active ? "text-zinc-600" : "text-zinc-600",
                    )}
                  >
                    {f.hint}
                  </span>
                </span>
                <span
                  className={cn(
                    "num relative text-xl font-bold",
                    active ? "text-orange-300" : "text-zinc-600",
                  )}
                >
                  {String(counts[f.value]).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Сводка по выдаче */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
        <span className="flex items-center gap-2">
          <StatusDot tone="orange" pulse={false} />
          Показано {String(visible.length).padStart(2, "0")} из {String(drones.length).padStart(2, "0")} бортов
        </span>
        <span className="hidden sm:inline">Сортировка: бортовой номер</span>
      </div>

      {/* Сетка карточек */}
      <m.div
        layout
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.05 }}
        className="mt-6 grid items-start gap-6 xl:grid-cols-2"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((drone, i) => (
            <DroneCard
              key={drone.id}
              drone={drone}
              index={i}
              pilotRefs={drone.pilotRefs}
              crewRefs={drone.crewRefs}
            />
          ))}
        </AnimatePresence>
      </m.div>

      {visible.length === 0 && (
        <p className="mt-6 border border-dashed border-zinc-300 px-6 py-10 text-center font-mono text-xs uppercase tracking-[0.14em] text-zinc-500">
          В этом классе бортов пока нет
        </p>
      )}
    </div>
  );
}
