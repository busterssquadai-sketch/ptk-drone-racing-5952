import { Cpu, MonitorPlay, RadioTower, Tv, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProtocolMeta {
  icon: LucideIcon;
  className: string;
}

/**
 * Визуальные коды протоколов и стека борта.
 * Ключи совпадают со строками в `drones.json → protocols`.
 */
const PROTOCOL_META: Record<string, ProtocolMeta> = {
  ELRS: {
    icon: RadioTower,
    className: "border-orange-300 bg-orange-50 text-orange-700",
  },
  Crossfire: {
    icon: RadioTower,
    className: "border-orange-300 bg-orange-50 text-orange-700",
  },
  HDZero: {
    icon: MonitorPlay,
    className: "border-blue-300 bg-blue-50 text-blue-700",
  },
  Analog: {
    icon: Tv,
    className: "border-zinc-300 bg-zinc-50 text-zinc-600",
  },
  Betaflight: {
    icon: Cpu,
    className: "border-zinc-300 bg-zinc-50 text-zinc-700",
  },
  BLHeli_32: {
    icon: Zap,
    className: "border-zinc-300 bg-zinc-50 text-zinc-600",
  },
};

const FALLBACK: ProtocolMeta = {
  icon: Cpu,
  className: "border-zinc-300 bg-zinc-50 text-zinc-600",
};

/** Бейджи протоколов борта: ELRS / Crossfire, HDZero / Analog, Betaflight, BLHeli_32 */
export function ProtocolBadges({
  protocols,
  className,
}: {
  protocols: string[];
  className?: string;
}) {
  if (protocols.length === 0) return null;
  return (
    <ul
      aria-label="Протоколы и стек борта"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
    >
      {protocols.map((p) => {
        const meta = PROTOCOL_META[p] ?? FALLBACK;
        const Icon = meta.icon;
        return (
          <li
            key={p}
            className={cn(
              "inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.1em]",
              meta.className,
            )}
          >
            <Icon className="size-3" aria-hidden />
            {p}
          </li>
        );
      })}
    </ul>
  );
}
