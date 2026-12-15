"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Cpu,
  MapPin,
  Play,
  Radio,
  ScanLine,
  Signal,
  Trophy,
  Zap,
} from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Counter } from "@/components/ui/Counter";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { StatusDot } from "@/components/ui/Tag";
import { HERO_TELEMETRY, SITE } from "@/lib/site";
import { springSoft } from "@/lib/motion";

/* ── Кинетический заголовок ──────────────────────────────── */

const TITLE_LINES = [
  { text: "ГОНКИ", accent: false },
  { text: "ДРОНОВ", accent: false },
  { text: "ПТК 5952", accent: true },
];

function KineticTitle() {
  return (
    <h1 className="font-display text-[15vw] font-bold uppercase leading-[0.88] tracking-[-0.03em] text-zinc-900 sm:text-7xl lg:text-[4.9rem] xl:text-[5.6rem]">
      {TITLE_LINES.map((line, li) => (
        <span key={line.text} className="block overflow-hidden pb-[0.06em]">
          <span
            className={`kinetic-line inline-flex ${line.accent ? "text-orange-700" : "text-steel"}`}
            style={{ animationDelay: `${80 + li * 90}ms` }}
          >
            {line.text}
          </span>
        </span>
      ))}
    </h1>
  );
}

/* ── Псевдо-FPV HUD: «живые» показатели ──────────────────── */

interface HudState {
  speed: number;
  alt: number;
  rssi: number;
  battery: number;
  lap: number;
}

const INITIAL_HUD: HudState = { speed: 104, alt: 3.2, rssi: 98, battery: 22.4, lap: 46.2 };

function useHudSimulation(active: boolean, hostRef: React.RefObject<HTMLDivElement | null>) {
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);

  useEffect(() => {
    if (!active) return;
    const host = hostRef.current;
    // Анимация HUD работает только когда блок в зоне видимости:
    // вне экрана — ни одного кадра rAF (экономия батареи и CPU).
    let visible = true;
    const t0 = performance.now();
    // Не стартуем симуляцию в окно гидратации: HUD «оживает» через 1,2 с
    // после монтирования, чтобы не конкурировать с интерактивностью первой
    // загрузки. Обновление — по setInterval (4 тика/с), а не rAF: никакой
    // работы в кадре, когда блок вне экрана.
    const WARMUP_MS = 1200;
    const STEP_MS = 420;
    const timer = window.setInterval(() => {
      if (!visible) return;
      const now = performance.now();
      if (now - t0 < WARMUP_MS) return;
      const t = (now - t0) / 1000;
      const speed = Math.round(104 + 46 * Math.sin(t * 0.9) + 18 * Math.sin(t * 2.3 + 1));
      const alt = 3.2 + 1.15 * Math.sin(t * 1.3 + 0.5);
      const rssi = Math.round(98 - 3 * Math.abs(Math.sin(t * 0.7)));
      const battery = Math.max(21.4, 22.4 - t * 0.004);
      const lap = (46.2 + t * 0.62) % 60;
      setHud({ speed, alt, rssi, battery, lap });
    }, STEP_MS);
    const io =
      typeof IntersectionObserver !== "undefined" && host
        ? new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? true;
          })
        : null;
    if (io && host) io.observe(host);
    return () => {
      window.clearInterval(timer);
      io?.disconnect();
    };
  }, [active, hostRef]);

  return hud;
}

function HudCell({
  label,
  value,
  unit,
  tone = "zinc",
}: {
  label: string;
  value: string;
  unit?: string;
  tone?: "zinc" | "orange" | "cobalt" | "green";
}) {
  const valueColor =
    tone === "orange"
      ? "text-orange-700"
      : tone === "cobalt"
        ? "text-blue-700"
        : tone === "green"
          ? "text-emerald-700"
          : "text-zinc-900";
  return (
    <div className="border border-zinc-300 bg-white/85 px-2.5 py-1.5 backdrop-blur-sm">
      <div className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-zinc-500">{label}</div>
      <div className={`num mt-0.5 flex items-baseline gap-1 text-[15px] font-bold leading-none ${valueColor}`}>
        {value}
        {unit && <span className="font-mono text-[9px] font-medium text-zinc-600">{unit}</span>}
      </div>
    </div>
  );
}

/* ── Псевдо-видео окно ───────────────────────────────────── */

