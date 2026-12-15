#!/usr/bin/env node
/**
 * Генератор OG-изображений 1200×630 в public/og/ (npm run og).
 *
 * Картинки рисуются кодом через next/og (Satori → PNG) из данных src/data/*.json:
 * фирменный светлый «лабораторный» стиль — blueprint-сетка, OSD-засечки,
 * знак 5952, заголовок Unbounded, подпись JetBrains Mono.
 *
 * Скрипт детерминированный: меняете данные или шаблон — запускаете
 * `npm run og`, и обновлённые PNG коммитятся вместе с контентом.
 *
 * Имена файлов:
 *   public/og/site.png · team.png · fleet.png · wiki.png · media.png ·
 *   contact.png · privacy.png · not-found.png · article-<slug>.png · drone-<id>.png
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const outDir = join(root, "public", "og");

/* ── Палитра (совпадает с globals.css) ─────────────────────── */
const INK = "#18181b";
const MUTED = "#52525b";
const SUBTLE = "#71717a";
const CANVAS = "#fafafa";
const LINE = "#e4e4e7";
const ORANGE = "#f97316";
const ORANGE_DEEP = "#c2410c";
const COBALT = "#2563eb";

const RU_MONTHS = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

function formatDateRu(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${RU_MONTHS[m - 1] ?? ""} ${y}`.trim();
}

/* ── Мини-h(): объекты React-элементов для Satori ──────────── */
function h(type, props, ...children) {
  return {
    type,
    props: {
      ...(props ?? {}),
      children: children.length <= 1 ? children[0] : children,
    },
  };
}

/* ── Трек на blueprint-сетке ───────────────────────────────── */
function TrackSvg(accent) {
  const color = accent === "cobalt" ? COBALT : ORANGE_DEEP;
  const grid = [];
  for (let i = 0; i < 10; i++) {
    grid.push(h("line", { key: `v${i}`, x1: i * 60, y1: 0, x2: i * 60, y2: 360, stroke: LINE, strokeWidth: 1 }));
  }
  for (let i = 0; i < 6; i++) {
    grid.push(h("line", { key: `h${i}`, x1: 0, y1: i * 60, x2: 560, y2: i * 60, stroke: LINE, strokeWidth: 1 }));
  }
  return h(
    "svg",
    {
      width: 600,
      height: 386,
      viewBox: "0 0 560 360",
      style: { position: "absolute", right: -28, top: 96, width: 580, height: 374 },
    },
    ...grid,
    h("path", {
      d: "M40 280 L130 150 L200 210 L300 70 L390 190 L470 110 L520 180",
      fill: "none",
      stroke: color,
      strokeWidth: 7,
      strokeLinejoin: "round",
      strokeLinecap: "round",
    }),
    h("circle", { cx: 130, cy: 150, r: 11, fill: "#ffffff", stroke: color, strokeWidth: 5 }),
    h("circle", { cx: 300, cy: 70, r: 11, fill: "#ffffff", stroke: color, strokeWidth: 5 }),
    h("circle", { cx: 470, cy: 110, r: 11, fill: "#ffffff", stroke: color, strokeWidth: 5 }),
    // финишный флаг
    h("rect", { x: 30, y: 264, width: 32, height: 32, fill: INK }),
    h("rect", { x: 30, y: 264, width: 16, height: 16, fill: "#ffffff" }),
    h("rect", { x: 46, y: 280, width: 16, height: 16, fill: "#ffffff" }),
    // дрон
    h(
      "g",
      { transform: "translate(256 196)" },
      h("line", { x1: -18, y1: -18, x2: 18, y2: 18, stroke: INK, strokeWidth: 5 }),
      h("line", { x1: 18, y1: -18, x2: -18, y2: 18, stroke: INK, strokeWidth: 5 }),
      h("circle", { cx: -22, cy: -22, r: 13, fill: "#ffffff", stroke: INK, strokeWidth: 4 }),
      h("circle", { cx: 22, cy: -22, r: 13, fill: "#ffffff", stroke: INK, strokeWidth: 4 }),
      h("circle", { cx: -22, cy: 22, r: 13, fill: "#ffffff", stroke: INK, strokeWidth: 4 }),
      h("circle", { cx: 22, cy: 22, r: 13, fill: "#ffffff", stroke: INK, strokeWidth: 4 }),
      h("rect", { x: -9, y: -9, width: 18, height: 18, rx: 3, fill: INK }),
      h("circle", { cx: 0, cy: 0, r: 4, fill: ORANGE }),
    ),
  );
}

/* ── Знак команды ─────────────────────────────────────────── */
function LogoMarkSvg() {
  return h(
    "svg",
    { width: 54, height: 54, viewBox: "0 0 64 64" },
    h("path", { d: "M32 6 55 19.25v25.5L32 58 9 44.75v-25.5L32 6Z", fill: "#ffffff", stroke: "#18181b", strokeWidth: 3 }),
    h("path", { d: "M32 32 21 21M32 32l11-11M32 32 21 43M32 32l11 11", stroke: "#3f3f46", strokeWidth: 4.4 }),
    h("circle", { cx: 19.5, cy: 19.5, r: 6.5, fill: "#fafafa", stroke: "#18181b", strokeWidth: 2.6 }),
    h("circle", { cx: 44.5, cy: 19.5, r: 6.5, fill: "#fafafa", stroke: "#18181b", strokeWidth: 2.6 }),
    h("circle", { cx: 19.5, cy: 44.5, r: 6.5, fill: "#fafafa", stroke: "#18181b", strokeWidth: 2.6 }),
    h("circle", { cx: 44.5, cy: 44.5, r: 6.5, fill: "#fafafa", stroke: "#18181b", strokeWidth: 2.6 }),
    h("circle", { cx: 19.5, cy: 19.5, r: 2.4, fill: "#f97316" }),
    h("circle", { cx: 44.5, cy: 19.5, r: 2.4, fill: "#f97316" }),
    h("circle", { cx: 19.5, cy: 44.5, r: 2.4, fill: "#f97316" }),
    h("circle", { cx: 44.5, cy: 44.5, r: 2.4, fill: "#2563eb" }),
    h("rect", { x: 26, y: 26, width: 12, height: 12, rx: 2, fill: "#18181b" }),
    h("circle", { cx: 32, cy: 32, r: 2.6, fill: "#f97316" }),
  );
}

/* ── Карточка ─────────────────────────────────────────────── */
function renderCard({ eyebrow, title, subtitle, badge, accent = "orange", upper = true, domain, maxTitleWidth = 640 }) {
  const accentColor = accent === "cobalt" ? COBALT : ORANGE_DEEP;
  const corner = (pos, styles) =>
    h("div", { style: { position: "absolute", width: 26, height: 26, ...styles } });
  const titleSize =
    title.length > 34 ? 36 : title.length > 26 ? 42 : title.length > 18 ? 54 : 64;

  return h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: CANVAS,
        fontFamily: "Inter",
        color: INK,
        position: "relative",
        padding: "56px 64px",
      },
    },
    h("div", {
      style: {
        position: "absolute",
        inset: 0,
        backgroundImage:
          "linear-gradient(to right, rgba(24,24,27,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.055) 1px, transparent 1px)",
        backgroundSize: "36px 36px",
      },
    }),
    corner("tl", { left: 28, top: 28, borderLeft: `4px solid ${ORANGE}`, borderTop: `4px solid ${ORANGE}` }),
    corner("tr", { right: 28, top: 28, borderRight: `4px solid ${ORANGE}`, borderTop: `4px solid ${ORANGE}` }),
    corner("bl", { left: 28, bottom: 28, borderLeft: `4px solid ${ORANGE}`, borderBottom: `4px solid ${ORANGE}` }),
    corner("br", { right: 28, bottom: 28, borderRight: `4px solid ${ORANGE}`, borderBottom: `4px solid ${ORANGE}` }),
    TrackSvg(accent),
    // Верхняя строка
    h(
      "div",
      { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 18 } },
        h(
          "div",
          {
            style: {
              width: 64,
              height: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: `2px solid ${INK}`,
              background: "#ffffff",
            },
          },
          LogoMarkSvg(),
        ),
        h(
          "div",
          { style: { display: "flex", flexDirection: "column" } },
          h(
            "div",
            { style: { display: "flex", fontFamily: "Unbounded", fontSize: 30, lineHeight: 1, color: INK } },
            h("span", { style: { display: "flex", marginRight: 8 } }, "ПТК"),
            h("span", { style: { display: "flex", color: ORANGE_DEEP } }, "5952"),
          ),
          h(
            "div",
            { style: { fontFamily: "JetBrains", fontSize: 15, color: SUBTLE, marginTop: 6, letterSpacing: 2 } },
            "DRONE RACING · НОВГУ",
          ),
        ),
      ),
      h(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "center",
            gap: 10,
            border: `1px solid ${LINE}`,
            background: "#ffffff",
            padding: "10px 18px",
            fontFamily: "JetBrains",
            fontSize: 18,
            color: MUTED,
          },
        },
        h("span", { style: { width: 10, height: 10, borderRadius: 99, background: accentColor, display: "flex" } }),
        eyebrow,
      ),
    ),
    // Заголовок
    h(
      "div",
      { style: { marginTop: 56, maxWidth: maxTitleWidth, display: "flex", flexDirection: "column" } },
      badge
        ? h(
            "div",
            {
              style: {
                display: "flex",
                alignSelf: "flex-start",
                border: `1px solid ${LINE}`,
                background: "#ffffff",
                padding: "6px 14px",
                fontFamily: "JetBrains",
                fontSize: 17,
                color: accentColor,
                letterSpacing: 2,
                marginBottom: 18,
              },
            },
            badge,
          )
        : null,
      h(
        "div",
        {
          style: {
            fontFamily: "Unbounded",
            fontSize: titleSize,
            lineHeight: 1.04,
            color: INK,
            textTransform: upper ? "uppercase" : "none",
          },
        },
        title,
      ),
      subtitle
        ? h("div", { style: { marginTop: 24, fontSize: 25, lineHeight: 1.4, color: MUTED } }, subtitle)
        : null,
    ),
    // Нижняя строка
    h(
      "div",
      {
        style: {
          position: "absolute",
          left: 64,
          right: 64,
          bottom: 52,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `1px solid ${LINE}`,
          paddingTop: 18,
          fontFamily: "JetBrains",
          fontSize: 17,
          color: SUBTLE,
          letterSpacing: 1.5,
        },
      },
      h(
        "div",
        { style: { display: "flex", gap: 22 } },
        h("span", { style: { color: MUTED } }, "СЕЗОН 2026/27"),
        h("span", null, "·"),
        h("span", null, "ГРУППА 5952 · КСИК"),
      ),
      h("div", { style: { color: MUTED } }, domain ?? "ptk-drone-racing-5952.vercel.app"),
    ),
  );
}

/* ── Карточки из данных ────────────────────────────────────── */
async function loadJson(name) {
  return JSON.parse(await readFile(join(root, "src", "data", name), "utf8"));
}

function sum(list, fn) {
  return list.reduce((acc, item) => acc + fn(item), 0);
}

async function buildCards() {
  const pilotsFile = await loadJson("pilots.json");
  const dronesFile = await loadJson("drones.json");
  const articlesFile = await loadJson("articles.json");
  const mediaFile = await loadJson("media.json");

  const pilots = pilotsFile.pilots;
  const drones = dronesFile.drones;
  const articles = articlesFile.articles;
  const videos = mediaFile.videos;
  const photos = mediaFile.photos;

  const totalHours = sum(pilots, (p) => p.telemetry?.hours ?? 0);
  const activeDrones = drones.filter((d) => d.status === "active").length;
  const classes = new Set(drones.map((d) => d.droneClass)).size;
  const pilotRoles = new Set(pilots.map((p) => p.role)).size;
  const bestLap =
    pilots
      .map((p) => Number.parseFloat(p.telemetry?.bestLap ?? ""))
      .filter((n) => Number.isFinite(n))
      .sort((a, b) => a - b)[0] ?? 0;

  const cards = {
    site: {
      eyebrow: "ПОРТАЛ КОМАНДЫ",
      title: "Гонки дронов 5952",
      subtitle: "Студенческая команда ПТК НовГУ: флот FPV-бортов, база знаний, медиа и набор в экипаж.",
      accent: "orange",
      maxTitleWidth: 600,
      badge: "СЕЗОН 2026/27 · НАБОР ОТКРЫТ",
    },
    team: {
      eyebrow: "01 · КОМАНДА",
      title: "Экипаж 5952",
      subtitle: `${pilots.length} человек, ${pilotRoles} роли: пилоты, инженеры, схемотехники и программисты.`,
      accent: "orange",
    },
    fleet: {
      eyebrow: "02 · ФЛОТ",
      title: "Борты 5952",
      subtitle: `${drones.length} бортов в ${classes} классах — от whoop до 5″ Race. ТТХ, экипаж, протоколы.`,
      accent: "cobalt",
      badge: `В СТРОЮ ${activeDrones} · ЛУЧШИЙ КРУГ ${bestLap.toFixed(2)} С · НАЛЁТ ${totalHours} Ч`,
    },
    wiki: {
      eyebrow: "03 · БАЗА ЗНАНИЙ",
      title: "Учебник команды",
      subtitle: `${articles.length} материалов: гайды для новичков, чек-листы, регламенты и инженерия FPV.`,
      accent: "orange",
    },
    media: {
      eyebrow: "04 · МЕДИА",
      title: "Галерея 5952",
      subtitle: `${videos.length} видео и ${photos.length} плейтов: этапы, разборы и OSD-схемы команды.`,
      accent: "cobalt",
    },
    contact: {
      eyebrow: "05 · КОНТАКТЫ",
      title: "Выходи на связь",
      subtitle: "Заявка в команду уходит в Telegram за пару секунд. Опыт не обязателен.",
      accent: "orange",
      badge: "ОТВЕТ 1–2 ДНЯ · @ptk5952dronebot",
    },
    privacy: {
      eyebrow: "06 · ПРИВАТНОСТЬ",
      title: "Политика данных",
      subtitle: "Какие поля собирает форма, куда уходят данные и как их удалить. Коротко и без тумана.",
      accent: "cobalt",
    },
    "not-found": {
      eyebrow: "ERR 404 · SIGNAL LOST",
      title: "Маршрут не найден",
      subtitle: "Такой страницы нет на карте портала. Вернитесь на базу и выберите раздел.",
      accent: "orange",
    },
  };

  for (const a of articles) {
    cards[`article-${a.slug}`] = {
      eyebrow: `03 · БАЗА ЗНАНИЙ · ${a.category.toUpperCase()}`,
      title: a.title,
      subtitle: a.excerpt,
      accent: a.category === "engineering" ? "cobalt" : "orange",
      badge: `${a.readTime} МИН ЧТЕНИЯ · ${formatDateRu(a.updatedAt).toUpperCase()}`,
      upper: false,
    };
  }

  for (const d of drones) {
    cards[`drone-${d.id}`] = {
      eyebrow: `02 · ФЛОТ · ${d.board}`,
      title: d.name,
      subtitle: d.tagline,
      accent: d.accent === "cobalt" ? "cobalt" : "orange",
      badge: `${d.classLabel.toUpperCase()} · ${d.metrics.topSpeed} КМ/Ч · ${d.specs.wheelbase}`,
      upper: false,
    };
  }

  return cards;
}

async function main() {
  const [unbounded, inter, mono] = await Promise.all([
    readFile(join(here, "og", "fonts", "Unbounded-ExtraBold-full.ttf")),
    readFile(join(here, "og", "fonts", "Inter-Medium-full.ttf")),
    readFile(join(here, "og", "fonts", "JetBrainsMono-Medium-full.ttf")),
  ]);
  const fonts = [
    { name: "Unbounded", data: unbounded, weight: 800, style: "normal" },
    { name: "Inter", data: inter, weight: 500, style: "normal" },
    { name: "JetBrains", data: mono, weight: 500, style: "normal" },
  ];

  await mkdir(outDir, { recursive: true });
  const cards = await buildCards();
  const names = Object.keys(cards);
  let total = 0;
  for (const name of names) {
    const res = new ImageResponse(renderCard(cards[name]), {
      width: 1200,
      height: 630,
      fonts,
    });
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(join(outDir, `${name}.png`), buf);
    total += buf.length;
    process.stdout.write(`  og/${name}.png ${(buf.length / 1024).toFixed(1)} KB\n`);
  }
  console.log(`✓ OG: ${names.length} изображений, ${(total / 1024).toFixed(0)} KB → public/og/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
