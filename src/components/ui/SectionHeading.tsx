"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { easeOutExpo, viewportOnce } from "@/lib/motion";

interface SectionHeadingProps {
  /** Технический код секции: «01 / СОСТАВ» */
  code?: string;
  /** Надзаголовок */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  /** Дополнительный контент справа (кнопка, счётчик и т.п.) */
  aside?: ReactNode;
  className?: string;
  titleClassName?: string;
}

/** Заголовок секции в инженерной стилистике: код, рубленая линия, крупный титул */
export function SectionHeading({
  code,
  eyebrow,
  title,
  description,
  align = "left",
  aside,
  className,
  titleClassName,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <motion.div
        className={cn("max-w-3xl", centered && "flex flex-col items-center")}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={easeOutExpo}
      >
        {(code || eyebrow) && (
          <div
            className={cn(
              "mb-4 flex items-center gap-3",
              centered && "justify-center",
            )}
          >
            <span aria-hidden className="h-px w-8 bg-orange-500" />
            <span className="label-mono text-zinc-500">
              {code && <span className="text-orange-600">{code}</span>}
              {code && eyebrow && <span className="mx-2 text-zinc-300">/</span>}
              {eyebrow}
            </span>
          </div>
        )}
        <h2
          className={cn(
            "font-display text-balance text-3xl font-semibold uppercase leading-[1.05] tracking-tight text-zinc-900 sm:text-4xl lg:text-[2.75rem]",
            titleClassName,
          )}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-zinc-600 sm:text-lg">
            {description}
          </p>
        )}
      </motion.div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}
