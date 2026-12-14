/**
 * Генератор SVG-плейтов для раздела «Медиа» и hero-фона.
 *
 *   node scripts/generate-media-plates.mjs
 *
 * Результат — статические файлы в public/media/*.svg (коммитятся в репозиторий).
 * Это иллюстративные «фотоплейты» в инженерной OSD-эстетике: их можно в любой
 * момент заменить на реальные фотографии, сохранив имена файлов и размеры
 * (см. src/data/media.json).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "public/media");
mkdirSync(outDir, { recursive: true });

const MONO = "ui-monospace, 'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace";

const C = {
  canvas: "#fafafa",
  panel: "#f4f4f5",
  line: "#d4d4d8",
  lineSoft: "#e4e4e7",
  ink: "#18181b",
  steel: "#3f3f46",
  mute: "#71717a",
  faint: "#a1a1aa",
  orange: "#f97316",
  orangeSoft: "#ffedd5",
  orangeMid: "#fdba74",
  cobalt: "#2563eb",
  cobaltSoft: "#dbeafe",
  cobaltMid: "#93c5fd",
  green: "#10b981",
  white: "#ffffff",
};

const esc = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Оценка ширины строки моноширинного текста (моно-глиф ≈ 0.62em + трекинг) */
const monoW = (text, fs, ls = 1.2) => text.length * (fs * 0.62 + ls);

/* ── Общие слои ──────────────────────────────────────────── */

function gridDefs(id) {
  return `
    <pattern id="grid-${id}" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="${C.lineSoft}" stroke-width="0.8"/>
    </pattern>
    <pattern id="grid-big-${id}" width="160" height="160" patternUnits="userSpaceOnUse">
      <path d="M 160 0 L 0 0 0 160" fill="none" stroke="${C.line}" stroke-width="1"/>
    </pattern>`;
}

function bgRect(id, w, h, bg = C.canvas) {
  return `
    <rect width="${w}" height="${h}" fill="${bg}"/>
    <rect width="${w}" height="${h}" fill="url(#grid-${id})"/>
    <rect width="${w}" height="${h}" fill="url(#grid-big-${id})"/>`;
}

/** OSD-оверлей: рамка, засечки, телеметрия, REC-индикатор */
function osdOverlay(w, h, o) {
  const pad = 28;
  const bracket = 26;
  const fs = Math.max(13, Math.round(w / 85));
  const boxH = fs * 1.9;
  const recText = `REC ${o.time}`;
  const camText = `CAM 01 · 5.8G CH ${o.channel}`;
  const lapText = `LAP ${o.lap} · ${o.lapTime}`;
  const telText = `${o.battery}V · ${o.link} · ${o.speed} КМ/Ч`;
  const recW = monoW(recText, fs, 1.5) + fs * 3.1;
  const camW = monoW(camText, fs, 1.2) + fs * 1.6;
  const lapW = monoW(lapText, fs, 1) + fs * 1.6;
  const telW = monoW(telText, fs, 1) + fs * 1.6;
  return `
  <g font-family="${MONO}" fill="${C.steel}">
    <!-- Внешняя рамка -->
    <rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="${C.ink}" stroke-opacity="0.55" stroke-width="1.4"/>
    <!-- Угловые засечки -->
    <path d="M ${pad} ${pad + bracket} V ${pad} H ${pad + bracket}
             M ${w - pad - bracket} ${pad} H ${w - pad} V ${pad + bracket}
             M ${w - pad} ${h - pad - bracket} V ${h - pad} H ${w - pad - bracket}
             M ${pad + bracket} ${h - pad} H ${pad} V ${h - pad - bracket}"
          fill="none" stroke="${C.orange}" stroke-width="3.4"/>

    <!-- Верхняя строка OSD -->
    <g transform="translate(${pad + 16} ${pad + 16})">
      <rect x="0" y="0" width="${recW}" height="${boxH}" rx="2" fill="${C.white}" stroke="${C.ink}" stroke-width="1.2"/>
      <circle cx="${fs * 0.95}" cy="${boxH / 2}" r="${fs * 0.38}" fill="${C.orange}"/>
      <text x="${fs * 1.7}" y="${boxH / 2 + fs * 0.36}" font-size="${fs}" font-weight="700" letter-spacing="1.5">${esc(recText)}</text>
    </g>
    <g transform="translate(${w - pad - 16} ${pad + 16})">
      <rect x="${-camW}" y="0" width="${camW}" height="${boxH}" rx="2" fill="${C.white}" stroke="${C.ink}" stroke-width="1.2"/>
      <text x="${-camW + fs * 0.8}" y="${boxH / 2 + fs * 0.36}" font-size="${fs}" font-weight="700" letter-spacing="1.2">${esc(camText)}</text>
    </g>

    <!-- Нижняя строка OSD -->
    <g transform="translate(${pad + 16} ${h - pad - 16 - boxH})">
      <rect x="0" y="0" width="${lapW}" height="${boxH}" rx="2" fill="${C.white}" stroke="${C.ink}" stroke-width="1.2"/>
      <text x="${fs * 0.8}" y="${boxH / 2 + fs * 0.36}" font-size="${fs}" font-weight="600" letter-spacing="1">${esc(lapText)}</text>
    </g>
    <g transform="translate(${w - pad - 16} ${h - pad - 16 - boxH})">
      <rect x="${-telW}" y="0" width="${telW}" height="${boxH}" rx="2" fill="${C.white}" stroke="${C.ink}" stroke-width="1.2"/>
      <text x="${-telW + fs * 0.8}" y="${boxH / 2 + fs * 0.36}" font-size="${fs}" font-weight="600" letter-spacing="1">${esc(telText)}</text>
    </g>

    <!-- Прицел по центру -->
    <g stroke="${C.ink}" stroke-opacity="0.5" stroke-width="1.3" fill="none">
      <circle cx="${w / 2}" cy="${h / 2}" r="16"/>
      <path d="M ${w / 2 - 30} ${h / 2} H ${w / 2 - 10} M ${w / 2 + 10} ${h / 2} H ${w / 2 + 30}
               M ${w / 2} ${h / 2 - 30} V ${h / 2 - 10} M ${w / 2} ${h / 2 + 10} V ${h / 2 + 30}"/>
    </g>

    <!-- Шкала «горизонта» -->
    <g transform="translate(${w / 2} ${h / 2 + 70})" stroke="${C.ink}" stroke-opacity="0.4" stroke-width="1.4">
      <path d="M -70 0 H -24 M 24 0 H 70 M -12 0 H 12"/>
    </g>

    <!-- Техническая подпись плейта -->
    <text x="${pad + 16}" y="${h - pad - 16 - boxH - 10}" font-size="${fs * 0.86}" fill="${C.mute}" letter-spacing="2">ПТК 5952 · ${esc(o.label)}</text>
  </g>`;
}

