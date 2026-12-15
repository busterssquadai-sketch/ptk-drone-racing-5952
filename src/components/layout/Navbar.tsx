"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { springSnappy } from "@/lib/motion";
import { Logo } from "./Logo";
import { buttonClass } from "@/components/ui/Button";

/** Индикатор состояния «связь есть» в шапке (декоративный) */
function LinkBadge() {
  return (
    <div className="hidden items-center gap-2 border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-600 xl:flex">
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-1.5 animate-ping-slow rounded-full bg-emerald-500 opacity-70" />
        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
      </span>
      <span className="text-zinc-800">ELRS 2.4</span>
      <span className="text-zinc-300">/</span>
      <span>LQ 98</span>
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) {
      window.setTimeout(() => menuButtonRef.current?.focus(), 0);
    }
  }, []);

  // Блокируем прокрутку под мобильным меню, Esc закрывает, Tab зациклен внутри меню
  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const focusables = () =>
      Array.from(
        menu?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((el) => el.offsetParent !== null);

    // Переводим фокус на первое меню при открытии
    const firstTimer = window.setTimeout(() => {
      const items = focusables();
      items[0]?.focus();
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !menu?.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(firstTimer);
    };
  }, [open, closeMenu]);

  // Навигация по ссылке в меню — закрыть без возврата фокуса
  // (паттерн React «adjusting state when a prop changes», без эффекта).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (open) setOpen(false);
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50">
      {/* Верхняя техническая полоса */}
      <div className="hidden border-b border-zinc-200 bg-zinc-50 md:block">
        <div className="container-x flex h-7 items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
          <span className="flex items-center gap-2">
            <span className="text-orange-700">■</span> ПТК НовГУ · Группа 5952 · КСИК
          </span>
          <span className="flex items-center gap-4">
            <span>Великий Новгород</span>
            <span className="text-zinc-300">|</span>
            <span>58.5213° N · 31.2697° E</span>
            <span className="text-zinc-300">|</span>
            <span className="text-zinc-700">Сезон 2026/27</span>
          </span>
        </div>
      </div>

      {/* Основная панель */}
      <div
        className={cn(
          "border-b bg-white/85 backdrop-blur-md transition-[border-color,box-shadow] duration-300",
          scrolled ? "border-zinc-300 shadow-[0_10px_30px_-24px_rgba(24,24,27,0.5)]" : "border-zinc-200",
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Основная навигация" className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-1.5 px-3 py-2 font-mono text-[11.5px] font-medium uppercase tracking-[0.1em] transition-colors",
                    active ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-900",
                  )}
                >
                  <span className={cn("text-[9px]", active ? "text-orange-700" : "text-zinc-600")}>
                    {item.code}
                  </span>
                  {item.label}
                  {active && (
                    <m.span
                      layoutId="nav-active"
                      transition={springSnappy}
                      className="absolute inset-x-2 -bottom-[1px] h-[2px] bg-orange-500"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <LinkBadge />
            <Link
              href="/contact"
              className={buttonClass("primary", "sm", "hidden sm:inline-flex")}
            >
              Вступить
              <ArrowUpRight aria-hidden className="size-3.5" />
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => (open ? closeMenu() : setOpen(true))}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              className="inline-flex size-11 items-center justify-center border border-zinc-300 bg-white text-zinc-800 transition-colors hover:border-orange-600 hover:text-orange-700 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Мобильное меню */}
      <AnimatePresence>
        {open && (
          <m.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Меню навигации"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-16 z-40 lg:hidden"
          >
            <div
              aria-hidden
              className="absolute inset-0 bg-white/70 backdrop-blur-sm"
              onClick={() => closeMenu()}
            />
            <m.nav
              aria-label="Мобильная навигация"
              initial={{ y: -14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={springSnappy}
              className="relative mx-3 mt-3 border border-zinc-300 bg-white shadow-[0_30px_60px_-30px_rgba(24,24,27,0.45)]"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
                <span className="label-mono text-zinc-500">
                  Навигация · {String(NAV_ITEMS.length).padStart(2, "0")}{" "}
                  {NAV_ITEMS.length < 5 ? "раздела" : "разделов"}
                </span>
                <span className="label-mono text-orange-700">5952</span>
              </div>
              <ul className="divide-y divide-zinc-100">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => closeMenu(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between px-4 py-3.5 font-display text-base font-semibold uppercase tracking-tight transition-colors",
                          active ? "bg-orange-50 text-orange-700" : "text-zinc-800 hover:bg-zinc-50",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span className="font-mono text-[11px] font-medium text-zinc-600">
                            {item.code}
                          </span>
                          {item.label}
                        </span>
                        <ArrowUpRight
                          aria-hidden
                          className={cn("size-4", active ? "text-orange-700" : "text-zinc-500")}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="border-t border-zinc-200 p-4">
                <Link
                  href="/contact"
                  onClick={() => closeMenu(false)}
                  className={buttonClass("primary", "md", "w-full")}
                >
                  Записаться в команду
                  <ArrowUpRight aria-hidden className="size-4" />
                </Link>
              </div>
            </m.nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
