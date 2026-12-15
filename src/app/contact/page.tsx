import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Radio,
  Send,
  Users,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ContactForm } from "@/components/contact/ContactForm";
import { Reveal } from "@/components/ui/Reveal";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { StatusDot } from "@/components/ui/Tag";
import { EXTERNAL_LINKS, SITE } from "@/lib/site";
import { buttonClass } from "@/components/ui/Button";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = pageMetadata({
  title: "Контакты",
  description:
    "Свяжитесь с командой гонок дронов ПТК 5952: форма заявки в команду, Telegram, VK, почта и адрес. Приём в команду открыт — опыт не обязателен.",
  path: "/contact",
  og: "contact",
});

const LINK_ICONS: Record<string, typeof Send> = {
  bot: Bot,
  telegram: Send,
  vk: MessageCircle,
  youtube: Globe,
  github: Globe,
  mail: Mail,
  site: Globe,
};

const STEPS = [
  { n: "01", title: "Заявка принята", text: "Форма уходит в Telegram команды за пару секунд — видишь экран «Принято»." },
  { n: "02", title: "Ответ в Telegram / на контакт", text: "В течение 1–2 дней пишем на указанный контакт и отвечаем на вопросы." },
  { n: "03", title: "Сбор", text: "Приходишь на ближайший общий сбор: знакомимся, показываем борта и мастерскую." },
  { n: "04", title: "Первый полёт", text: "Симулятор → whoop в помещении → первый круг на трассе под присмотром инструктора." },
];