function wrap({ id, w, h, body, osd, bg = C.canvas }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
  <defs>
    ${gridDefs(id)}
    <linearGradient id="fade-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.white}" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="${C.white}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  ${bgRect(id, w, h, bg)}
  <g>${body}</g>
  <rect width="${w}" height="${h}" fill="url(#fade-${id})" opacity="0.55"/>
  ${osdOverlay(w, h, osd)}
</svg>`;
}

/* ── Элементы сцен ───────────────────────────────────────── */

/** Ворота: две стойки + полосатый баннер */
function gate(x, y, scale = 1, accent = C.orange, label = "") {
  const w = 120 * scale;
  const hgt = 190 * scale;
  return `<g transform="translate(${x} ${y})">
    <rect x="0" y="0" width="${8 * scale}" height="${hgt}" fill="${C.steel}"/>
    <rect x="${w - 8 * scale}" y="0" width="${8 * scale}" height="${hgt}" fill="${C.steel}"/>
    <rect x="0" y="${10 * scale}" width="${w}" height="${26 * scale}" fill="${accent}"/>
    <rect x="0" y="${10 * scale}" width="${w}" height="${26 * scale}" fill="none" stroke="${C.ink}" stroke-width="${1.5 * scale}"/>
    ${Array.from({ length: 6 }, (_, i) =>
      i % 2 === 0
        ? `<rect x="${(i * w) / 6}" y="${10 * scale}" width="${w / 6}" height="${26 * scale}" fill="${C.white}" opacity="0.22"/>`
        : "",
    ).join("")}
    <text x="${w / 2}" y="${28 * scale}" text-anchor="middle" font-family="${MONO}" font-size="${12 * scale}" font-weight="700" fill="${C.white}" letter-spacing="1">${esc(label)}</text>
    <ellipse cx="${w / 2}" cy="${hgt}" rx="${w * 0.62}" ry="${10 * scale}" fill="${C.ink}" opacity="0.06"/>
  </g>`;
}

/** Плоский силуэт дрона (вид сверху) для сцен */
function quad(x, y, scale = 1, accent = C.orange, rot = 0) {
  const s = scale;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    ${[45, 135, 225, 315].map((deg) => {
      const r = (deg * Math.PI) / 180;
      const mx = Math.cos(r) * 70;
      const my = Math.sin(r) * 70 * 0.82;
      return `<line x1="${Math.cos(r) * 14}" y1="${Math.sin(r) * 14}" x2="${mx}" y2="${my}" stroke="${C.ink}" stroke-width="7" stroke-linecap="square"/>
        <circle cx="${mx}" cy="${my}" r="34" fill="none" stroke="${C.faint}" stroke-width="1.4" stroke-dasharray="5 5"/>
        <circle cx="${mx}" cy="${my}" r="11" fill="${C.ink}"/>
        <circle cx="${mx}" cy="${my}" r="4.5" fill="${accent}"/>
        <line x1="${mx - Math.cos(r + 0.7) * 30}" y1="${my - Math.sin(r + 0.7) * 30 * 0.82}" x2="${mx + Math.cos(r + 0.7) * 30}" y2="${my + Math.sin(r + 0.7) * 30 * 0.82}" stroke="${C.steel}" stroke-width="5" stroke-linecap="round"/>`;
    }).join("")}
    <rect x="-24" y="-17" width="48" height="34" rx="6" fill="${C.white}" stroke="${C.ink}" stroke-width="2.6"/>
    <circle cx="0" cy="0" r="4" fill="${accent}"/>
    <rect x="16" y="-7" width="11" height="14" rx="2" fill="${C.ink}"/>
  </g>`;
}

