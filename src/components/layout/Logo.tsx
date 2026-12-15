import Link from "next/link";
import { cn } from "@/lib/utils";

/** Знак команды: квадрокоптер в шестиграннике OSD-разметки */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className={cn("size-10 shrink-0", className)}
      fill="none"
    >
      <path
        d="M24 2.5 43.5 13.75v20.5L24 45.5 4.5 34.25v-20.5L24 2.5Z"
        fill="#ffffff"
        stroke="#18181b"
        strokeWidth="2"
      />
      {/* Лучи рамы */}
      <path d="M24 24 15 15M24 24l9-9M24 24l-9 9M24 24l9 9" stroke="#3f3f46" strokeWidth="3.2" strokeLinecap="square" />
      {/* Моторы */}
      <circle cx="14.5" cy="14.5" r="5.2" fill="#fafafa" stroke="#18181b" strokeWidth="1.8" />
      <circle cx="33.5" cy="14.5" r="5.2" fill="#fafafa" stroke="#18181b" strokeWidth="1.8" />
      <circle cx="14.5" cy="33.5" r="5.2" fill="#fafafa" stroke="#18181b" strokeWidth="1.8" />
      <circle cx="33.5" cy="33.5" r="5.2" fill="#fafafa" stroke="#18181b" strokeWidth="1.8" />
      <circle cx="14.5" cy="14.5" r="1.9" fill="#f97316" />
      <circle cx="33.5" cy="14.5" r="1.9" fill="#f97316" />
      <circle cx="14.5" cy="33.5" r="1.9" fill="#f97316" />
      <circle cx="33.5" cy="33.5" r="1.9" fill="#2563eb" />
      {/* Центральный стек */}
      <rect x="19.5" y="19.5" width="9" height="9" rx="1.5" fill="#18181b" />
      <circle cx="24" cy="24" r="1.8" fill="#f97316" />
      {/* Уголки-засечки */}
      <path d="M6 12V6h6M36 6h6v6M42 36v6h-6M12 42H6v-6" stroke="#f97316" strokeWidth="1.6" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  compact?: boolean;
  onNavigate?: () => void;
}

export function Logo({ className, compact = false, onNavigate }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className={cn("group flex min-h-11 items-center gap-3", className)}
    >
      <LogoMark className="size-9 transition-transform duration-300 group-hover:-rotate-6" />
      <span className="flex flex-col leading-none">
        <span className="flex items-baseline gap-1.5 font-display text-[15px] font-bold uppercase tracking-tight text-zinc-900">
          ПТК
          <span className="text-orange-700 transition-colors group-hover:text-orange-700">5952</span>
        </span>
        {!compact && (
          <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-zinc-600">
            Drone Racing · НовГУ
          </span>
        )}
      </span>
      <span className="sr-only">— на главную</span>
    </Link>
  );
}
