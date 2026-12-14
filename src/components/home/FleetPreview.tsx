"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Check,
  Gauge,
  Scale,
  Timer,
} from "lucide-react";
import type { Drone, DroneClass } from "@/lib/types";
import { CLASS_LABELS, CLASS_ORDER } from "@/lib/data";
import { cn, pad2 } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Tag, StatusDot } from "@/components/ui/Tag";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { DroneSilhouette } from "@/components/ui/DroneSilhouette";
import { ProtocolBadges } from "@/components/ui/ProtocolBadges";
import { buttonClass } from "@/components/ui/Button";
import { ACCENT } from "@/components/ui/accents";
import { easeOutExpo, springSnappy } from "@/lib/motion";

const CLASS_HINTS: Record<DroneClass, string> = {
  whoop: "65–75 мм · помещение",
  "35": "155–158 мм · техничные трассы",
  "5": "220–225 мм · боевой класс",
};

/**
 * Интерактивное превью флота на главной:
 * выбор класса → выбор борта внутри класса → карточка с ТТХ и протоколами.
 */
export function FleetPreview({ drones }: { drones: Drone[] }) {
  const [activeClass, setActiveClass] = useState<DroneClass>(CLASS_ORDER[0]);
  const [activeId, setActiveId] = useState<string>(
    () => drones.find((d) => d.droneClass === CLASS_ORDER[0])?.id ?? drones[0]?.id ?? "",
  );

  const byClass = useMemo(() => {
    const map: Record<DroneClass, Drone[]> = { whoop: [], "35": [], "5": [] };
    for (const d of drones) map[d.droneClass].push(d);
    return map;
  }, [drones]);

  const active = useMemo(
    () => drones.find((d) => d.id === activeId) ?? byClass[activeClass][0] ?? drones[0],
    [drones, activeId, activeClass, byClass],
  );

  const chooseClass = (cls: DroneClass) => {
    setActiveClass(cls);
    setActiveId(byClass[cls][0]?.id ?? "");
  };

  if (!active) return null;
  const a = ACCENT[active.accent];

  return (
    <section className="relative border-b border-zinc-200 bg-[#fafafa] py-16 sm:py-20 lg:py-24">
      <div aria-hidden className="absolute inset-0 bg-blueprint-fine opacity-60" />
      <div className="container-x relative">
        <SectionHeading
          code="02"
          eyebrow="Флот"
          title={
            <>
              Три класса — <span className="text-orange-600">одна школа</span>
            </>
          }
          description="От комнатного whoop до боевого 5-дюймовика. Выберите класс и борт — карточка покажет ТТХ, протоколы и закреплённый экипаж."
          aside={
            <Link href="/fleet" className={buttonClass("outline", "md")}>
              Весь каталог
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          }
        />

        <Reveal className="mt-12">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
            {/* ── Селектор класса ─────────────────────────────── */}
            <div className="lg:col-span-4">
              <div className="relative border border-zinc-200 bg-white p-2">
                <OsdFrame tone="zinc" size={10} offset={-5} />
                <div
                  role="tablist"
                  aria-label="Класс дрона"
                  aria-orientation="vertical"
                  className="flex flex-col gap-1.5"
                >
                  {CLASS_ORDER.map((cls, i) => {
                    const isActive = cls === activeClass;
                    return (
                      <button
                        key={cls}
                        type="button"
                        role="tab"
                        id={`fleet-tab-${cls}`}
                        aria-selected={isActive}
                        aria-controls="fleet-preview-panel"
                        onClick={() => chooseClass(cls)}
                        className={cn(
                          "relative flex items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors",
                          isActive ? "text-white" : "text-zinc-700 hover:bg-zinc-100",
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="fleet-preview-class-pill"
                            transition={springSnappy}
                            className="absolute inset-0 bg-zinc-900"
                          />
                        )}
                        <span className="relative">
                          <span className="block font-mono text-[10px] uppercase tracking-[0.14em] opacity-60">
                            C-{pad2(i + 1)}
                          </span>
                          <span className="mt-0.5 block font-display text-[17px] font-bold uppercase tracking-tight">
                            {CLASS_LABELS[cls]}
                          </span>
                          <span
                            className={cn(
                              "mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.08em]",
                              isActive ? "text-zinc-400" : "text-zinc-400",
                            )}
                          >
                            {CLASS_HINTS[cls]}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "num relative text-2xl font-bold",
                            isActive ? "text-orange-400" : "text-zinc-300",
                          )}
                        >
                          {pad2(byClass[cls].length)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Борта выбранного класса */}
              <div className="mt-3">
                <div className="label-mono mb-2 text-zinc-400">
                  Борта класса · {CLASS_LABELS[activeClass]}
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Выбор борта">
                  {byClass[activeClass].map((d) => {
                    const isActive = d.id === active.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setActiveId(d.id)}
                        aria-pressed={isActive}
                        className={cn(
                          "inline-flex items-center gap-2 border px-3 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] transition-colors",
                          isActive
                            ? "border-orange-500 bg-orange-50 text-orange-700"
                            : "border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "size-1.5 rounded-full",
                            d.status === "active"
                              ? "bg-emerald-500"
                              : d.status === "build"
                                ? "bg-orange-500"
                                : "bg-blue-600",
                          )}
                        />
                        {d.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 border-t border-dashed border-zinc-300 pt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] text-zinc-500">
                Все борта собраны и обслуживаются студентами группы 5952. Паспорт каждого борта —
                в{" "}
                <Link href="/fleet" className="text-orange-700 underline-offset-2 hover:underline">
                  каталоге флота
                </Link>
                .
              </div>
            </div>

            {/* ── Активная карточка борта ─────────────────────── */}
            <div className="lg:col-span-8">
              <div
                id="fleet-preview-panel"
                role="tabpanel"
                aria-labelledby={`fleet-tab-${activeClass}`}
                className="relative"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.article
                    key={active.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10, transition: { duration: 0.16 } }}
                    transition={easeOutExpo}
                    className="relative flex h-full flex-col border border-zinc-200 bg-white"
                  >
                    <OsdFrame tone={active.accent} size={14} offset={-1} className="z-30" />

                    {/* Шапка */}
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 sm:px-5">
                      <span className="label-mono flex items-center gap-2 text-zinc-500">
                        <span className="num text-zinc-900">{active.board}</span>
                        <span className="text-zinc-300">/</span>
                        <span className={a.text}>{active.classLabel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-600">
                        <StatusDot
                          tone={active.status === "active" ? "green" : active.accent}
                          pulse={active.status === "active"}
                        />
                        {active.statusLabel}
                      </span>
                    </div>

                    <div className="grid flex-1 gap-0 md:grid-cols-12">
                      {/* Превью-силуэт */}
                      <div className="relative overflow-hidden border-b border-zinc-200 bg-[#fafafa] md:col-span-5 md:border-b-0 md:border-r">
                        <DroneSilhouette droneClass={active.droneClass} accent={active.accent} />
                        <Tag variant="soft" className="absolute left-3 top-3">
                          {active.specs.wheelbase}
                        </Tag>
                      </div>

                      {/* Контент */}
                      <div className="flex flex-col p-5 md:col-span-7">
                        <h3 className="font-display text-2xl font-bold uppercase leading-none tracking-tight text-zinc-900">
                          {active.name}
                        </h3>
                        <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
                          {active.purpose}
                        </p>
                        <p className="mt-3 text-[13.5px] leading-relaxed text-zinc-600">
                          {active.tagline}
                        </p>

                        {/* Протоколы */}
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span className="label-mono text-zinc-400">Протоколы</span>
                          <ProtocolBadges protocols={active.protocols} />
                        </div>

                        {/* Мини-ТТХ */}
                        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden border border-zinc-200 bg-zinc-200 sm:grid-cols-4">
                          {[
                            { icon: Gauge, k: "Vmax", v: `${active.metrics.topSpeed}`, u: "км/ч" },
                            { icon: Timer, k: "Полёт", v: `${active.metrics.flightTime}`, u: "мин" },
                            { icon: BatteryCharging, k: "T/W", v: `${active.metrics.thrustToWeight}`, u: "" },
                            { icon: Scale, k: "Масса", v: `${active.metrics.weightGrams}`, u: "г" },
                          ].map(({ icon: Icon, k, v, u }) => (
                            <div key={k} className="bg-white px-3 py-2.5">
                              <dt className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400">
                                <Icon className="size-3" aria-hidden />
                                {k}
                              </dt>
                              <dd className="num mt-1 text-[18px] font-bold leading-none text-zinc-900">
                                {v}
                                {u && (
                                  <span className="ml-1 font-mono text-[9px] font-medium text-zinc-400">
                                    {u}
                                  </span>
                                )}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        {/* Особенность + ссылка */}
                        <div className="mt-5 flex flex-1 flex-wrap items-end justify-between gap-3 border-t border-zinc-200 pt-4">
                          <p className="flex max-w-md items-start gap-2 text-[12.5px] leading-snug text-zinc-700">
                            <Check className={cn("mt-0.5 size-3.5 shrink-0", a.text)} aria-hidden />
                            {active.highlights[0]}
                          </p>
                          <Link
                            href={`/fleet#${active.id}`}
                            className="group/link inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-800 transition-colors hover:border-orange-500 hover:bg-orange-500 hover:text-white"
                          >
                            Полные ТТХ
                            <ArrowUpRight
                              aria-hidden
                              className="size-3.5 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
