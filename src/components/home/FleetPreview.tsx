import Link from "next/link";
import { ArrowRight, ArrowUpRight, BatteryCharging, Gauge, Timer } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Tag, StatusDot } from "@/components/ui/Tag";
import { DroneSilhouette } from "@/components/ui/DroneSilhouette";
import { buttonClass } from "@/components/ui/Button";
import { getDrones } from "@/lib/data";
import { ACCENT } from "@/components/ui/accents";

/** Превью флота на главной: 3 борта разных классов */
export function FleetPreview() {
  const drones = getDrones();
  const picks = ["strela-75", "oska-35", "impuls-5"]
    .map((id) => drones.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <section className="relative border-b border-zinc-200 bg-[#fafafa] py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          code="02"
          eyebrow="Флот"
          title={
            <>
              Три класса — <span className="text-orange-600">одна школа</span>
            </>
          }
          description="От комнатного whoop до боевого 5-дюймовика. Все борта собраны и обслуживаются студентами группы 5952."
          aside={
            <Link href="/fleet" className={buttonClass("outline", "md")}>
              Весь каталог
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          }
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {picks.map((drone, i) => {
            const a = ACCENT[drone.accent];
            return (
              <Reveal key={drone.id} delay={i * 0.08}>
                <Link
                  href={`/fleet#${drone.id}`}
                  className="group relative flex h-full flex-col border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-[0_28px_60px_-38px_rgba(24,24,27,0.45)]"
                >
                  {/* Шапка карточки */}
                  <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
                    <span className="label-mono text-zinc-500">
                      {drone.board} <span className="mx-1 text-zinc-300">/</span>
                      <span className={a.text}>{drone.classLabel}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-600">
                      <StatusDot tone={drone.status === "active" ? "green" : drone.accent} />
                      {drone.statusLabel}
                    </span>
                  </div>

                  {/* Превью-силуэт */}
                  <div className="relative overflow-hidden border-b border-zinc-200 bg-[#fafafa]">
                    <DroneSilhouette
                      droneClass={drone.droneClass}
                      accent={drone.accent}
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <span
                      aria-hidden
                      className={`absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 bg-gradient-to-r ${a.gradient}`}
                    />
                  </div>

                  {/* Контент */}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-xl font-bold uppercase tracking-tight text-zinc-900">
                      {drone.name}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600">{drone.purpose}</p>

                    {/* Мини-ТТХ */}
                    <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden border border-zinc-200 bg-zinc-200">
                      {[
                        { icon: Gauge, k: "Vmax", v: `${drone.metrics.topSpeed}`, u: "км/ч" },
                        { icon: Timer, k: "Полёт", v: `${drone.metrics.flightTime}`, u: "мин" },
                        { icon: BatteryCharging, k: "T/W", v: `${drone.metrics.thrustToWeight}`, u: "" },
                      ].map(({ icon: Icon, k, v, u }) => (
                        <div key={k} className="bg-white px-2.5 py-2.5">
                          <dt className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400">
                            <Icon className="size-3" aria-hidden />
                            {k}
                          </dt>
                          <dd className="num mt-1 text-[17px] font-bold leading-none text-zinc-900">
                            {v}
                            {u && <span className="ml-1 font-mono text-[9px] font-medium text-zinc-400">{u}</span>}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-5 flex items-center justify-between">
                      <Tag variant="soft">{drone.specs.wheelbase}</Tag>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-800 transition-colors group-hover:text-orange-600">
                        ТТХ борта
                        <ArrowUpRight
                          aria-hidden
                          className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
