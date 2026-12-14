import pilotsJson from "@/data/pilots.json";
import dronesJson from "@/data/drones.json";
import articlesJson from "@/data/articles.json";
import mediaJson from "@/data/media.json";
import type {
  Article,
  ArticleCategory,
  Drone,
  DroneClass,
  DroneStatus,
  PhotoItem,
  Pilot,
  PilotRole,
  VideoItem,
} from "./types";

/**
 * Слой доступа к данным.
 * JSON импортируется на этапе сборки (resolveJsonModule), поэтому все
 * страницы рендерятся статически — без запросов к БД на каждый визит.
 */

const pilots = pilotsJson as Pilot[];
const drones = dronesJson as Drone[];
const articles = articlesJson as Article[];
const media = mediaJson as { videos: VideoItem[]; photos: PhotoItem[] };

export function getPilots(): Pilot[] {
  return pilots;
}

export function getPilot(id: string): Pilot | undefined {
  return pilots.find((p) => p.id === id);
}

export function getDrones(): Drone[] {
  return drones;
}

export function getDrone(id: string): Drone | undefined {
  return drones.find((d) => d.id === id);
}

export function getArticles(): Article[] {
  return articles;
}

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getVideos(): VideoItem[] {
  return media.videos;
}

export function getPhotos(): PhotoItem[] {
  return media.photos;
}

/* ── Справочники для фильтров ────────────────────────────── */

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

/* ── Агрегированная телеметрия команды ───────────────────── */

export interface TeamStats {
  pilots: number;
  pilotRoles: number;
  drones: number;
  activeDrones: number;
  classes: number;
  articles: number;
  videos: number;
  photos: number;
  totalHours: number;
  /** Победы (1-е места) по телеметрии пилотов */
  wins: number;
  /** Подиумы (1–3 места) */
  podiums: number;
  /** Старты на соревнованиях */
  races: number;
}

export function getTeamStats(): TeamStats {
  const logs = pilots
    .map((p) => p.telemetry)
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const sum = (pick: (t: NonNullable<Pilot["telemetry"]>) => number) =>
    logs.reduce((acc, t) => acc + pick(t), 0);
  return {
    pilots: pilots.length,
    pilotRoles: new Set(pilots.map((p) => p.role)).size,
    drones: drones.length,
    activeDrones: drones.filter((d) => d.status === "active").length,
    classes: new Set(drones.map((d) => d.droneClass)).size,
    articles: articles.length,
    videos: media.videos.length,
    photos: media.photos.length,
    totalHours: sum((t) => t.hours),
    wins: sum((t) => t.wins),
    podiums: sum((t) => t.podiums),
    races: sum((t) => t.races),
  };
}

/** Разрешение ссылок «пилот/экипаж» для карточки дрона */
export function resolveCrew(ids: string[]): { id: string; callsign: string; roleLabel: string }[] {
  return ids
    .map((id) => pilots.find((p) => p.id === id))
    .filter((p): p is Pilot => Boolean(p))
    .map((p) => ({ id: p.id, callsign: p.callsign, roleLabel: p.roleLabel }));
}
