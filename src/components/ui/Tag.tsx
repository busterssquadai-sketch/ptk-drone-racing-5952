import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TagProps {
  children: ReactNode;
  variant?: "outline" | "solid" | "soft" | "accent" | "cobalt";
  size?: "sm" | "md";
  className?: string;
}

const VARIANTS: Record<NonNullable<TagProps["variant"]>, string> = {
  outline: "border-zinc-300 bg-white/80 text-zinc-700",
  solid: "border-zinc-900 bg-zinc-900 text-white",
  soft: "border-zinc-200 bg-zinc-100 text-zinc-600",
  accent: "border-orange-300 bg-orange-50 text-orange-700",
  cobalt: "border-blue-300 bg-blue-50 text-blue-700",
};

/** Моноширинная техническая метка (тег/статус/класс) */
export function Tag({ children, variant = "outline", size = "sm", className }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap border font-mono uppercase leading-none tracking-[0.12em]",
        size === "sm" ? "px-2 py-1 text-[10px]" : "px-2.5 py-1.5 text-[11px]",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Статусная точка с пульсацией (декоративная, без JS) */
export function StatusDot({
  tone = "orange",
  pulse = true,
  className,
}: {
  tone?: "orange" | "cobalt" | "green" | "zinc";
  pulse?: boolean;
  className?: string;
}) {
  const color =
    tone === "orange"
      ? "bg-orange-500"
      : tone === "cobalt"
        ? "bg-blue-600"
        : tone === "green"
          ? "bg-emerald-500"
          : "bg-zinc-400";
  return (
    <span aria-hidden className={cn("relative inline-flex h-2 w-2 shrink-0", className)}>
      {pulse && (
        <span className={cn("absolute inset-0 rounded-full opacity-60 animate-ping-slow", color)} />
      )}
      <span className={cn("relative inline-flex h-2 w-2 rounded-full", color)} />
    </span>
  );
}
