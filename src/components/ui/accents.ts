import type { Accent } from "@/lib/types";

/**
 * Карты акцентных классов. Значения — литеральные строки Tailwind,
 * чтобы JIT-компилятор гарантированно включил их в сборку.
 */
export const ACCENT = {
  orange: {
    text: "text-orange-700",
    textStrong: "text-orange-700",
    bg: "bg-orange-500",
    bgSoft: "bg-orange-50",
    border: "border-orange-300",
    borderSoft: "border-orange-200",
    ring: "ring-orange-500/25",
    bracket: "border-orange-500",
    gradient: "from-orange-500 to-orange-400",
    glow: "shadow-[0_18px_40px_-24px_rgba(249,115,22,0.65)]",
  },
  cobalt: {
    text: "text-blue-700",
    textStrong: "text-blue-700",
    bg: "bg-blue-600",
    bgSoft: "bg-blue-50",
    border: "border-blue-300",
    borderSoft: "border-blue-200",
    ring: "ring-blue-500/25",
    bracket: "border-blue-600",
    gradient: "from-blue-600 to-blue-500",
    glow: "shadow-[0_18px_40px_-24px_rgba(37,99,235,0.6)]",
  },
} as const satisfies Record<Accent, Record<string, string>>;

export type AccentTone = Accent | "zinc";

export const TONE_BRACKET: Record<AccentTone, string> = {
  orange: "border-orange-500",
  cobalt: "border-blue-600",
  zinc: "border-zinc-400",
};
