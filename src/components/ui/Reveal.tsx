"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { easeOutExpo, viewportOnce } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "article" | "li" | "span";
}

/** Появление блока при прокрутке: fade + подъём */
export function Reveal({ children, delay = 0, y = 22, className, as = "div" }: RevealProps) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ ...easeOutExpo, delay }}
    >
      {children}
    </Comp>
  );
}
