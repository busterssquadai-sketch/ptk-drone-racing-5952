import { cn } from "@/lib/utils";
import type { AccentTone } from "./accents";
import { TONE_BRACKET } from "./accents";

interface OsdFrameProps {
  /** Тон угловых засечек */
  tone?: AccentTone;
  /** Размер засечки в px (сторона квадрата) */
  size?: number;
  /** Длина «плеча» засечки */
  arm?: number;
  /** Смещение засечек наружу от контейнера */
  offset?: number;
  /** Показывать только при наведении родителя с классом `group` */
  onHover?: boolean;
  className?: string;
}

/**
 * OSD-разметка: четыре угловые засечки поверх контейнера.
 * Чистый CSS — не требует клиентского JS.
 */
export function OsdFrame({
  tone = "zinc",
  size = 12,
  arm = 12,
  offset = -1,
  onHover = false,
  className,
}: OsdFrameProps) {
  const border = TONE_BRACKET[tone];
  const base = cn(
    "pointer-events-none absolute transition-all duration-300 ease-out",
    onHover ? "opacity-50 group-hover:opacity-100" : "opacity-100",
  );
  const corners = [
    { key: "tl", style: { top: offset, left: offset, borderTopWidth: 2, borderLeftWidth: 2 } },
    { key: "tr", style: { top: offset, right: offset, borderTopWidth: 2, borderRightWidth: 2 } },
    { key: "bl", style: { bottom: offset, left: offset, borderBottomWidth: 2, borderLeftWidth: 2 } },
    { key: "br", style: { bottom: offset, right: offset, borderBottomWidth: 2, borderRightWidth: 2 } },
  ] as const;

  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0 z-20", className)}>
      {corners.map((c) => (
        <span
          key={c.key}
          className={cn(base, border)}
          style={{ width: onHover ? size - 2 : size, height: onHover ? size - 2 : size, ...c.style }}
        />
      ))}
      {/* Микро-маркеры по центру сторон: техническая привязка */}
      <span
        className={cn("absolute left-1/2 hidden -translate-x-1/2 sm:block", border, base)}
        style={{ top: offset - 1, width: arm, height: 1, borderTopWidth: 1 }}
      />
      <span
        className={cn("absolute left-1/2 hidden -translate-x-1/2 sm:block", border, base)}
        style={{ bottom: offset - 1, width: arm, height: 1, borderTopWidth: 1 }}
      />
    </span>
  );
}
