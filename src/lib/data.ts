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
 * Слой доступа к данным — единственный источник правды для портала.
 * JSON импортируется на этапе сборки (resolveJsonModule), поэтому все
 * страницы рендерятся статически — без запросов к БД на каждый визит.
 *
 * Формат файлов: { updatedAt: "YYYY-MM-DD", demo: boolean, note?: string, ...items }.
 * Любая статистика в UI (число людей, бортов, статей, побед, подиумов, налёт)
 * вычисляется здесь из массивов и никогда не дублируется в разметке.
 */

interface DatasetMeta<T> {
  updatedAt: string;
  demo?: boolean;
  note?: string;
  items: T;
}

type PilotsFile = DatasetMeta<Pilot[]> & { pilots: Pilot[] };
type DronesFile = DatasetMeta<Drone[]> & { drones: Drone[] };
type ArticlesFile = DatasetMeta<Article[]> & { articles: Article[] };
type MediaFile = DatasetMeta<{ videos: VideoItem[]; photos: PhotoItem[] }> & {
  videos: VideoItem[];
  photos: PhotoItem[];
};

const pilotsFile = pilotsJson as unknown as PilotsFile;
const dronesFile = dronesJson as unknown as DronesFile;
const articlesFile = articlesJson as unknown as ArticlesFile;
const mediaFile = mediaJson as unknown as MediaFile;

const pilots = pilotsFile.pilots;
const drones = dronesFile.drones;
const articles = articlesFile.articles;
const media = { videos: mediaFile.videos, photos: mediaFile.photos };

/** Дата последнего обновления данных — максимум из всех файлов */
export function getDataUpdatedAt(): string {
  const dates = [
    pilotsFile.updatedAt,
    dronesFile.updatedAt,
    articlesFile.updatedAt,
    mediaFile.updatedAt,
  ].filter(Boolean);
  return dates.sort().at(-1) ?? "2026-12-15";
}

/** Признак демонстрационных (концепт) данных — выводится в футере-дисклеймере */
export function isDemoData(): boolean {
  return Boolean(pilotsFile.demo || dronesFile.demo || mediaFile.demo);
}

/** Последняя дата обновления статей в базе знаний */
export function getWikiUpdatedAt(): string {
  return articles
    .map((a) => a.updatedAt)
    .sort()
    .at(-1) ?? getDataUpdatedAt();
}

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
  /** Лучший круг команды (минимум по пилотам), секунды строкой */
  bestLap: string;
  /** Площадки видео (уникальные платформы) */
  videoPlatforms: number;
  /** Учебные группы/подразделения, представленные в составе */
  groups: number;
}

export function getTeamStats(): TeamStats {
  const logs = pilots
    .map((p) => p.telemetry)
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const sum = (pick: (t: NonNullable<Pilot["telemetry"]>) => number) =>
    logs.reduce((acc, t) => acc + pick(t), 0);
  const bestLap = logs
    .map((t) => Number.parseFloat(t.bestLap))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b)[0];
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
    bestLap: bestLap !== undefined ? bestLap.toFixed(2) : "—",
    videoPlatforms: new Set(media.videos.map((v) => v.platform)).size,
    groups: new Set(pilots.map((p) => p.group)).size,
  };
}

/** Разрешение ссылок «пилот/экипаж» для карточки дрона */
export function resolveCrew(ids: string[]): { id: string; callsign: string; roleLabel: string }[] {
  return ids
    .map((id) => pilots.find((p) => p.id === id))
    .filter((p): p is Pilot => Boolean(p))
    .map((p) => ({ id: p.id, callsign: p.callsign, roleLabel: p.roleLabel }));
}
