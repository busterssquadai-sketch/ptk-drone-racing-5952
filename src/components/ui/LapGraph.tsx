import { cn, signalNoise } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────────
   Локальная векторная графика (SVG, без внешних изображений).
   Инженерная эстетика: чертёжные линии, размерные стрелки, OSD.
   ───────────────────────────────────────────────────────────── */

/** Схема дрона в плане (top view) с размерными линиями и подписями осей */
export function DroneBlueprint({
  label = "QUAD-X · 220 ММ",
  accent = "orange",
  className,
}: {
  label?: string;
  accent?: "orange" | "cobalt";
  className?: string;
}) {
  const a = accent === "orange" ? "#f97316" : "#2563eb";
  const soft = accent === "orange" ? "#fed7aa" : "#bfdbfe";
  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={`Чертёж дрона в плане: ${label}`}
      className={cn("h-auto w-full", className)}
    >
      {/* Сетка */}
      <defs>
        <pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e4e4e7" strokeWidth="0.6" />
        </pattern>
        <pattern id="bp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={soft} strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#bp-grid)" />

      {/* Осевые линии */}
      <line x1="200" y1="20" x2="200" y2="280" stroke="#d4d4d8" strokeWidth="0.8" strokeDasharray="6 4" />
      <line x1="30" y1="150" x2="370" y2="150" stroke="#d4d4d8" strokeWidth="0.8" strokeDasharray="6 4" />

      {/* Диагональные лучи X-компоновки */}
      {[45, 135, 225, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const cx = 200 + Math.cos(rad) * 102;
        const cy = 150 + Math.sin(rad) * 102;
        return (
          <g key={deg}>
            {/* Луч рамы */}
            <line
              x1={200 + Math.cos(rad) * 20}
              y1={150 + Math.sin(rad) * 20}
              x2={cx}
              y2={cy}
              stroke="#3f3f46"
              strokeWidth="7"
              strokeLinecap="square"
            />
            <line
              x1={200 + Math.cos(rad) * 20}
              y1={150 + Math.sin(rad) * 20}
              x2={cx}
              y2={cy}
              stroke="#71717a"
              strokeWidth="2"
              strokeLinecap="square"
            />
            {/* Мотор */}
            <circle cx={cx} cy={cy} r="18" fill="#fafafa" stroke="#3f3f46" strokeWidth="2" />
            <circle cx={cx} cy={cy} r="9" fill="none" stroke={a} strokeWidth="2" />
            {/* Винт (круг заметания) */}
            <circle cx={cx} cy={cy} r="40" fill="none" stroke="#a1a1aa" strokeWidth="1" strokeDasharray="4 5" />
            {/* Лопасти */}
            <line
              x1={cx - Math.cos(rad) * 34}
              y1={cy - Math.sin(rad) * 34}
              x2={cx + Math.cos(rad) * 34}
              y2={cy + Math.sin(rad) * 34}
              stroke="#52525b"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        );
      })}

      {/* Центральный стек: FC / ESC */}
      <rect x="176" y="126" width="48" height="48" rx="3" fill="#ffffff" stroke="#3f3f46" strokeWidth="2" />
      <rect x="184" y="134" width="32" height="32" fill="url(#bp-hatch)" opacity="0.7" />
      <circle cx="200" cy="150" r="4" fill={a} />
      <path d="M 192 150 h -8 M 208 150 h 8 M 200 142 v -8 M 200 158 v 8" stroke="#3f3f46" strokeWidth="1.2" />

      {/* Камера (перед) */}
      <rect x="212" y="139" width="22" height="22" rx="2" fill="#18181b" />
      <circle cx="226" cy="150" r="6" fill="none" stroke="#fafafa" strokeWidth="1.6" />
      <circle cx="226" cy="150" r="2.2" fill={a} />
      <path d="M 234 150 l 12 -8 M 234 150 l 12 8" stroke="#3f3f46" strokeWidth="1.4" />
      <text x="250" y="146" fontSize="8" fontFamily="monospace" fill="#71717a">CAM</text>

      {/* Аккумулятор (зад) */}
      <rect x="150" y="132" width="18" height="36" rx="3" fill="#e4e4e7" stroke="#3f3f46" strokeWidth="1.6" />
      <path d="M 150 138 h -10 M 150 162 h -10" stroke="#3f3f46" strokeWidth="2" />
      <text x="98" y="146" fontSize="8" fontFamily="monospace" fill="#71717a">6S LiPo</text>

      {/* Размерная линия по диагонали (колёсная база) */}
      <line x1="128" y1="222" x2="272" y2="222" stroke={a} strokeWidth="1.2" />
      <line x1="128" y1="214" x2="128" y2="230" stroke={a} strokeWidth="1.2" />
      <line x1="272" y1="214" x2="272" y2="230" stroke={a} strokeWidth="1.2" />
      <path d="M 128 222 l 7 -3.5 v 7 z M 272 222 l -7 -3.5 v 7 z" fill={a} />
      <text x="200" y="238" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#52525b">
        WHEELBASE · 220 MM
      </text>

      {/* Вертикальные направляющие к размерной линии */}
      <line x1="128" y1="182" x2="128" y2="230" stroke="#d4d4d8" strokeWidth="0.7" strokeDasharray="2 3" />
      <line x1="272" y1="182" x2="272" y2="230" stroke="#d4d4d8" strokeWidth="0.7" strokeDasharray="2 3" />

      {/* Винты и направление вращения */}
      <text x="24" y="26" fontSize="8.5" fontFamily="monospace" fill="#71717a">
        {label}
      </text>
      <text x="376" y="26" fontSize="8.5" textAnchor="end" fontFamily="monospace" fill="#a1a1aa">
        TOP VIEW · NOT TO SCALE
      </text>
      <text x="24" y="284" fontSize="8.5" fontFamily="monospace" fill="#a1a1aa">
        ПТК 5952 · КСИК · ЧЕРТЁЖ-СХЕМА
      </text>
      {/* Уголки-засечки чертежа */}
      <path d="M 10 26 V 10 H 26 M 374 10 H 390 V 26 M 390 274 V 290 H 374 M 26 290 H 10 V 274" fill="none" stroke="#52525b" strokeWidth="1.4" />
    </svg>
  );
}

