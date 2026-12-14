"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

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

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Анимированный счётчик телеметрии.
 * SSR отдаёт финальное значение (SEO / без-JS), после гидратации
 * число «прокручивается» от 0 при попадании во вьюпорт.
 */
export function Counter({
  value,
  decimals = 0,
  pad = 0,
  prefix = "",
  suffix = "",
  duration = 1500,
  group = true,
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState<number>(value);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!inView || startedRef.current) return;
    startedRef.current = true;

    let raf = 0;

    if (reduceMotion) {
      raf = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(raf);
    }

    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(value * easeOutExpo(progress));
      if (progress < 1) raf = requestAnimationFrame(tick);
      else setDisplay(value);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduceMotion, value, duration]);

  return (
    <span ref={ref} className={className} aria-label={`${prefix}${value}${suffix}`}>
      <span aria-hidden>
        {prefix}
        {formatValue(display, decimals, pad, group)}
        {suffix}
      </span>
    </span>
  );
}
