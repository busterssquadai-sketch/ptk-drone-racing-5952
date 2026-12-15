import Link from "next/link";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { EXTERNAL_LINKS, NAV_ITEMS, SITE } from "@/lib/site";
import { Logo } from "./Logo";
import { StatusDot } from "@/components/ui/Tag";
import { getDataUpdatedAt, isDemoData } from "@/lib/data";

export function Footer() {
  // Год берём из даты сборки (детерминированно для статического рендера
  // в режиме Cache Components — без обращения к «живым» Date() во время пререндера).
  const year = 2026;
  // «BUILD 26.12» заменён на реальную дату обновления данных из src/data/*.json
  const updated = getDataUpdatedAt();
  const buildLabel = updated.split("-").reverse().slice(0, 2).join(".");
  const demo = isDemoData();

  return (
    <footer className="relative mt-auto border-t border-zinc-200 bg-white">
      {/* Техническая линейка-разделитель */}
      <div aria-hidden className="tick-rule w-full opacity-60" />

      <div className="container-x grid gap-10 py-12 md:grid-cols-12 md:py-16">
        {/* Бренд */}
        <div className="md:col-span-5">
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-zinc-600">
            Студенческая команда гонок дронов Политехнического колледжа НовГУ. Проектируем, собираем и
            пилотируем FPV-борты, выступаем на соревнованиях и учим новичков.
          </p>
          {demo && (
            <p className="mt-3 max-w-sm border-l-2 border-zinc-300 pl-3 text-[12px] leading-relaxed text-zinc-600">
              Состав, телеметрия и флот на портале — демонстрационный концепт команды 5952 для
              наполнения реальными данными; фото-плейты — иллюстративные OSD-схемы.
            </p>
          )}
          <dl className="mt-6 grid gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-600">
            <div className="flex items-start gap-2">
              <dt className="sr-only">Город и колледж</dt>
              <dd className="flex items-start gap-2">
                <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0 text-orange-700" />
                <span>
                  {SITE.city} · {SITE.college}
                </span>
              </dd>
            </div>
            <div className="flex items-start gap-2">
              <dt className="sr-only">Почта команды</dt>
              <dd className="flex items-start gap-2">
                <Mail aria-hidden className="mt-0.5 size-3.5 shrink-0 text-orange-700" />
                <a href={`mailto:${SITE.email}`} className="underline-offset-4 hover:text-orange-700 hover:underline">
                  {SITE.email}
                </a>
              </dd>
            </div>
          </dl>
          <p className="mt-4 flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-zinc-600">
            <StatusDot tone="orange" />
            Приём в команду открыт — сезон 2026/27
          </p>
        </div>

        {/* Разделы */}
        <nav aria-label="Разделы сайта" className="md:col-span-3">
          <h2 className="label-mono text-zinc-500">Разделы</h2>
          <ul className="mt-4 space-y-2.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group inline-flex items-center gap-2 text-sm text-zinc-700 transition-colors hover:text-orange-700"
                >
                  <span className="font-mono text-[10px] text-zinc-600 group-hover:text-orange-700">
                    {item.code}
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Внешние площадки */}
        <div className="md:col-span-4">
          <h2 className="label-mono text-zinc-500">На связи</h2>
          <ul className="mt-4 grid gap-2">
            {EXTERNAL_LINKS.slice(0, 5).map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  className="group flex items-center justify-between gap-3 border border-zinc-200 bg-zinc-50 px-3.5 py-3 transition-colors hover:border-orange-300 hover:bg-orange-50/50"
                >
                  <span className="flex flex-col">
                    <span className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-zinc-900">
                      {link.label}
                    </span>
                    <span className="mt-0.5 text-xs text-zinc-500">{link.handle}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-zinc-600 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-orange-700"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Нижняя телеметрическая строка */}
      <div className="border-t border-zinc-200 bg-zinc-50">
        <div className="container-x flex flex-col gap-2 py-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {SITE.name} · {SITE.department}
          </span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/privacy" className="underline-offset-4 hover:text-orange-700 hover:underline">
              Политика данных
            </Link>
            <span aria-hidden className="text-zinc-300">/</span>
            <span>CH 5.8 ГГц</span>
            <span aria-hidden className="text-zinc-300">/</span>
            <span>ELRS 2.4 ГГц</span>
            <span aria-hidden className="text-zinc-300">/</span>
            <span className="text-zinc-700">ДАННЫЕ {buildLabel}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
