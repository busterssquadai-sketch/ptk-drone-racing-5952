"use client";

import type { ReactNode } from "react";
import { m } from "framer-motion";
import { easeOutExpo, viewportOnce } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "article" | "li" | "span";
  /** data-атрибуты (например, data-print="hide" для печатной версии) */
  "data-print"?: string;
}

/** Появление блока при прокрутке: fade + подъём */
export function Reveal({
  children,
  delay = 0,
  y = 22,
  className,
  as = "div",
  "data-print": dataPrint,
}: RevealProps) {
  const Comp = m[as];
  return (
    <Comp
      className={className}
      data-print={dataPrint}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ ...easeOutExpo, delay }}
    >
      {children}
    </Comp>
  );
}