function FpvViewport({ lapTarget }: { lapTarget: string }) {
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const hud = useHudSimulation(!reduce, frameRef);

  // Параллакс-наклон за курсором (лёгкий, только на устройствах с мышью)
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 120, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 120, damping: 18 });
  const glareBackground = useTransform(
    rotateY,
    [-6, 6],
    [
      "radial-gradient(420px circle at 20% 30%, rgba(255,255,255,0.85), transparent 60%)",
      "radial-gradient(420px circle at 80% 30%, rgba(255,255,255,0.85), transparent 60%)",
    ],
  );

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * 10);
    rx.set(-py * 8);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const lapProgress = Math.min(100, (hud.lap / 60) * 100);

  return (
    <m.div
      ref={frameRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      initial={{ y: 18, scale: 0.99 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ ...springSoft, delay: 0.15 }}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className="relative"
    >
      {/* Подложка-тень «экрана» */}
      <div
        aria-hidden
        className="absolute -inset-2 -z-10 hidden border border-zinc-200 bg-zinc-100/70 sm:block"
      />

      <div
        aria-hidden
        className="fpv-scanline relative aspect-[4/3] w-full overflow-hidden border border-zinc-300 bg-white shadow-[0_40px_80px_-48px_rgba(24,24,27,0.5)] sm:aspect-[16/11]"
      >
        {/* «Видеопоток»: чертёж трассы + лёгкий дрейф камеры */}
        <m.div
          aria-hidden
          className="absolute inset-[-4%]"
          animate={reduce ? undefined : { scale: [1.04, 1.09, 1.04], x: ["0%", "-1.6%", "0%"], y: ["0%", "1.2%", "0%"] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src="/media/hero-track.webp"
            alt=""
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            draggable={false}
          />
        </m.div>

        {/* Мягкая вуаль, чтобы HUD читался */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(250,250,250,0.55)_100%)]"
        />
        {/* Блик, следующий за курсором */}
        <m.div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ background: glareBackground }}
        />

        {/* Центральный прицел */}
        <div aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative size-20 sm:size-24">
            <span className="absolute inset-0 rounded-full border border-zinc-900/25" />
            <m.span
              className="absolute inset-2 rounded-full border-2 border-dashed border-orange-500/70"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            />
            <span className="absolute left-1/2 top-1/2 h-5 w-px -translate-x-1/2 -translate-y-1/2 bg-zinc-900/40" />
            <span className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 -translate-y-1/2 bg-zinc-900/40" />
            <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500" />
          </div>
        </div>

        {/* Верхняя строка HUD */}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
          <div className="flex items-center gap-2">
            <span className="osd-pill border-zinc-900/30 bg-white/90 text-zinc-900">
              <StatusDot tone="orange" />
              REC
              <span className="num ml-1 text-zinc-600">00:46</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="osd-pill hidden border-zinc-900/30 bg-white/90 text-zinc-900 sm:inline-flex">
              <Radio className="size-3 text-blue-700" />
              CAM 01 · {HERO_TELEMETRY.band}
            </span>
            <span className="osd-pill border-emerald-300 bg-white/90 text-emerald-700">
              <Signal className="size-3" />
              {reduce ? "LQ 98" : `LQ ${hud.rssi}`}
            </span>
          </div>
        </div>

        {/* Левый столбец HUD */}
        <div className="absolute bottom-14 left-3 flex flex-col gap-1.5 sm:bottom-16 sm:left-4">
          <HudCell label="Скорость" value={String(reduce ? 104 : hud.speed).padStart(3, "0")} unit="км/ч" tone="orange" />
          <HudCell label="Высота" value={(reduce ? 3.2 : hud.alt).toFixed(1)} unit="м" />
        </div>

        {/* Правый столбец HUD */}
        <div className="absolute bottom-14 right-3 flex flex-col items-end gap-1.5 sm:bottom-16 sm:right-4">
          <HudCell
            label="Батарея 6S"
            value={`${(reduce ? 22.4 : hud.battery).toFixed(1)}`}
            unit="В"
            tone="green"
          />
          <div className="border border-zinc-300 bg-white/85 px-2.5 py-1.5 backdrop-blur-sm">
            <div className="text-right font-mono text-[8.5px] uppercase tracking-[0.16em] text-zinc-500">
              Лучший круг
            </div>
            <div className="num mt-0.5 text-[15px] font-bold leading-none text-blue-700">
              {lapTarget}
              <span className="ml-1 font-mono text-[9px] font-medium text-zinc-600">с</span>
            </div>
          </div>
        </div>

        {/* Нижняя панель: прогресс круга по секторам */}
        <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
          <div className="border border-zinc-900/20 bg-white/92 px-3 py-2 backdrop-blur-sm">
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-500">
              <span className="text-zinc-900">КРУГ 02 · {HERO_TELEMETRY.mode}</span>
              <span className="num">{reduce ? "46,2" : hud.lap.toFixed(1)} с</span>
            </div>
            <div className="relative mt-1.5 h-1.5 w-full overflow-hidden bg-zinc-200">
              <div
                className="absolute inset-y-0 left-0 bg-[repeating-linear-gradient(90deg,#f97316_0,#f97316_6px,transparent_6px,transparent_9px)]"
                style={{ width: `${reduce ? 77 : lapProgress}%` }}
              />
              {HERO_TELEMETRY.sectors.map((_, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="absolute top-0 h-full w-px bg-white"
                  style={{ left: `${((i + 1) / HERO_TELEMETRY.sectors.length) * 100}%` }}
                />
              ))}
            </div>
            <div className="mt-1 flex justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-zinc-600">
              {HERO_TELEMETRY.sectors.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Угловые засечки поверх «видео» */}
        <OsdFrame tone="orange" size={16} offset={8} className="z-30" />
      </div>

      {/* Подпись под «видео» */}
      <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
        <span className="flex items-center gap-2">
          <ScanLine className="size-3.5 text-orange-700" />
          FPV FEED · ЭТАЛОННАЯ ТРАССА ПОЛИГОНА
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <Play className="size-3" /> LAP {lapTarget}
        </span>
      </div>
    </m.div>
  );
}

