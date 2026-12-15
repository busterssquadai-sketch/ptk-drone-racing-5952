"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  m,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

interface CounterProps {
  value: number;
  /** Знаков после запятой */
  decimals?: number;
  /** Минимальная ширина целой части (ведущие нули): 2 → «04» */
  pad?: number;
  /** Префикс/суффикс */
  prefix?: string;
  suffix?: string;
  /** Длительность анимации, мс */
  duration?: number;
  /** Задержка старта, мс */
  delay?: number;
  /** Разделять тысячи пробелом (русская типографика) */
  group?: boolean;
  className?: string;
}

function formatValue(n: number, decimals: number, pad: number, group: boolean): string {
  const fixed = n.toFixed(decimals);
  const [intPart, fracPart] = fixed.split(".");
  let intStr = intPart;
  if (group) {
    intStr = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F");
  }
  if (pad > 0) {
    const digitsOnly = intStr.replace(/\D/g, "");
    if (digitsOnly.length < pad) {
      intStr = intStr.padStart(pad, "0");
    }
  }
  return fracPart !== undefined ? `${intStr},${fracPart}` : intStr;
}

/**
 * Анимированный счётчик телеметрии на Framer Motion.
 *
 * Число живёт в MotionValue, а текст в DOM обновляется напрямую через
 * подписку motion-элемента — без ре-рендеров React на каждом кадре.
 * SSR отдаёт финальное значение (SEO / без-JS), после гидратации
 * счётчик «прокручивается» от 0 при попадании во вьюпорт.
 * При prefers-reduced-motion анимация отключается — сразу финальное число.
 */
export function Counter({
  value,
  decimals = 0,
  pad = 0,
  prefix = "",
  suffix = "",
  duration = 1500,
  delay = 0,
  group = true,
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();

  // Стартовое значение — финальное: совпадает с SSR-разметкой и не мигает без JS
  const raw = useMotionValue(value);
  const text = useTransform(raw, (n) => formatValue(n, decimals, pad, group));
  const startedRef = useRef(false);

  useEffect(() => {
    if (!inView || startedRef.current) return;
    startedRef.current = true;

    if (reduceMotion) {
      raw.set(value);
      return;
    }

    raw.set(0);
    const controls = animate(raw, value, {
      duration: duration / 1000,
      delay: delay / 1000,
      ease: [0.16, 1, 0.3, 1],
      onComplete: () => raw.set(value),
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value, duration, delay, raw]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">
        {prefix}
        {value.toLocaleString("ru-RU")}
        {suffix}
      </span>
      <span aria-hidden>
        {prefix}
        <m.span>{text}</m.span>
        {suffix}
      </span>
    </span>
  );
}
