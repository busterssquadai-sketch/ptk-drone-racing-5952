import type { DroneClass } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Силуэт дрона в плане, параметризованный классом борта.
 * Используется как «превью» в карточках флота — без растровых изображений.
 */
export function DroneSilhouette({
  droneClass,
  accent = "orange",
  className,
  showGuides = true,
}: {
  droneClass: DroneClass;
  accent?: "orange" | "cobalt";
  className?: string;
  showGuides?: boolean;
}) {
  const a = accent === "orange" ? "#f97316" : "#2563eb";
  const aSoft = accent === "orange" ? "#ffedd5" : "#dbeafe";

  // Геометрия по классу
  const geo =
    droneClass === "whoop"
      ? { arm: 52, prop: 38, body: 26, rotor: 14, duct: true }
      : droneClass === "35"
        ? { arm: 74, prop: 50, body: 30, rotor: 16, duct: false }
        : { arm: 96, prop: 62, body: 34, rotor: 18, duct: false };

  const cx = 200;
  const cy = 140;

  return (
    <svg
      viewBox="0 0 400 280"
      role="img"
      aria-label={`Силуэт дрона класса ${droneClass}`}
      className={cn("h-auto w-full", className)}
    >
      <defs>
        <pattern id={`grid-${droneClass}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e4e4e7" strokeWidth="0.6" />
        </pattern>
        <radialGradient id={`glow-${droneClass}-${accent}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={aSoft} stopOpacity="0.9" />
          <stop offset="100%" stopColor={aSoft} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Фоновая сетка */}
      <rect width="400" height="280" fill="#fafafa" />
      <rect width="400" height="280" fill={`url(#grid-${droneClass})`} />
      <rect width="400" height="280" fill={`url(#glow-${droneClass}-${accent})`} />

      {/* Направляющие окружности */}
      {showGuides && (
        <>
          <circle cx={cx} cy={cy} r={geo.arm + geo.prop * 0.55} fill="none" stroke="#d4d4d8" strokeWidth="0.8" strokeDasharray="3 5" />
          <line x1={cx - 170} y1={cy} x2={cx + 170} y2={cy} stroke="#e4e4e7" strokeWidth="0.8" strokeDasharray="5 5" />
          <line x1={cx} y1={20} x2={cx} y2={260} stroke="#e4e4e7" strokeWidth="0.8" strokeDasharray="5 5" />
        </>
      )}

      {[45, 135, 225, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const mx = cx + Math.cos(rad) * geo.arm;
        const my = cy + Math.sin(rad) * geo.arm * 0.82;
        return (
          <g key={deg}>
            {/* Луч рамы */}
            <line
              x1={cx + Math.cos(rad) * (geo.body * 0.45)}
              y1={cy + Math.sin(rad) * (geo.body * 0.45) * 0.82}
              x2={mx}
              y2={my}
              stroke="#27272a"
              strokeWidth={droneClass === "whoop" ? 6 : 7}
              strokeLinecap="square"
            />
            {geo.duct ? (
              <>
                {/* Защитный кожух Whoop */}
                <circle cx={mx} cy={my} r={geo.prop * 0.72} fill={aSoft} fillOpacity="0.55" stroke="#3f3f46" strokeWidth="4" />
                <circle cx={mx} cy={my} r={geo.prop * 0.72 - 7} fill="#fafafa" stroke="#a1a1aa" strokeWidth="1" />
                <circle cx={mx} cy={my} r={geo.rotor * 0.6} fill="#18181b" />
                <circle cx={mx} cy={my} r={geo.rotor * 0.24} fill={a} />
                <line x1={mx - geo.prop * 0.5} y1={my} x2={mx + geo.prop * 0.5} y2={my} stroke="#52525b" strokeWidth="2.6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx={mx} cy={my} r={geo.prop * 0.72} fill="none" stroke="#a1a1aa" strokeWidth="1.1" strokeDasharray="5 5" />
                <circle cx={mx} cy={my} r={geo.rotor} fill="#18181b" />
                <circle cx={mx} cy={my} r={geo.rotor * 0.45} fill="none" stroke={a} strokeWidth="2.6" />
                <line
                  x1={mx - Math.cos(rad + 0.6) * geo.prop * 0.68}
                  y1={my - Math.sin(rad + 0.6) * geo.prop * 0.68 * 0.82}
                  x2={mx + Math.cos(rad + 0.6) * geo.prop * 0.68}
                  y2={my + Math.sin(rad + 0.6) * geo.prop * 0.68 * 0.82}
                  stroke="#3f3f46"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        );
      })}

      {/* Корпус */}
      <rect
        x={cx - geo.body}
        y={cy - geo.body * 0.72}
        width={geo.body * 2}
        height={geo.body * 1.44}
        rx={6}
        fill="#ffffff"
        stroke="#27272a"
        strokeWidth="2.4"
      />
      <rect x={cx - geo.body * 0.55} y={cy - geo.body * 0.38} width={geo.body * 1.1} height={geo.body * 0.76} rx={2} fill="#f4f4f5" stroke="#a1a1aa" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={3.6} fill={a} />
      {/* Камера */}
      <rect x={cx + geo.body * 0.15} y={cy - 8} width={13} height={16} rx={2.5} fill="#18181b" />
      <circle cx={cx + geo.body * 0.15 + 6.5} cy={cy} r={4.2} fill="none" stroke="#fafafa" strokeWidth="1.4" />
      <circle cx={cx + geo.body * 0.15 + 6.5} cy={cy} r={1.6} fill={a} />

      {/* Подписи */}
      <text x="16" y="24" fontSize="9.5" fontFamily="monospace" fill="#71717a">
        {droneClass === "whoop" ? "WHOOP · ЗАЩИТА ВИНТОВ" : droneClass === "35" ? "3.5\" · 155–158 ММ" : "5\" RACE · 220–225 ММ"}
      </text>
      <text x="384" y="262" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="#a1a1aa">
        PLAN VIEW
      </text>
      <path d="M 10 24 V 10 H 24 M 376 10 H 390 V 24 M 390 256 V 270 H 376 M 24 270 H 10 V 256" fill="none" stroke="#52525b" strokeWidth="1.3" />
    </svg>
  );
}