/** Человек-силуэт (условный) */
function person(x, y, h = 150, tone = C.steel, accent = C.orange, flip = false) {
  const s = h / 150;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <circle cx="0" cy="-118" r="20" fill="${tone}"/>
    <path d="M -28 -92 Q 0 -104 28 -92 L 34 -8 L -34 -8 Z" fill="${tone}"/>
    <rect x="-26" y="-96" width="52" height="10" rx="5" fill="${accent}"/>
    <rect x="-24" y="-8" width="18" height="46" rx="6" fill="${tone}"/>
    <rect x="6" y="-8" width="18" height="46" rx="6" fill="${tone}"/>
  </g>`;
}

function chip(x, y, text, { accent = C.ink, fs = 15, fill = C.white, anchor = "start" } = {}) {
  const wch = monoW(text, fs, 1.2) + 22;
  const x0 = anchor === "end" ? -wch : anchor === "middle" ? -wch / 2 : 0;
  return `<g transform="translate(${x} ${y})">
    <rect x="${x0}" y="0" width="${wch}" height="${fs + 14}" rx="2" fill="${fill}" stroke="${accent}" stroke-width="1.4"/>
    <text x="${x0 + 11}" y="${fs + 3}" font-family="${MONO}" font-size="${fs}" font-weight="700" fill="${accent}" letter-spacing="1.2">${esc(text)}</text>
  </g>`;
}

/* ── Сцены ───────────────────────────────────────────────── */

const scenes = {
  "start-gate": (w, h) => `
    ${gate(w * 0.08, h * 0.2, 1.5, C.orange, "GATE 01")}
    ${gate(w * 0.52, h * 0.26, 1.15, C.cobalt, "GATE 02")}
    ${gate(w * 0.8, h * 0.34, 0.8, C.orange, "G3")}
    <path d="M ${w * 0.2} ${h * 0.9} Q ${w * 0.42} ${h * 0.62} ${w * 0.6} ${h * 0.9} Q ${w * 0.72} ${h * 0.7} ${w * 0.86} ${h * 0.88}" fill="none" stroke="${C.line}" stroke-width="2" stroke-dasharray="10 10"/>
    ${quad(w * 0.36, h * 0.5, 0.62, C.orange, -14)}
    ${chip(w * 0.36, h * 0.34, "ОСА-35 · 118 КМ/Ч", { accent: C.orange, anchor: "middle" })}`,

  "pit-zone": (w, h) => `
    <rect x="${w * 0.04}" y="${h * 0.56}" width="${w * 0.92}" height="${h * 0.3}" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>
    <line x1="${w * 0.04}" y1="${h * 0.7}" x2="${w * 0.96}" y2="${h * 0.7}" stroke="${C.line}" stroke-width="1"/>
    ${quad(w * 0.22, h * 0.66, 0.5, C.orange, 8)}
    ${quad(w * 0.62, h * 0.67, 0.42, C.cobalt, -6)}
    <rect x="${w * 0.78}" y="${h * 0.5}" width="${w * 0.12}" height="${h * 0.14}" fill="${C.white}" stroke="${C.ink}" stroke-width="1.8"/>
    <text x="${w * 0.84}" y="${h * 0.585}" text-anchor="middle" font-family="${MONO}" font-size="16" font-weight="700" fill="${C.ink}">5952</text>
    ${person(w * 0.12, h * 0.56, 190, C.steel, C.orange)}
    ${person(w * 0.48, h * 0.54, 180, C.mute, C.cobalt)}
    ${person(w * 0.9, h * 0.56, 185, C.steel, C.orange, true)}
    ${chip(w * 0.06, h * 0.14, "ПИТ-ЗОНА · КОМАНДА 5952", { accent: C.cobalt })}`,

  "impulse-service": (w, h) => `
    <rect x="${w * 0.06}" y="${h * 0.62}" width="${w * 0.88}" height="${h * 0.26}" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>
    <rect x="${w * 0.14}" y="${h * 0.5}" width="${w * 0.72}" height="${h * 0.12}" fill="${C.white}" stroke="${C.ink}" stroke-width="1.6"/>
    ${quad(w * 0.5, h * 0.56, 1.05, C.orange, 0)}
    <!-- Инструменты -->
    <g transform="translate(${w * 0.16} ${h * 0.7})">
      <rect x="0" y="0" width="${w * 0.16}" height="12" rx="6" fill="${C.steel}"/>
      <rect x="${w * 0.16}" y="3" width="${w * 0.05}" height="6" rx="2" fill="${C.orange}"/>
    </g>
    <g transform="translate(${w * 0.68} ${h * 0.7})">
      <rect x="0" y="0" width="${w * 0.1}" height="10" fill="${C.cobalt}"/>
      <rect x="${w * 0.1}" y="-14" width="${w * 0.05}" height="38" rx="3" fill="${C.steel}"/>
    </g>
    ${chip(w * 0.6, h * 0.6, "ТО · МОТОР 3 ЗАМЕНЁН", { accent: C.orange, fs: 15 })}
    ${chip(w * 0.06, h * 0.14, "ТЕХЗОНА · БОРТ «ИМПУЛЬС-5»", { accent: C.orange })}`,

  "oska-flight": (w, h) => `
    <path d="M ${w * 0.05} ${h * 0.82} Q ${w * 0.3} ${h * 0.2} ${w * 0.62} ${h * 0.46} T ${w * 0.97} ${h * 0.2}" fill="none" stroke="${C.orange}" stroke-width="3" stroke-dasharray="14 12"/>
    ${gate(w * 0.3, h * 0.3, 1.0, C.cobalt, "GATE 03")}
    ${gate(w * 0.72, h * 0.22, 0.7, C.orange, "G4")}
    ${quad(w * 0.55, h * 0.44, 0.85, C.orange, -22)}
    <g transform="translate(${w * 0.55} ${h * 0.28})" font-family="${MONO}" font-size="15" fill="${C.steel}">
      <path d="M 0 0 v -18 h 26" fill="none" stroke="${C.steel}" stroke-width="1.5"/>
      <text x="32" y="-6" font-weight="700">КРЕН 42° · ГАЗ 78%</text>
    </g>
    ${chip(w * 0.06, h * 0.14, "ПОЛЁТ · ОСА-35 · СВЯЗКА ВОРОТ", { accent: C.cobalt })}`,

  soldering: (w, h) => `
    <rect x="${w * 0.06}" y="${h * 0.66}" width="${w * 0.88}" height="${h * 0.24}" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>
    <!-- Плата -->
    <g transform="translate(${w * 0.16} ${h * 0.46})">
      <rect x="0" y="0" width="${w * 0.42}" height="${h * 0.2}" rx="6" fill="${C.ink}"/>
      <rect x="${w * 0.02}" y="${h * 0.025}" width="${w * 0.07}" height="${h * 0.05}" fill="${C.white}"/>
      <rect x="${w * 0.1}" y="${h * 0.025}" width="${w * 0.07}" height="${h * 0.05}" fill="${C.white}"/>
      <rect x="${w * 0.18}" y="${h * 0.025}" width="${w * 0.07}" height="${h * 0.05}" fill="${C.orange}"/>
      <circle cx="${w * 0.06}" cy="${h * 0.13}" r="9" fill="none" stroke="${C.faint}" stroke-width="3"/>
      <circle cx="${w * 0.14}" cy="${h * 0.13}" r="9" fill="none" stroke="${C.faint}" stroke-width="3"/>
      <circle cx="${w * 0.22}" cy="${h * 0.13}" r="9" fill="none" stroke="${C.faint}" stroke-width="3"/>
      <circle cx="${w * 0.3}" cy="${h * 0.13}" r="9" fill="none" stroke="${C.faint}" stroke-width="3"/>
    </g>
    <!-- Паяльник -->
    <g transform="translate(${w * 0.56} ${h * 0.36}) rotate(28)">
      <rect x="0" y="0" width="${w * 0.26}" height="${h * 0.045}" rx="12" fill="${C.cobalt}"/>
      <rect x="${w * 0.26}" y="${h * 0.008}" width="${w * 0.1}" height="${h * 0.03}" fill="${C.steel}"/>
      <path d="M ${w * 0.36} ${h * 0.023} l ${w * 0.05} -${h * 0.01}" stroke="${C.orange}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="${w * 0.41}" cy="${h * 0.012}" r="9" fill="${C.orange}" opacity="0.25"/>
    </g>
    <!-- Дым -->
    <path d="M ${w * 0.7} ${h * 0.42} q 20 -40 -4 -70 q -20 -28 8 -56" fill="none" stroke="${C.faint}" stroke-width="2.5" stroke-dasharray="6 8"/>
    ${chip(w * 0.06, h * 0.14, "МАСТЕРСКАЯ · ПАЙКА СИЛОВЫХ ЖГУТОВ", { accent: C.orange })}`,

  simulator: (w, h) => `
    <!-- Монитор -->
    <rect x="${w * 0.1}" y="${h * 0.18}" width="${w * 0.5}" height="${h * 0.5}" rx="10" fill="${C.white}" stroke="${C.ink}" stroke-width="2.4"/>
    <rect x="${w * 0.12}" y="${h * 0.21}" width="${w * 0.46}" height="${h * 0.44}" fill="${C.panel}"/>
    <path d="M ${w * 0.16} ${h * 0.52} L ${w * 0.26} ${h * 0.34} L ${w * 0.36} ${h * 0.46} L ${w * 0.46} ${h * 0.3} L ${w * 0.56} ${h * 0.52}" fill="none" stroke="${C.orange}" stroke-width="3" stroke-dasharray="9 7"/>
    ${[0.2, 0.3, 0.4, 0.5].map((p, i) => `<rect x="${w * p}" y="${h * (0.3 + (i % 2) * 0.06)}" width="6" height="${h * 0.16}" fill="${i % 2 ? C.cobalt : C.orange}"/>`).join("")}
    <rect x="${w * 0.32}" y="${h * 0.68}" width="${w * 0.06}" height="${h * 0.08}" fill="${C.steel}"/>
    <rect x="${w * 0.24}" y="${h * 0.76}" width="${w * 0.22}" height="10" rx="4" fill="${C.steel}"/>
    <!-- Аппаратура -->
    <g transform="translate(${w * 0.68} ${h * 0.6})">
      <rect x="0" y="0" width="${w * 0.22}" height="${h * 0.12}" rx="12" fill="${C.white}" stroke="${C.ink}" stroke-width="2.2"/>
      <circle cx="${w * 0.045}" cy="${h * 0.06}" r="22" fill="${C.ink}"/>
      <circle cx="${w * 0.045}" cy="${h * 0.06}" r="10" fill="${C.orange}"/>
      <circle cx="${w * 0.175}" cy="${h * 0.06}" r="22" fill="${C.ink}"/>
      <circle cx="${w * 0.175}" cy="${h * 0.06}" r="10" fill="${C.cobalt}"/>
      <rect x="${w * 0.07}" y="${h * 0.02}" width="12" height="${h * 0.03}" rx="4" fill="${C.faint}"/>
      <rect x="${w * 0.14}" y="${h * 0.02}" width="12" height="${h * 0.03}" rx="4" fill="${C.faint}"/>
    </g>
    ${chip(w * 0.06, h * 0.14, "ТРЕНИРОВКА · СИМУЛЯТОР LIFTOFF", { accent: C.cobalt })}`,

  "whoop-corridor": (w, h) => `
    <!-- Перспектива коридора -->
    <path d="M 0 ${h * 0.2} L ${w} ${h * 0.3} L ${w} ${h * 0.88} L 0 ${h * 0.92} Z" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>
    <path d="M ${w * 0.3} ${h * 0.42} L ${w * 0.72} ${h * 0.45} L ${w * 0.72} ${h * 0.72} L ${w * 0.3} ${h * 0.74} Z" fill="${C.white}" stroke="${C.line}"/>
    ${[0.26, 0.42, 0.58].map((p, i) => `<line x1="${w * 0.1 + i * 8}" y1="${h * (0.3 + p * 0.2)}" x2="${w * 0.9 - i * 8}" y2="${h * (0.32 + p * 0.2)}" stroke="${C.lineSoft}" stroke-width="2"/>`).join("")}
    <!-- Дверные проёмы -->
    <rect x="${w * 0.16}" y="${h * 0.38}" width="${w * 0.1}" height="${h * 0.38}" fill="none" stroke="${C.line}" stroke-width="2"/>
    <rect x="${w * 0.74}" y="${h * 0.44}" width="${w * 0.1}" height="${h * 0.32}" fill="none" stroke="${C.line}" stroke-width="2"/>
    <!-- Мини-ворота из подручных средств -->
    <g transform="translate(${w * 0.42} ${h * 0.52})">
      <rect x="0" y="0" width="8" height="${h * 0.2}" fill="${C.orange}"/>
      <rect x="${w * 0.14}" y="0" width="8" height="${h * 0.2}" fill="${C.orange}"/>
      <rect x="0" y="0" width="${w * 0.14 + 8}" height="8" fill="${C.orange}"/>
    </g>
    ${quad(w * 0.5, h * 0.62, 0.55, C.cobalt, 0)}
    ${chip(w * 0.06, h * 0.14, "КОЛЛЕДЖ · WHOOP-ТРЕНИРОВКА", { accent: C.cobalt })}`,

  podium: (w, h) => `
    <!-- Подиум -->
    <rect x="${w * 0.16}" y="${h * 0.56}" width="${w * 0.18}" height="${h * 0.26}" fill="${C.panel}" stroke="${C.ink}" stroke-width="2"/>
    <rect x="${w * 0.34}" y="${h * 0.47}" width="${w * 0.2}" height="${h * 0.35}" fill="${C.orangeSoft}" stroke="${C.ink}" stroke-width="2"/>
    <rect x="${w * 0.54}" y="${h * 0.6}" width="${w * 0.18}" height="${h * 0.22}" fill="${C.panel}" stroke="${C.ink}" stroke-width="2"/>
    <text x="${w * 0.25}" y="${h * 0.76}" text-anchor="middle" font-family="${MONO}" font-size="44" font-weight="800" fill="${C.mute}">2</text>
    <text x="${w * 0.44}" y="${h * 0.78}" text-anchor="middle" font-family="${MONO}" font-size="56" font-weight="800" fill="${C.orange}">1</text>
    <text x="${w * 0.63}" y="${h * 0.76}" text-anchor="middle" font-family="${MONO}" font-size="44" font-weight="800" fill="${C.mute}">3</text>
    ${person(w * 0.25, h * 0.56, 150, C.mute, C.cobalt)}
    ${person(w * 0.44, h * 0.47, 175, C.ink, C.orange)}
    ${person(w * 0.63, h * 0.6, 140, C.mute, C.cobalt)}
    <!-- Кубок -->
    <g transform="translate(${w * 0.44} ${h * 0.34})">
      <path d="M -26 0 H 26 V 26 Q 26 54 0 58 Q -26 54 -26 26 Z" fill="${C.orange}" stroke="${C.ink}" stroke-width="2.5"/>
      <rect x="-8" y="58" width="16" height="14" fill="${C.steel}"/>
      <rect x="-24" y="72" width="48" height="10" rx="3" fill="${C.ink}"/>
      <path d="M -26 8 Q -44 8 -44 24 Q -44 38 -28 38 M 26 8 Q 44 8 44 24 Q 44 38 28 38" fill="none" stroke="${C.ink}" stroke-width="2.5"/>
    </g>
    ${chip(w * 0.06, h * 0.14, "СОРЕВНОВАНИЯ · ПОДИУМ ЭТАПА", { accent: C.orange })}`,

  "team-briefing": (w, h) => `
    <rect x="${w * 0.18}" y="${h * 0.6}" width="${w * 0.64}" height="${h * 0.1}" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>
    <rect x="${w * 0.24}" y="${h * 0.72}" width="${w * 0.04}" height="${h * 0.12}" fill="${C.steel}"/>
    <rect x="${w * 0.72}" y="${h * 0.72}" width="${w * 0.04}" height="${h * 0.12}" fill="${C.steel}"/>
    <!-- Доска с трассой -->
    <rect x="${w * 0.32}" y="${h * 0.14}" width="${w * 0.36}" height="${h * 0.34}" fill="${C.white}" stroke="${C.ink}" stroke-width="2.2"/>
    <path d="M ${w * 0.36} ${h * 0.4} L ${w * 0.42} ${h * 0.24} L ${w * 0.5} ${h * 0.32} L ${w * 0.56} ${h * 0.22} L ${w * 0.64} ${h * 0.38}" fill="none" stroke="${C.orange}" stroke-width="3" stroke-dasharray="8 6"/>
    <text x="${w * 0.5}" y="${h * 0.185}" text-anchor="middle" font-family="${MONO}" font-size="15" font-weight="700" fill="${C.steel}" letter-spacing="2">РАЗБОР ПОЛЁТОВ · 17.84 s</text>
    ${person(w * 0.14, h * 0.62, 190, C.steel, C.orange)}
    ${person(w * 0.3, h * 0.6, 165, C.mute, C.cobalt, true)}
    ${person(w * 0.7, h * 0.6, 170, C.mute, C.orange)}
    ${person(w * 0.86, h * 0.62, 185, C.steel, C.cobalt, true)}
    ${chip(w * 0.06, h * 0.14, "КОМАНДА · ОБЩИЙ СБОР", { accent: C.cobalt })}`,

  "gates-build": (w, h) => `
    ${gate(w * 0.08, h * 0.26, 1.3, C.cobalt, "GATE A")}
    ${gate(w * 0.4, h * 0.3, 1.05, C.orange, "GATE B")}
    ${gate(w * 0.68, h * 0.22, 0.85, C.cobalt, "GATE C")}
    <!-- Рулон ткани/баннера и конусы -->
    <circle cx="${w * 0.14}" cy="${h * 0.82}" r="26" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>
    <circle cx="${w * 0.14}" cy="${h * 0.82}" r="10" fill="${C.orange}"/>
    ${[0.42, 0.58, 0.74].map((p) => `<path d="M ${w * p} ${h * 0.88} l 16 -34 l 16 34 z" fill="${C.orange}" stroke="${C.ink}" stroke-width="2"/><rect x="${w * p - 4}" y="${h * 0.88}" width="40" height="7" fill="${C.ink}"/>`).join("")}
    ${chip(w * 0.06, h * 0.14, "ПОДГОТОВКА · СБОРКА ВОРОТ ТРАССЫ", { accent: C.orange })}`,

  "battery-bank": (w, h) => `
    <rect x="${w * 0.06}" y="${h * 0.62}" width="${w * 0.88}" height="${h * 0.26}" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>
    ${[0.1, 0.26, 0.42, 0.58].map((p, i) => `
      <g transform="translate(${w * p} ${h * 0.34})">
        <rect x="0" y="0" width="${w * 0.12}" height="${h * 0.26}" rx="6" fill="${C.white}" stroke="${C.ink}" stroke-width="2.2"/>
        <rect x="${w * 0.015}" y="${h * 0.03}" width="${w * 0.036}" height="${h * 0.2}" fill="${i % 2 ? C.cobaltSoft : C.orangeSoft}"/>
        <rect x="${w * 0.06}" y="${h * 0.03}" width="${w * 0.036}" height="${h * 0.2}" fill="${i % 2 ? C.cobaltSoft : C.orangeSoft}"/>
        <rect x="${w * 0.03}" y="${-14}" width="${w * 0.06}" height="12" rx="3" fill="${C.ink}"/>
        <text x="${w * 0.06}" y="${h * 0.19}" text-anchor="middle" font-family="${MONO}" font-size="15" font-weight="800" fill="${C.ink}">6S</text>
        <text x="${w * 0.06}" y="${h * 0.235}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${C.mute}">3.80V</text>
      </g>`).join("")}
    <!-- Зарядник -->
    <g transform="translate(${w * 0.74} ${h * 0.38})">
      <rect x="0" y="0" width="${w * 0.18}" height="${h * 0.24}" rx="8" fill="${C.white}" stroke="${C.ink}" stroke-width="2.2"/>
      <rect x="${w * 0.02}" y="${h * 0.03}" width="${w * 0.14}" height="${h * 0.07}" fill="${C.ink}"/>
      <text x="${w * 0.09}" y="${h * 0.08}" text-anchor="middle" font-family="${MONO}" font-size="14" font-weight="700" fill="${C.orange}">4.20V</text>
      <circle cx="${w * 0.045}" cy="${h * 0.16}" r="10" fill="${C.steel}"/>
      <circle cx="${w * 0.135}" cy="${h * 0.16}" r="10" fill="${C.steel}"/>
    </g>
    ${chip(w * 0.06, h * 0.14, "ТЕХЗОНА · ЗАРЯДНЫЙ ПУНКТ", { accent: C.orange })}`,

  "night-track": (w, h) => `
    <!-- Мягкий светлый градиент «вечерней» площадки -->
    <defs>
      <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#eef2f7"/>
        <stop offset="100%" stop-color="#fafafa"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#dusk)"/>
    <!-- Прожекторы -->
    ${[0.16, 0.5, 0.84].map((p) => `
      <g transform="translate(${w * p} ${h * 0.14})">
        <rect x="-44" y="-10" width="88" height="18" rx="5" fill="${C.ink}"/>
        <circle cx="-22" cy="2" r="8" fill="${C.orangeMid}"/>
        <circle cx="0" cy="2" r="8" fill="${C.orangeMid}"/>
        <circle cx="22" cy="2" r="8" fill="${C.orangeMid}"/>
        <path d="M -40 10 L -120 ${h * 0.62} L 120 ${h * 0.62} L 40 10 Z" fill="${C.orangeSoft}" opacity="0.4"/>
      </g>`).join("")}
    <!-- Трасса-восьмёрка -->
    <path d="M ${w * 0.12} ${h * 0.8} C ${w * 0.2} ${h * 0.5}, ${w * 0.44} ${h * 0.52}, ${w * 0.5} ${h * 0.68} C ${w * 0.56} ${h * 0.84}, ${w * 0.82} ${h * 0.82}, ${w * 0.88} ${h * 0.56} S ${w * 0.6} ${h * 0.38} ${w * 0.5} ${h * 0.5} S ${w * 0.3} ${h * 0.44} ${w * 0.12} ${h * 0.8}" fill="none" stroke="${C.line}" stroke-width="16" stroke-linecap="round"/>
    <path d="M ${w * 0.12} ${h * 0.8} C ${w * 0.2} ${h * 0.5}, ${w * 0.44} ${h * 0.52}, ${w * 0.5} ${h * 0.68} C ${w * 0.56} ${h * 0.84}, ${w * 0.82} ${h * 0.82}, ${w * 0.88} ${h * 0.56} S ${w * 0.6} ${h * 0.38} ${w * 0.5} ${h * 0.5} S ${w * 0.3} ${h * 0.44} ${w * 0.12} ${h * 0.8}" fill="none" stroke="${C.cobalt}" stroke-width="2.4" stroke-dasharray="12 10"/>
    ${gate(w * 0.4, h * 0.46, 0.8, C.cobalt, "G2")}
    ${gate(w * 0.7, h * 0.42, 0.7, C.orange, "G4")}
    ${quad(w * 0.56, h * 0.66, 0.5, C.cobalt, 18)}
    ${chip(w * 0.06, h * 0.14, "ТРАССА · ВЕЧЕРНЯЯ ТРЕНИРОВКА", { accent: C.cobalt })}`,

  "track-day": (w, h) => `
    ${gate(w * 0.1, h * 0.3, 1.2, C.orange, "СТАРТ")}
    ${gate(w * 0.4, h * 0.34, 1.0, C.cobalt, "G2")}
    ${gate(w * 0.66, h * 0.26, 0.9, C.orange, "G3")}
    ${gate(w * 0.86, h * 0.38, 0.6, C.cobalt, "G4")}
    <path d="M ${w * 0.1} ${h * 0.86} L ${w * 0.3} ${h * 0.72} L ${w * 0.55} ${h * 0.8} L ${w * 0.8} ${h * 0.66} L ${w * 0.95} ${h * 0.74}" fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-dasharray="12 10"/>
    ${quad(w * 0.28, h * 0.52, 0.7, C.cobalt, -10)}
    ${quad(w * 0.62, h * 0.46, 0.55, C.orange, 12)}
    ${chip(w * 0.06, h * 0.14, "ТРАССА · ВЫЕЗДНАЯ ТРЕНИРОВКА", { accent: C.orange })}`,
};

/* ── Hero-фон ────────────────────────────────────────────── */

function heroTrack() {
  const w = 1600;
  const h = 900;
  const id = "hero";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    ${gridDefs(id)}
    <linearGradient id="hero-fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.white}" stop-opacity="0.2"/>
      <stop offset="70%" stop-color="${C.canvas}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="${C.canvas}" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="${C.canvas}"/>
  <rect width="${w}" height="${h}" fill="url(#grid-${id})"/>
  <rect width="${w}" height="${h}" fill="url(#grid-big-${id})"/>
  <!-- Большая трасса -->
  <path d="M 120 760 L 120 300 Q 120 180 240 180 L 620 180 Q 740 180 740 300 L 740 520 Q 740 640 860 640 L 1240 640 Q 1400 640 1400 500 L 1400 320 Q 1400 220 1280 220 L 980 220"
        fill="none" stroke="#d4d4d8" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
  <path d="M 120 760 L 120 300 Q 120 180 240 180 L 620 180 Q 740 180 740 300 L 740 520 Q 740 640 860 640 L 1240 640 Q 1400 640 1400 500 L 1400 320 Q 1400 220 1280 220 L 980 220"
        fill="none" stroke="${C.orange}" stroke-width="4" stroke-dasharray="22 18" opacity="0.65"/>
  ${gate(430, 96, 1.6, C.orange, "GATE 01")}
  ${gate(760, 420, 1.25, C.cobalt, "GATE 02")}
  ${gate(1250, 540, 1.05, C.orange, "GATE 03")}
  ${gate(1100, 150, 0.8, C.cobalt, "G4")}
  ${quad(1050, 400, 1.5, C.orange, -16)}
  <!-- OSD-подписи -->
  <g font-family="${MONO}" font-size="19" fill="${C.mute}" letter-spacing="3">
    <text x="330" y="852">ЧЕРТЁЖ-СХЕМА ЭТАЛОННОЙ ТРАССЫ · НЕ В МАСШТАБЕ</text>
    <text x="1540" y="852" text-anchor="end">58.5213° N · 31.2697° E · LAP 17.84 s</text>
  </g>
  <!-- Засечки -->
  <path d="M 30 66 V 30 H 66 M 1534 30 H 1570 V 66 M 1570 834 V 870 H 1534 M 66 870 H 30 V 834" fill="none" stroke="${C.steel}" stroke-width="2.4"/>
  <rect width="${w}" height="${h}" fill="url(#hero-fade)"/>
</svg>`;
}