/* ── Счётчики Hero (Framer Motion) ───────────────────────── */

export interface HeroStats {
  /** Суммарный налёт команды, часы */
  totalHours: number;
  /** Бортов в каталоге */
  drones: number;
  /** Победы (1-е места) по телеметрии пилотов */
  wins: number;
  /** Лучший круг команды, с (из телеметрии пилотов) */
  bestLap: string;
}

const HERO_COUNTERS: {
  key: "totalHours" | "drones" | "wins";
  label: string;
  icon: typeof Activity;
  pad: number;
  suffix: string;
  tone: string;
}[] = [
  { key: "totalHours", label: "Налёт часов", icon: Activity, pad: 0, suffix: " ч", tone: "text-orange-700" },
  { key: "drones", label: "Бортов в каталоге", icon: Cpu, pad: 2, suffix: "", tone: "text-zinc-900" },
  { key: "wins", label: "Победы", icon: Trophy, pad: 2, suffix: "", tone: "text-blue-700" },
];

function HeroCounters({ stats }: { stats: HeroStats }) {
  return (
    <dl className="mt-6 grid max-w-lg grid-cols-3 gap-px overflow-hidden border border-zinc-200 bg-zinc-200">
      {HERO_COUNTERS.map(({ key, label, icon: Icon, pad, suffix, tone }) => (
        <div key={key} className="bg-white px-3 py-3.5 sm:px-4">
          <dt className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-500">
            <Icon className="size-3.5 text-zinc-600" aria-hidden />
            {label}
          </dt>
          <dd className={`num mt-2 text-[24px] font-bold leading-none sm:text-[26px] ${tone}`}>
            <Counter value={stats[key]} pad={pad} suffix={suffix} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ── Карточка специальности 5952 КСИК ────────────────────── */

const SPECIALTY_SKILLS = [
  "Пилотирование FPV",
  "Сборка и пайка",
  "Схемотехника",
  "Betaflight и ELRS",
  "Медиа и трансляции",
];

function SpecialtyCard() {
  return (
    <div className="relative mt-6 border border-zinc-200 bg-white p-4 sm:p-5">
      <OsdFrame tone="cobalt" size={12} offset={-1} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center border border-blue-300 bg-blue-50 font-display text-[12px] font-bold leading-none text-blue-700">
            5952
          </span>
          <div>
            <div className="label-mono flex items-center gap-1.5 text-zinc-600">
              <span className="text-blue-700">СПЕЦ-01</span>
              <span aria-hidden className="h-px w-4 bg-zinc-300" />
              Специальность · набор открыт
            </div>
            <div className="mt-1.5 font-display text-xl font-bold uppercase leading-none tracking-tight text-zinc-900">
              5952 <span className="text-orange-700">КСИК</span>
            </div>
            <div className="mt-1.5 font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.1em] text-zinc-500">
              {SITE.department}
            </div>
            <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-600">
              {SITE.college} · {SITE.city}
            </div>
          </div>
        </div>
        <Link
          href="/team"
          className="inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-800 transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white"
        >
          Об экипаже
          <ArrowUpRight aria-hidden className="size-3.5" />
        </Link>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5 border-t border-zinc-200 pt-3.5">
        {SPECIALTY_SKILLS.map((skill) => (
          <span
            key={skill}
            className="border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-zinc-600"
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Hero ────────────────────────────────────────────────── */

const ROTATING = ["ПИЛОТ", "ИНЖЕНЕР", "СХЕМОТЕХНИК", "ПРОГРАММИСТ"];

function RotatingRole() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % ROTATING.length), 2200);
    return () => clearInterval(id);
  }, [reduce]);
  return (
    <span className="relative inline-flex h-[1.25em] min-w-[9.5em] overflow-hidden align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={ROTATING[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 inline-flex items-center font-semibold text-orange-700"
        >
          {ROTATING[index]}
        </m.span>
      </AnimatePresence>
    </span>
  );
}

export function Hero({ stats }: { stats: HeroStats }) {
  const lapTarget = stats.bestLap;
  return (
    <section className="relative overflow-hidden border-b border-zinc-200">
      {/* Фон: blueprint + затухание */}
      <div aria-hidden className="absolute inset-0 bg-blueprint opacity-90" />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(250,250,250,0.2)_0%,rgba(250,250,250,0.86)_62%,#fafafa_100%)]"
      />
      {/* Тонкие вертикальные направляющие контейнера */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="container-x relative h-full">
          <span className="absolute inset-y-0 left-8 w-px bg-zinc-200/80" />
          <span className="absolute inset-y-0 right-8 w-px bg-zinc-200/80" />
        </div>
      </div>

      <div className="container-x relative grid gap-12 pb-14 pt-10 sm:pb-20 sm:pt-14 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-16">
        {/* Левая колонка */}
        <div className="flex flex-col justify-center lg:col-span-6 xl:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="osd-pill border-zinc-300 text-zinc-800">
              <StatusDot tone="orange" />
              Сезон 2026/27 · открыт набор
            </span>
            <span className="osd-pill border-zinc-200 text-zinc-500">
              <MapPin className="size-3 text-orange-700" />
              {SITE.city}
            </span>
          </div>

          <div className="mt-6">
            <KineticTitle />
          </div>

          <div className="mt-6 max-w-xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
              Команда Политехнического колледжа НовГУ · группа 5952
            </p>
            <p className="mt-3 text-pretty text-base leading-relaxed text-zinc-600 sm:text-lg">
              Мы проектируем, собираем и пилотируем FPV-дроны. В команде найдётся место каждому:{" "}
              <RotatingRole />
              <span className="block">
                Собираем борты своими руками, летаем на симуляторах и на трассе, выступаем на
                соревнованиях и учим новичков с нуля.
              </span>
            </p>
          </div>

          <HeroCounters stats={stats} />

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" prefetch={false} className={buttonClass("primary", "lg")}>
              Вступить в команду
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link href="/fleet" prefetch={false} className={buttonClass("outline", "lg")}>
              Смотреть флот
              <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-zinc-200 border-y border-zinc-200 py-4">
            {[
              { icon: Zap, label: "Класс бортов", value: "Whoop · 3.5\" · 5\"" },
              { icon: Radio, label: "Управление", value: HERO_TELEMETRY.link },
              { icon: ScanLine, label: "Видео", value: HERO_TELEMETRY.band },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="px-3 first:pl-0 last:pr-0">
                <dt className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-500">
                  <Icon className="size-3 text-orange-700" />
                  {label}
                </dt>
                <dd className="num mt-1.5 text-[12.5px] font-semibold text-zinc-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Правая колонка: FPV-окно + карточка специальности */}
        <div className="lg:col-span-6 xl:col-span-6">
          <FpvViewport lapTarget={lapTarget} />
          <SpecialtyCard />
        </div>
      </div>
    </section>
  );
}