/** Количество ворот эталонной трассы полигона (источник правды для UI) */
export const TRACK_GATES = 5;

/** Статичная трасса с воротами (вид сверху) */
export function TrackDiagram({
  accent = "orange",
  className,
  lapTarget,
  gates = TRACK_GATES,
}: {
  accent?: "orange" | "cobalt";
  className?: string;
  /** Эталонное время круга, с (из данных пилотов) */
  lapTarget?: string;
  /** Число ворот на схеме */
  gates?: number;
}) {
  const a = accent === "orange" ? "#f97316" : "#2563eb";
  return (
    <svg viewBox="0 0 640 360" role="img" aria-label="Схема эталонной трассы с воротами" className={cn("h-auto w-full", className)}>
      <defs>
        <pattern id="tr-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#e4e4e7" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="#fafafa" />
      <rect width="640" height="360" fill="url(#tr-grid)" />

      {/* Траектория */}
      <path
        id="track-path"
        d="M 92 268 L 92 120 Q 92 76 136 76 L 268 76 Q 312 76 312 120 L 312 210 Q 312 254 356 254 L 500 254 Q 548 254 548 206 L 548 120 Q 548 84 512 84 L 420 84"
        fill="none"
        stroke="#d4d4d8"
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 92 268 L 92 120 Q 92 76 136 76 L 268 76 Q 312 76 312 120 L 312 210 Q 312 254 356 254 L 500 254 Q 548 254 548 206 L 548 120 Q 548 84 512 84 L 420 84"
        fill="none"
        stroke={a}
        strokeWidth="2.4"
        strokeDasharray="10 8"
        strokeLinecap="round"
      />

      {/* Старт/финиш */}
      <g transform="translate(92 268)">
        <rect x="-14" y="-22" width="28" height="8" fill="#18181b" />
        <rect x="-14" y="14" width="28" height="8" fill="#18181b" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-14 + i * 7} y={i % 2 === 0 ? -22 : 14} width="7" height="8" fill={i % 2 === 0 ? "#fafafa" : "#18181b"} />
        ))}
        <text x="26" y="6" fontSize="11" fontFamily="monospace" fill="#18181b" fontWeight="700">СТАРТ / ФИНИШ</text>
        <text x="26" y="22" fontSize="9.5" fontFamily="monospace" fill="#71717a">LAP 01 · 0.0 s</text>
      </g>

      {/* Ворота */}
      {[
        { x: 186, y: 76, n: "G1", rot: 0 },
        { x: 312, y: 158, n: "G2", rot: 90 },
        { x: 420, y: 254, n: "G3", rot: 0 },
        { x: 546, y: 168, n: "G4", rot: 90 },
        { x: 422, y: 84, n: "G5", rot: 0 },
      ]
        .slice(0, Math.max(1, Math.min(gates, 5)))
        .map((g) => (
        <g key={g.n} transform={`translate(${g.x} ${g.y}) rotate(${g.rot})`}>
          <rect x="-3.5" y="-22" width="7" height="7" fill={a} />
          <rect x="-3.5" y="15" width="7" height="7" fill={a} />
          <line x1="0" y1="-15" x2="0" y2="15" stroke={a} strokeWidth="1.2" strokeDasharray="3 3" />
          <text x="10" y="4" fontSize="10" fontFamily="monospace" fill="#3f3f46" transform={g.rot ? `rotate(${-g.rot})` : undefined}>
            {g.n}
          </text>
        </g>
      ))}

      {/* Маркеры-подсказки */}
      <text x="24" y="30" fontSize="10" fontFamily="monospace" fill="#71717a">
        ПОЛИГОН ПТК · ЭТАЛОННАЯ ТРАССА · {gates} {gates === 1 ? "ВОРОТА" : "ВОРОТ"}
      </text>
      {lapTarget && (
        <text x="616" y="30" fontSize="10" textAnchor="end" fontFamily="monospace" fill="#71717a">
          LAP TARGET · {lapTarget} s
        </text>
      )}
      <path d="M 10 26 V 10 H 26 M 614 10 H 630 V 26 M 630 334 V 350 H 614 M 26 350 H 10 V 334" fill="none" stroke="#52525b" strokeWidth="1.4" />
    </svg>
  );
}

/** Спарклайн телеметрии: детерминированный «сигнал» по точкам */
export function Sparkline({
  seed = 1,
  width = 160,
  height = 36,
  tone = "orange",
  className,
}: {
  seed?: number;
  width?: number;
  height?: number;
  tone?: "orange" | "cobalt" | "zinc";
  className?: string;
}) {
  const stroke = tone === "orange" ? "#f97316" : tone === "cobalt" ? "#2563eb" : "#71717a";
  const points = 26;
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const x = (i / (points - 1)) * width;
    const y = height / 2 + signalNoise(seed + i * 0.7, height * 0.32, seed * 0.13);
    pts.push([x, y]);
  }
  const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${d} L ${width} ${height} L 0 ${height} Z`;
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn("h-auto w-full", className)} aria-hidden>
      <path d={area} fill={stroke} opacity="0.1" />
      <path d={d} fill="none" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      {last && <circle cx={last[0]} cy={last[1]} r="2.4" fill={stroke} />}
    </svg>
  );
}