/* ── Генерация ───────────────────────────────────────────── */

const plates = [
  { file: "start-gate", w: 1600, h: 1067, scene: "start-gate", osd: { time: "00:12:34", channel: "R1", lap: "02", lapTime: "18.12", battery: "22.4", link: "LQ 98", speed: "104", label: "СТАРТ ЗАЕЗДА · ВОРОТА 01" } },
  { file: "pit-zone", w: 1600, h: 1067, scene: "pit-zone", osd: { time: "00:04:07", channel: "R3", lap: "—", lapTime: "0.00", battery: "25.2", link: "LQ 99", speed: "000", label: "ПИТ-ЗОНА · КВАЛИФИКАЦИЯ" } },
  { file: "impulse-service", w: 1600, h: 1067, scene: "impulse-service", osd: { time: "00:08:51", channel: "R5", lap: "—", lapTime: "0.00", battery: "23.9", link: "LQ 97", speed: "000", label: "ТЕХЗОНА · ТО ПОСЛЕ СЕРИИ" } },
  { file: "oska-flight", w: 1600, h: 1067, scene: "oska-flight", osd: { time: "00:21:16", channel: "R2", lap: "03", lapTime: "19.05", battery: "15.8", link: "LQ 95", speed: "118", label: "ПОЛЁТ · ОСА-35 · СВЯЗКА" } },
  { file: "soldering", w: 1200, h: 1500, scene: "soldering", osd: { time: "00:02:43", channel: "—", lap: "—", lapTime: "0.00", battery: "—", link: "—", speed: "000", label: "МАСТЕРСКАЯ · ПАЙКА" } },
  { file: "simulator", w: 1600, h: 1067, scene: "simulator", osd: { time: "00:33:02", channel: "SIM", lap: "14", lapTime: "20.31", battery: "—", link: "USB", speed: "092", label: "ТРЕНИРОВКА · СИМУЛЯТОР" } },
  { file: "whoop-corridor", w: 1200, h: 1500, scene: "whoop-corridor", osd: { time: "00:05:19", channel: "R8", lap: "06", lapTime: "21.40", battery: "3.9", link: "LQ 92", speed: "024", label: "КОЛЛЕДЖ · WHOOP" } },
  { file: "podium", w: 1600, h: 1067, scene: "podium", osd: { time: "00:00:00", channel: "—", lap: "FIN", lapTime: "17.84", battery: "—", link: "—", speed: "000", label: "СОРЕВНОВАНИЯ · ПОДИУМ" } },
  { file: "team-briefing", w: 1600, h: 1067, scene: "team-briefing", osd: { time: "00:41:28", channel: "—", lap: "—", lapTime: "—", battery: "—", link: "—", speed: "000", label: "КОМАНДА · ОБЩИЙ СБОР" } },
  { file: "gates-build", w: 1600, h: 1067, scene: "gates-build", osd: { time: "00:15:44", channel: "—", lap: "—", lapTime: "0.00", battery: "—", link: "—", speed: "000", label: "ПОДГОТОВКА · ВОРОТА" } },
  { file: "battery-bank", w: 1200, h: 900, scene: "battery-bank", osd: { time: "00:06:37", channel: "—", lap: "—", lapTime: "0.00", battery: "25.2", link: "—", speed: "000", label: "ТЕХЗОНА · ЗАРЯДНЫЙ ПУНКТ" } },
  { file: "night-track", w: 1600, h: 1067, scene: "night-track", osd: { time: "00:19:05", channel: "R4", lap: "08", lapTime: "18.47", battery: "22.1", link: "LQ 96", speed: "097", label: "ТРАССА · ВЕЧЕРНЯЯ СМЕНА" } },
  { file: "track-day", w: 1600, h: 1067, scene: "track-day", osd: { time: "00:27:51", channel: "R1", lap: "05", lapTime: "18.09", battery: "21.6", link: "LQ 97", speed: "131", label: "ТРАССА · ВЫЕЗДНАЯ ТРЕНИРОВКА" } },
];

for (const p of plates) {
  const svg = wrap({
    id: p.file,
    w: p.w,
    h: p.h,
    body: scenes[p.scene](p.w, p.h),
    osd: p.osd,
  });
  writeFileSync(resolve(outDir, `${p.file}.svg`), svg, "utf8");
  console.log("written public/media/" + p.file + ".svg", `${p.w}x${p.h}`);
}

writeFileSync(resolve(outDir, "hero-track.svg"), heroTrack(), "utf8");
console.log("written public/media/hero-track.svg 1600x900");
