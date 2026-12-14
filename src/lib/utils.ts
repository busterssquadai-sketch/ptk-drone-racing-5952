import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Склейка классов Tailwind с корректным разрешением конфликтов */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const RU_MONTHS = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

/** 2026-12-01 → «1 декабря 2026» (детерминированно, без Intl-зависимостей) */
export function formatDateRu(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return `${day} ${RU_MONTHS[month - 1] ?? ""} ${year}`.trim();
}

/** Число с ведущим нулём: 3 → «03» */
export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Русская плюрализация: pluralRu(5, ["час", "часа", "часов"]) */
export function pluralRu(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

/** Базовый URL сайта для metadata / sitemap */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/** Детерминированный «псевдослучайный» шум для OSD-вариаций (без Math.random) */
export function signalNoise(seed: number, amplitude = 1, phase = 0): number {
  const x = Math.sin(seed * 12.9898 + phase * 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2 * amplitude;
}