export default function ContactPage() {
  const telegram = EXTERNAL_LINKS.find((l) => l.kind === "telegram");

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Контакты", path: "/contact" },
        ])}
      />
      <PageHero
        code="05"
        eyebrow="Контакты"
        title={
          <>
            Выходи <span className="text-orange-700">на связь</span>
          </>
        }
        description="Хочешь в команду, есть вопрос по материалам базы знаний или приглашение на соревнования — напиши нам. Форма заявки уходит в Telegram команды через бота @ptk5952dronebot."
        meta={[
          { label: "Ответ", value: "1–2 дня" },
          { label: "Набор", value: "Открыт · сезон 2026/27" },
          { label: "Опыт", value: "Не обязателен" },
        ]}
        aside={
          <div className="relative lab-card overflow-hidden p-5">
            <OsdFrame tone="cobalt" size={12} offset={-6} />
            <div className="flex items-center justify-between">
              <span className="label-mono text-zinc-500">Канал связи</span>
              <span className="osd-pill border-emerald-300 bg-emerald-50 text-emerald-700">
                <StatusDot tone="green" />
                On-line
              </span>
            </div>
            <ul className="mt-4 space-y-2.5 font-mono text-[11.5px] text-zinc-700">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-orange-700" aria-hidden />
                <span>
                  {SITE.city}
                  <br />
                  <span className="text-zinc-500">{SITE.college}</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Users className="mt-0.5 size-4 shrink-0 text-orange-700" aria-hidden />
                <span>
                  Группа {SITE.group} · КСИК
                  <br />
                  <span className="text-zinc-500">{SITE.department}</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Radio className="mt-0.5 size-4 shrink-0 text-orange-700" aria-hidden />
                <span>
                  Сборы: по договорённости
                  <br />
                  <span className="text-zinc-500">напиши — подскажем ближайшую дату</span>
                </span>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-200 pt-4">
              <a
                href={`mailto:${SITE.email}`}
                className={buttonClass("outline", "sm")}
              >
                <Mail className="size-3.5" aria-hidden />
                {SITE.email}
              </a>
            </div>
          </div>
        }
      />

      {/* Форма + ссылки */}
      <section className="bg-[#fafafa] py-12 sm:py-16 lg:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Форма */}
          <div className="lg:col-span-7 xl:col-span-7">
            <div className="mb-6 flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-orange-500" />
              <span className="label-mono text-zinc-500">
                <span className="text-orange-700">01</span> / Заявка в команду
              </span>
            </div>
            <ContactForm />
          </div>

          {/* Ссылки и блоки */}
          <aside className="lg:col-span-5 xl:col-span-5">
            <div className="mb-6 flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-blue-600" />
              <span className="label-mono text-zinc-500">
                <span className="text-blue-700">02</span> / Ссылки и площадки
              </span>
            </div>

            <div className="grid gap-3">
              {EXTERNAL_LINKS.map((link, i) => {
                const Icon = LINK_ICONS[link.kind] ?? Globe;
                const isMail = link.href.startsWith("mailto:");
                return (
                  <Reveal key={link.href} delay={i * 0.05}>
                    <a
                      href={link.href}
                      target={isMail ? undefined : "_blank"}
                      rel={isMail ? undefined : "noopener noreferrer"}
                      className="group flex items-center justify-between gap-4 border border-zinc-200 bg-white px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_22px_44px_-36px_rgba(24,24,27,0.45)]"
                    >
                      <span className="flex min-w-0 items-center gap-3.5">
                        <span className="flex size-10 shrink-0 items-center justify-center border border-zinc-200 bg-[#fafafa] text-zinc-700 transition-colors group-hover:border-orange-300 group-hover:bg-orange-50 group-hover:text-orange-700">
                          <Icon className="size-4.5" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-mono text-[11.5px] font-semibold uppercase tracking-[0.1em] text-zinc-900">
                            {link.label}
                          </span>
                          <span className="mt-0.5 block truncate font-mono text-[11.5px] text-blue-700">
                            {link.handle}
                          </span>
                          <span className="mt-1 block text-[12px] leading-snug text-zinc-500">
                            {link.description}
                          </span>
                        </span>
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="size-4 shrink-0 text-zinc-600 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-orange-700"
                      />
                    </a>
                  </Reveal>
                );
              })}
            </div>

            {/* Мини-блок: что будет после отправки */}
            <div id="after-submit" className="relative mt-6 scroll-mt-28 border border-zinc-200 bg-[#f4f4f5] p-5">
              <p className="label-mono flex items-center gap-2 text-zinc-700">
                <Clock className="size-3.5 text-orange-700" aria-hidden />
                Что будет после отправки
              </p>
              <ol className="mt-4 space-y-3.5">
                {STEPS.map((s) => (
                  <li key={s.n} className="flex gap-3">
                    <span className="num mt-0.5 shrink-0 text-[11px] font-bold text-orange-700">{s.n}</span>
                    <span>
                      <span className="block font-display text-[13px] font-semibold uppercase tracking-tight text-zinc-900">
                        {s.title}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-zinc-600">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-4 border-t border-zinc-200 pt-3.5">
                <a
                  href={`https://t.me/${SITE.telegramBot}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("outline", "sm", "w-full")}
                >
                  <Send className="size-3.5" aria-hidden />
                  Бот команды @{SITE.telegramBot}
                </a>
                {telegram && (
                  <a
                    href={telegram.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex w-full items-center justify-center gap-1.5 px-2 py-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-600 underline-offset-4 transition-colors hover:text-orange-700 hover:underline"
                  >
                    Написать напрямую в Telegram
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                )}
                <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-600">
                  Как обрабатываются данные из формы — на странице{" "}
                  <Link
                    href="/privacy"
                    className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800"
                  >
                    «Политика данных»
                  </Link>
                  .
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Техническая сноска */}
      <section data-print="hide" className="border-t border-zinc-200 bg-white py-10">
        <div className="container-x">
          <div className="relative border border-dashed border-zinc-300 px-5 py-4">
            <p className="label-mono text-zinc-600">Для разработчиков · API</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600">
              Форма отправляет{" "}
              <code className="font-mono text-zinc-900">POST /api/contact</code> с JSON-телом{" "}
              <code className="font-mono text-zinc-900">
                {"{ name, group, experience, direction, contact, message, consent, website, startedAt }"}
              </code>
              . Route Handler валидирует данные схемой Zod (лимиты длины, нормализация строк), проверяет
              honeypot-поле <code className="font-mono text-zinc-900">website</code>, ограничивает частоту
              запросов по хэшу IP и отправляет уведомление через Telegram Bot API от имени бота{" "}
              <a
                href={`https://t.me/${SITE.telegramBot}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-zinc-900 underline-offset-2 hover:text-orange-700 hover:underline"
              >
                @{SITE.telegramBot}
              </a>{" "}
              (<code className="font-mono text-zinc-900">TELEGRAM_BOT_TOKEN</code>,{" "}
              <code className="font-mono text-zinc-900">TELEGRAM_CHAT_ID</code>). Диагностика{" "}
              <code className="font-mono text-zinc-900">GET /api/contact</code> в production закрыта и
              доступна только с заголовком{" "}
              <code className="font-mono text-zinc-900">Authorization: Bearer &lt;ADMIN_DIAG_TOKEN&gt;</code>
              . Данные из формы не логируются; IP хранится только как sha256-хэш с солью.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
