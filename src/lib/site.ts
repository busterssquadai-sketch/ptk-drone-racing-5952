/**
 * Общие константы портала: навигация, контакты, ссылки.
 */

export const SITE = {
  name: "ПТК 5952",
  teamName: "Гонки дронов · ПТК НовГУ",
  fullName: "Команда гонок дронов ПТК НовГУ · группа 5952 (КСИК)",
  description:
    "Веб-портал команды гонок дронов Политехнического колледжа НовГУ: состав группы 5952 (КСИК), флот FPV-дронов, база знаний, медиа и набор в команду.",
  city: "Великий Новгород",
  college: "Политехнический колледж НовГУ",
  department: "Специальность 09.02.01 · Компьютерные системы и комплексы (КСИК)",
  group: "5952",
  email: "team5952@novsu.ru",
  /** Официальный Telegram-бот команды: принимает заявки с формы и отвечает на вопросы */
  telegramBot: "ptk5952dronebot",
  location: "Великий Новгород, ул. Большая Санкт-Петербургская",
  coordinates: "58.5213° N · 31.2697° E",
} as const;

export const NAV_ITEMS = [
  { href: "/", label: "Главная", code: "00" },
  { href: "/team", label: "Команда", code: "01" },
  { href: "/fleet", label: "Флот", code: "02" },
  { href: "/wiki", label: "База знаний", code: "03" },
  { href: "/media", label: "Медиа", code: "04" },
  { href: "/contact", label: "Контакты", code: "05" },
] as const;

export type NavHref = (typeof NAV_ITEMS)[number]["href"];

export interface ExternalLink {
  label: string;
  handle: string;
  href: string;
  description: string;
  kind: "telegram" | "bot" | "vk" | "youtube" | "github" | "mail" | "site";
}

/**
 * Внешние площадки команды.
 * TODO(команда): заменить на реальные ссылки сообщества 5952.
 */
export const EXTERNAL_LINKS: ExternalLink[] = [
  {
    label: "Telegram-бот команды",
    handle: `@${SITE.telegramBot}`,
    href: `https://t.me/${SITE.telegramBot}`,
    description: "Принимает заявки с сайта и отвечает на первые вопросы",
    kind: "bot",
  },
  {
    label: "Telegram-канал",
    handle: "@ptk5952_fpv",
    href: "https://t.me/ptk5952_fpv",
    description: "Анонсы тренировок, выездов и разборы полётов",
    kind: "telegram",
  },
  {
    label: "VK-сообщество",
    handle: "vk.com/ptk5952_fpv",
    href: "https://vk.com/ptk5952_fpv",
    description: "Фотоотчёты, записи трансляций и новости команды",
    kind: "vk",
  },
  {
    label: "YouTube / VK Video",
    handle: "PTK 5952 FPV",
    href: "https://vkvideo.ru/@ptk5952_fpv",
    description: "Видео с этапов, onboard-записи и обучающие ролики",
    kind: "youtube",
  },
  {
    label: "Почта команды",
    handle: SITE.email,
    href: `mailto:${SITE.email}`,
    description: "Для официальных запросов и приглашений на соревнования",
    kind: "mail",
  },
  {
    label: "НовГУ · ПТК",
    handle: "novsu.ru",
    href: "https://novsu.ru/",
    description: "Политехнический колледж Новгородского государственного университета",
    kind: "site",
  },
  {
    label: "Федерация гонок дронов России",
    handle: "fgdr.ru",
    href: "https://fgdr.ru/",
    description: "Календарь соревнований, правила и регламенты дисциплины",
    kind: "site",
  },
];

/** Статусы «живой» телеметрии в hero (детерминированные, без случайности) */
export const HERO_TELEMETRY = {
  mode: "ANGLE → ACRO",
  band: "5.8 ГГц",
  link: "ELRS 2.4",
  sectors: ["СТАРТ", "ВОРОТА 01", "СВЯЗКА", "ФИНИШ"],
  lapTarget: "17.84",
} as const;
