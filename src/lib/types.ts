/**
 * Типы данных портала ПТК 5952.
 * Источник данных — типизированные JSON-файлы в src/data/.
 */

export type Accent = "orange" | "cobalt";

/* ── Пилоты / экипаж ─────────────────────────────────────── */

export type PilotRole = "pilot" | "engineer" | "circuit" | "software";

export interface GearItem {
  label: string;
  value: string;
}

export interface PilotTelemetry {
  /** Налёт в часах (симулятор + реальные полёты) */
  hours: number;
  /** Лучший круг на эталонной трассе, секунды */
  bestLap: string;
  /** Количество стартов */
  races: number;
  /** Победы (первые места) */
  wins: number;
  /** Подиумы (1–3 места) */
  podiums: number;
}

export interface Pilot {
  id: string;
  callsign: string;
  name: string;
  role: PilotRole;
  roleLabel: string;
  course: number;
  group: string;
  captain?: boolean;
  quote: string;
  focus: string[];
  gear: GearItem[];
  telemetry?: PilotTelemetry;
  accent: Accent;
  contact?: { telegram?: string };
}

/* ── Флот ────────────────────────────────────────────────── */

export type DroneClass = "whoop" | "35" | "5";
export type DroneStatus = "active" | "build" | "training";

export interface DroneSpecs {
  wheelbase: string;
  weight: string;
  motors: string;
  props: string;
  battery: string;
  fc: string;
  esc: string;
  vtx: string;
  rx: string;
  camera: string;
}

export interface DroneMetrics {
  /** Максимальная скорость, км/ч */
  topSpeed: number;
  /** Тяговооружённость (T/W) */
  thrustToWeight: number;
  /** Время полёта, мин */
  flightTime: number;
  /** Полётная масса, г */
  weightGrams: number;
}

export interface Drone {
  id: string;
  board: string;
  name: string;
  droneClass: DroneClass;
  classLabel: string;
  purpose: string;
  status: DroneStatus;
  statusLabel: string;
  tagline: string;
  description: string;
  specs: DroneSpecs;
  metrics: DroneMetrics;
  highlights: string[];
  /** Протоколы и стек борта: ELRS / TBS Crossfire, HDZero / Analog, Betaflight, BLHeli_32 */
  protocols: string[];
  /** id пилотов из pilots.json */
  pilots: string[];
  /** id инженеров из pilots.json */
  crew: string[];
  accent: Accent;
}

/* ── База знаний ─────────────────────────────────────────── */

export type ArticleCategory = "basics" | "checklists" | "regulations" | "engineering";

export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "checklist"; items: string[] }
  | { type: "steps"; items: { title: string; text: string }[] }
  | { type: "callout"; tone: "info" | "warning" | "danger"; title: string; text: string }
  | { type: "table"; columns: string[]; rows: string[][] };

export interface Article {
  id: string;
  slug: string;
  category: ArticleCategory;
  level: string;
  title: string;
  excerpt: string;
  readTime: number;
  /** Дата первой публикации (ISO, YYYY-MM-DD). Если не задана — берётся updatedAt. */
  publishedAt?: string;
  updatedAt: string;
  tags: string[];
  blocks: ArticleBlock[];
}

/* ── Медиа ───────────────────────────────────────────────── */

export type VideoPlatform = "youtube" | "vk";

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  platform: VideoPlatform;
  /** Публичная ссылка на ролик */
  url: string;
  /** ID ролика на площадке */
  videoId: string;
  /** Готовый URL для iframe-эмбеда */
  embedUrl: string;
  /** Превью (для YouTube — i.ytimg.com, для VK может отсутствовать) */
  thumbnail?: string;
  /** Локальный постер-запасной вариант (OSD-плейт из public/media) */
  fallbackThumb?: string;
  author: string;
  /** Длительность в формате mm:ss или h:mm:ss */
  duration?: string;
  category: string;
  date: string;
}

export interface PhotoItem {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  location: string;
  date: string;
  tag: string;
  credit: string;
}
