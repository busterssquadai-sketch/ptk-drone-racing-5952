import { Activity, Cpu, GraduationCap, Layers, Timer, Trophy } from "lucide-react";
import { Counter } from "@/components/ui/Counter";
import { Sparkline } from "@/components/ui/LapGraph";
import { getTeamStats } from "@/lib/data";
import type { TeamStats } from "@/lib/data";

interface Tile {
  code: string;
  label: string;
  icon: typeof Activity;
  tone: "orange" | "cobalt" | "zinc";
  delay: number;
  content: (s: TeamStats) => React.ReactNode;
  foot: string;
}

const TILES: Tile[] = [
  {
    code: "T-01",
    label: "Налёт команды",
    icon: Activity,
    tone: "orange",
    delay: 0,
    content: (s) => <Counter value={s.totalHours} suffix=" ч" className="text-orange-700" />,
    foot: "симулятор + реальные полёты",
  },
  {
    code: "T-02",
    label: "Бортов в каталоге",
    icon: Cpu,
    tone: "zinc",
    delay: 0.08,
    content: (s) => (
      <>
        <Counter value={s.drones} pad={2} className="text-zinc-900" />
        <span className="text-zinc-600"> / </span>
        <span className="text-emerald-700">
          <Counter value={s.activeDrones} pad={2} />
        </span>
      </>
    ),
    foot: "всего / в строю сейчас",
  },
  {
    code: "T-03",
    label: "Классов дронов",
    icon: Layers,
    tone: "cobalt",
    delay: 0.16,
    content: (s) => <Counter value={s.classes} pad={2} className="text-blue-700" />,
    foot: "Whoop · 3.5\" · 5\" Race",
  },
  {
    code: "T-04",
    label: "Человек в экипаже",
    icon: GraduationCap,
    tone: "zinc",
    delay: 0.24,
    content: (s) => <Counter value={s.pilots} pad={2} className="text-zinc-900" />,
    foot: "пилоты, инженеры, схемотехники, ПО",
  },
  {
    code: "T-05",
    label: "Победы и подиумы",
    icon: Trophy,
    tone: "orange",
    delay: 0.32,
    content: (s) => (
      <>
        <span className="text-orange-700">
          <Counter value={s.wins} pad={2} />
        </span>
        <span className="text-zinc-600"> / </span>
        <span className="text-zinc-900">
          <Counter value={s.podiums} pad={2} />
        </span>
      </>
    ),
    foot: "первые места / подиумы по логам пилотов",
  },
  {
    code: "T-06",
    label: "Лучший круг",
    icon: Timer,
    tone: "cobalt",
    delay: 0.4,
    content: (s) => (
      <span className="text-blue-700">
        {s.bestLap}
        <span className="ml-1 font-mono text-[0.5em] font-medium text-zinc-600">с</span>
      </span>
    ),
    foot: "лучший круг по логам пилотов",
  },
];

export function TelemetryStrip() {
  const stats = getTeamStats();

  return (
    <section aria-label="Телеметрия команды" className="relative border-b border-zinc-200 bg-[#f4f4f5]">
      <div aria-hidden className="absolute inset-0 bg-blueprint-dots opacity-40" />
      <div className="container-x relative py-8 sm:py-10">
        {/* Заголовок полосы */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-zinc-500">
            <span className="text-orange-700">TLM</span>
            <span aria-hidden className="h-px w-8 bg-zinc-300" />
            <span>Телеметрия команды · live-сводка</span>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <span className="label-mono text-zinc-600">SIGNAL</span>
            <Sparkline seed={3} width={120} height={22} tone="orange" className="w-[120px]" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden border border-zinc-200 bg-zinc-200 md:grid-cols-3 xl:grid-cols-6">
          {TILES.map((tile) => {
            const Icon = tile.icon;
            const valueColor =
              tile.tone === "orange"
                ? "text-orange-700"
                : tile.tone === "cobalt"
                  ? "text-blue-700"
                  : "text-zinc-900";
            return (
              <div
                key={tile.code}
                className="group relative flex flex-col justify-between gap-4 bg-white p-4 transition-colors duration-300 hover:bg-zinc-50 sm:p-5"
              >
                {/* Верхняя строка: код + иконка */}
                <div className="flex items-center justify-between">
                  <span className="label-mono text-zinc-600 transition-colors group-hover:text-orange-700">
                    {tile.code}
                  </span>
                  <Icon className="size-4 text-zinc-600 transition-colors group-hover:text-zinc-800" aria-hidden />
                </div>
                {/* Значение */}
                <div className={`num text-[28px] font-bold leading-none sm:text-[32px] ${valueColor}`}>
                  {tile.content(stats)}
                </div>
                {/* Подпись */}
                <div>
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-800">
                    {tile.label}
                  </div>
                  <div className="mt-1 text-[11.5px] leading-snug text-zinc-500">{tile.foot}</div>
                </div>
                {/* Нижняя засечка при наведении */}
                <span
                  aria-hidden
                  className="absolute bottom-0 left-0 h-[2px] w-0 bg-orange-500 transition-[width] duration-500 ease-out group-hover:w-full"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
