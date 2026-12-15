"use client";

import type { ReactNode } from "react";
import { LazyMotion } from "framer-motion";

/**
 * Провайдер лёгкого рантайма анимаций: компоненты используют `m.*` вместо
 * `motion.*`, а сами фичи (domMax) подгружаются асинхронным чанком.
 * Пока чанк не загрузился, элементы отображаются в конечном состоянии.
 *
 * Синхронный domMax проверялся (Lighthouse): +65 КБ на маршрут и LCP хуже
 * на ~0,5 с — поэтому фичи остаются ленивыми.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion
      features={() => import("@/lib/motion-features").then((mod) => mod.default)}
      strict
    >
      {children}
    </LazyMotion>
  );
}
