import type { ArticleCategory, DroneClass, DroneStatus, PilotRole } from "./types";

/**
 * Справочники подписей для фильтров (без импорта JSON-данных).
 * Вынесены из `@/lib/data`, чтобы клиентские компоненты не тянули
 * в браузерный бандл все датасеты (pilots/drones/articles/media) —
 * `data.ts` реэкспортирует эти константы для серверного кода.
 */

export const ROLE_LABELS: Record<PilotRole, string> = {
  pilot: "Пилоты",
  engineer: "Инженеры",
  circuit: "Схемотехники",
  software: "Программисты",
};

export const ROLE_ORDER: PilotRole[] = ["pilot", "engineer", "circuit", "software"];

export const CLASS_LABELS: Record<DroneClass, string> = {
  whoop: "Whoop",
  "35": "3.5\"",
  "5": "5\" Race",
};

export const CLASS_ORDER: DroneClass[] = ["whoop", "35", "5"];

export const STATUS_LABELS: Record<DroneStatus, string> = {
  active: "В строю",
  build: "В сборке / ремонте",
  training: "Учебный",
};

export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, string> = {
  basics: "Основы",
  checklists: "Чек-листы",
  regulations: "Регламенты",
  engineering: "Инженерия",
};

export const ARTICLE_CATEGORY_ORDER: ArticleCategory[] = [
  "basics",
  "checklists",
  "regulations",
  "engineering",
];
