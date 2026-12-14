"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  CircuitBoard,
  Code2,
  Flag,
  Joystick,
  Medal,
  Radio,
  Send,
  Timer,
  Trophy,
  Wrench,
} from "lucide-react";
import type { Pilot, PilotRole } from "@/lib/types";
import { ROLE_LABELS, ROLE_ORDER } from "@/lib/data";
import { cn } from "@/lib/utils";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { Tag, StatusDot } from "@/components/ui/Tag";
import { ACCENT } from "@/components/ui/accents";
import { easeOutExpo, springSnappy, staggerContainer, staggerItem } from "@/lib/motion";

const ROLE_ICONS: Record<PilotRole, typeof Joystick> = {
  pilot: Joystick,
  engineer: Wrench,
  circuit: CircuitBoard,
  software: Code2,
};

type Filter = "all" | PilotRole;

function PilotCard({ pilot, index }: { pilot: Pilot; index: number }) {
  const a = ACCENT[pilot.accent];
  const RoleIcon = ROLE_ICONS[pilot.role];
  const t = pilot.telemetry;

  return (
    <motion.article
      id={pilot.id}
      layout
      variants={staggerItem}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, y: 12, transition: { duration: 0.2 } }}
      className="group relative scroll-mt-28 border border-zinc-200 bg-white transition-shadow duration-300 hover:shadow-[0_30px_60px_-44px_rgba(24,24,27,0.5)]"
    >
      {/* Верхняя акцентная кромка */}
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-[3px]", a.bg)} />

      <div className="p-5 sm:p-6">
        {/* Шапка: монограмма, позывной, роль */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "relative flex size-14 shrink-0 items-center justify-center border font-display text-base font-bold",
                a.border,
                a.bgSoft,
                a.text,
              )}
            >
              {pilot.callsign.slice(0, 2)}
              <span aria-hidden className={cn("absolute -bottom-px -right-px size-2.5 border-b-2 border-r-2", a.bracket)} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={cn("font-display text-2xl font-bold uppercase leading-none tracking-tight", a.text)}>
                  {pilot.callsign}
                </h3>
                {pilot.captain && (
                  <Tag variant="accent" className="h-5">
                    <Flag className="size-2.5" aria-hidden />
                    Капитан
                  </Tag>
                )}
              </div>
              <p className="mt-1.5 text-[15px] font-semibold text-zinc-900">{pilot.name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
                <RoleIcon className={cn("size-3.5", a.text)} aria-hidden />
                {pilot.roleLabel}
              </p>
            </div>
          </div>
          <span className="hidden shrink-0 flex-col items-end gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 sm:flex">
            <span className="num text-zinc-700">{pilot.group}</span>
            <span>{pilot.course} курс</span>
            <span className="num mt-1 text-zinc-300">{String(index + 1).padStart(2, "0")}</span>
          </span>
        </div>

        {/* Цитата */}
        <blockquote className={cn("mt-5 border-l-2 pl-4 text-[14px] leading-relaxed text-zinc-700", a.bracket)}>
          «{pilot.quote}»
        </blockquote>

        {/* Телеметрия пилота */}
        {t && (
          <dl className="mt-5 grid grid-cols-5 gap-px overflow-hidden border border-zinc-200 bg-zinc-200">
            {[
              { icon: Activity, k: "Налёт", v: t.hours, u: "ч" },
              { icon: Timer, k: "Круг", v: t.bestLap, u: "с" },
              { icon: Radio, k: "Старты", v: t.races, u: "" },
              { icon: Trophy, k: "Победы", v: t.wins, u: "" },
              { icon: Medal, k: "Подиумы", v: t.podiums, u: "" },
            ].map(({ icon: Icon, k, v, u }) => (
              <div key={k} className="bg-[#fafafa] px-2.5 py-2.5">
                <dt className="flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-zinc-500">
                  <Icon className="size-3 text-zinc-400" aria-hidden />
                  {k}
                </dt>
                <dd className="num mt-1 text-[14px] font-bold leading-none text-zinc-900 sm:text-[17px]">
                  {v}
                  {u && <span className="ml-0.5 font-mono text-[8.5px] font-medium text-zinc-400 sm:text-[9px]">{u}</span>}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Специализация */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {pilot.focus.map((f) => (
            <span
              key={f}
              className="border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-zinc-600"
            >
              {f}
            </span>
          ))}
        </div>

        {/* Сетап оборудования */}
        <div className="mt-5">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
            <span className="label-mono text-zinc-500">
              <span className="text-zinc-300">{"//"}</span> Сетап и инструмент
            </span>
            <span className="label-mono text-zinc-400">EQ-{String(index + 1).padStart(2, "0")}</span>
          </div>
          <dl className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {pilot.gear.map((g) => (
              <div
                key={g.label}
                className="flex items-baseline justify-between gap-3 border-b border-dashed border-zinc-200 py-1.5 last:border-b-0"
              >
                <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-500">
                  {g.label}
                </dt>
                <dd className="text-right font-mono text-[11.5px] font-medium text-zinc-800">{g.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Подвал карточки */}
        {pilot.contact?.telegram && (
          <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-4">
            <span className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
              <Send className="size-3 text-blue-600" aria-hidden />
              Telegram
            </span>
            <span className="num text-[12px] font-semibold text-zinc-800">@{pilot.contact.telegram}</span>
          </div>
        )}
      </div>
    </motion.article>
  );
}

export function TeamDirectory({ pilots }: { pilots: Pilot[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(() => {
    const map: Record<Filter, number> = { all: pilots.length, pilot: 0, engineer: 0, circuit: 0, software: 0 };
    for (const p of pilots) map[p.role] += 1;
    return map;
  }, [pilots]);

  // Внутри выдачи — порядок «капитан → пилоты → инженеры → ...»
  const visible = useMemo(() => {
    const order: Record<PilotRole, number> = { pilot: 0, engineer: 1, circuit: 2, software: 3 };
    return pilots
      .filter((p) => filter === "all" || p.role === filter)
      .sort((x, y) => {
        if (x.captain && !y.captain) return -1;
        if (!x.captain && y.captain) return 1;
        return order[x.role] - order[y.role];
      });
  }, [pilots, filter]);

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "Все" },
    ...ROLE_ORDER.map((r) => ({ value: r as Filter, label: ROLE_LABELS[r] })),
  ];

  return (
    <div>
      {/* Панель фильтров */}
      <div className="relative border border-zinc-200 bg-white p-2">
        <OsdFrame tone="zinc" size={10} offset={-5} />
        <div className="flex flex-wrap items-center gap-1.5">
          {filters.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                aria-pressed={active}
                className={cn(
                  "relative inline-flex items-center gap-2 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors",
                  active ? "text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="team-filter-pill"
                    transition={springSnappy}
                    className="absolute inset-0 bg-zinc-900"
                  />
                )}
                <span className="relative">{f.label}</span>
                <span
                  className={cn(
                    "num relative text-[10px]",
                    active ? "text-orange-400" : "text-zinc-400",
                  )}
                >
                  {String(counts[f.value]).padStart(2, "0")}
                </span>
              </button>
            );
          })}
          <span className="ml-auto hidden items-center gap-2 px-2 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 sm:flex">
            <StatusDot tone="orange" pulse={false} />
            Показано {String(visible.length).padStart(2, "0")} / {String(pilots.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Сетка карточек */}
      <motion.div
        layout
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.05 }}
        className="mt-6 grid items-start gap-6 xl:grid-cols-2"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((pilot, i) => (
            <PilotCard key={pilot.id} pilot={pilot} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={easeOutExpo}
          className="mt-6 border border-dashed border-zinc-300 px-6 py-10 text-center font-mono text-xs uppercase tracking-[0.14em] text-zinc-500"
        >
          В этой категории пока никого нет
        </motion.p>
      )}
    </div>
  );
}
