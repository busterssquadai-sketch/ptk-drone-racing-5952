import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "cobalt" | "outline" | "ghost" | "solid";
type Size = "sm" | "md" | "lg";

const BASE =
  "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap border font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-50";

const VARIANTS: Record<Variant, string> = {
  primary:
    "border-orange-600 bg-orange-500 text-white shadow-[0_14px_30px_-16px_rgba(249,115,22,0.9)] hover:bg-orange-600 hover:shadow-[0_18px_36px_-14px_rgba(234,88,12,0.85)] active:translate-y-px",
  cobalt:
    "border-blue-700 bg-blue-600 text-white shadow-[0_14px_30px_-16px_rgba(37,99,235,0.9)] hover:bg-blue-700 active:translate-y-px",
  solid:
    "border-zinc-900 bg-zinc-900 text-white hover:border-orange-500 hover:bg-zinc-800 active:translate-y-px",
  outline:
    "border-zinc-300 bg-white/80 text-zinc-800 hover:border-orange-500 hover:text-orange-700 active:translate-y-px",
  ghost: "border-transparent bg-transparent text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[11px]",
  md: "h-11 px-5",
  lg: "h-12 px-6 text-[13px]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  icon?: boolean;
  external?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
}

/** Ссылка-кнопка. Стрелка микросдвигается при наведении */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  icon = false,
  external = false,
  onClick,
  ...rest
}: ButtonLinkProps) {
  const content = (
    <>
      <span>{children}</span>
      {icon && (
        <ArrowUpRight
          aria-hidden
          className="size-4 transition-transform duration-300 ease-out group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
        />
      )}
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass(variant, size, className)}
        onClick={onClick}
        aria-label={rest["aria-label"]}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={buttonClass(variant, size, className)}
      onClick={onClick}
      aria-label={rest["aria-label"]}
    >
      {content}
    </Link>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export function Button({ variant = "primary", size = "md", className, children, ...props }: ButtonProps) {
  return (
    <button className={buttonClass(variant, size, className)} {...props}>
      {children}
    </button>
  );
}
