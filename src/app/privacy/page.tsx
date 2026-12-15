import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Database,
  FileText,
  Lock,
  Mail,
  Scale,
  Send,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { Tag } from "@/components/ui/Tag";
import { buttonClass } from "@/components/ui/Button";
import { CONSENT_VERSION, FIELD_LIMITS } from "@/lib/contact-schema";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/utils";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

/** Дата вступления политики в силу — совпадает с версией согласия в форме */
const POLICY_UPDATED = "2026-12-15";

export const metadata: Metadata = pageMetadata({
  title: "Политика обработки персональных данных",
  description:
    "Как команда гонок дронов ПТК 5952 (группа 5952, КСИК) обрабатывает данные из формы заявки: какие поля собираются, куда уходят, кто получает и сколько хранятся.",
  path: "/privacy",
  og: "privacy",
});

interface PolicySection {
  code: string;
  icon: typeof FileText;
  title: string;
  intro?: string;
  items: { label: string; text: string }[];
}

const SECTIONS: PolicySection[] = [
  {
    code: "01",
    icon: UserCheck,
    title: "Кто обрабатывает данные",
    intro:
      "Оператор данных — команда гонок дронов ПТК НовГУ (группа 5952, специальность 09.02.01 КСИК). Заявки принимает и обрабатывает состав команды; связь с оператором — через Telegram-бота команды или почту.",
    items: [
      { label: "Команда", text: `Группа ${SITE.group} (КСИК) · ${SITE.college}` },
      { label: "Площадка", text: `${SITE.city} · ${SITE.college}` },
      { label: "Контакт", text: `${SITE.email} · Telegram @${SITE.telegramBot}` },
    ],
  },
  {
    code: "02",
    icon: Database,
    title: "Какие данные собирает форма",
    intro:
      "Мы собираем только то, что нужно, чтобы ответить на заявку. Все поля формы отправляются добровольно и по явному согласию (чекбокс).",
    items: [
      { label: "Имя", text: `Как к тебе обращаться · до ${FIELD_LIMITS.name} символов` },
      { label: "Группа", text: `Учебная группа или подразделение · до ${FIELD_LIMITS.group} символов` },
      { label: "Опыт и направление", text: "Уровень в FPV и интересующая роль — из фиксированного списка" },
      { label: "Контакт", text: `Telegram, VK, e-mail или телефон · до ${FIELD_LIMITS.contact} символов` },
      { label: "Комментарий", text: `Необязательно · до ${FIELD_LIMITS.message} символов` },
      {
        label: "Служебные данные",
        text: "Технические: хэш IP-адреса (для защиты от спама, необратимый), время заполнения формы, версия согласия",
      },
    ],
  },
  {
    code: "03",
    icon: Send,
    title: "Куда уходят данные и кто их получает",
    intro:
      "Форма не сохраняет данные на сайте и не передаёт их рекламным или сторонним сервисам. Единственный получатель — Telegram-бот команды.",
    items: [
      { label: "Получатель", text: `Telegram-бот @${SITE.telegramBot} → приватный чат команды` },
      { label: "Платформа", text: "Telegram Messenger (Bot API) — доставка уведомления о заявке" },
      { label: "Сайт", text: "Данные формы не записываются в базу данных сайта и не логируются" },
      { label: "IP-адрес", text: "Не хранится в открытом виде: только sha256-хэш с солью для rate-limit" },
    ],
  },
  {
    code: "04",
    icon: Clock,
    title: "Цель и срок хранения",
    intro:
      "Данные используются исключительно для ответа на заявку: связаться с заявителем, пригласить на сбор и подсказать, с чего начать.",
    items: [
      { label: "Цель", text: "Ответ на заявку и организация первого шага в команде" },
      { label: "Срок", text: "До завершения переписки по заявке, но не более 12 месяцев с даты отправки" },
      { label: "Удаление", text: "По запросу в Telegram или на почту — сообщение в чате команды удаляется вручную" },
      { label: "Рассылки", text: "Не используем: рекламных и автоматических рассылок нет" },
    ],
  },
  {
    code: "05",
    icon: Scale,
    title: "Правовые основания и права заявителя",
    intro:
      "Обработка ведётся по согласию субъекта (ст. 6 152-ФЗ «О персональных данных»). Согласие добровольное и может быть отозвано в любой момент.",
    items: [
      { label: "Согласие", text: `Явный чекбокс в форме · редакция ${CONSENT_VERSION}` },
      { label: "Отзыв", text: "Напишите боту или на почту — удалим переписку по заявке" },
      { label: "Доступ", text: "Можно запросить, какие данные о заявке у нас есть" },
      { label: "Минимум", text: "Без обязательных полей (имя, группа, контакт) заявку принять нельзя — это необходимый минимум" },
    ],
  },
  {
    code: "06",
    icon: Lock,
    title: "Как мы защищаем форму",
    intro:
      "Форма защищена от автоматического спама и злоупотреблений; персональные данные не попадают в логи сервера.",
    items: [
      { label: "Honeypot", text: "Скрытое поле-ловушка отсеивает ботов без отправки сообщения" },
      { label: "Rate limit", text: "Не более 5 заявок за 10 минут с одного IP (по хэшу, не по адресу)" },
      { label: "Валидация", text: "Строгие лимиты длины, нормализация строк, экранирование HTML в Telegram" },
      { label: "Логи", text: "Пишутся только коды ответа Telegram — без имени, контакта и текста заявки" },
    ],
  },
];

export default function PrivacyPage() {
  const siteUrl = getSiteUrl().replace(/^https?:\/\//, "");

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Политика данных", path: "/privacy" },
        ])}
      />
      <PageHero
        code="06"
        eyebrow="Приватность"
        title={
          <>
            Политика <span className="text-orange-700">данных</span>
          </>
        }
        description="Коротко и без юридического тумана: какие поля собирает форма заявки, куда они уходят, кто их видит и как их удалить. Документ относится только к форме на /contact."
        meta={[
          { label: "Редакция", value: POLICY_UPDATED },
          { label: "Согласие", value: CONSENT_VERSION },
          { label: "Объём", value: "5 полей + служебные" },
        ]}
        aside={
          <div className="relative lab-card overflow-hidden p-5">
            <OsdFrame tone="cobalt" size={12} offset={-6} />
            <div className="flex items-center justify-between">
              <span className="label-mono text-zinc-500">DATA.TRACE</span>
              <Tag variant="cobalt">
                <ShieldCheck className="size-3" aria-hidden />
                152-ФЗ
              </Tag>
            </div>
            <pre className="mt-4 overflow-x-auto border border-zinc-200 bg-[#f4f4f5] px-3.5 py-3 font-mono text-[10.5px] leading-relaxed text-zinc-700">
{`> FORM.FIELDS ........ name, group, experience,
>                      direction, contact, message
> STORAGE ............ none on site
> DELIVERY ........... Telegram bot @${SITE.telegramBot}
> IP ................. sha256(ip+salt), rate-limit
> LOGS ............... status codes only`}
            </pre>
            <p className="mt-4 border-t border-zinc-200 pt-3.5 text-[12px] leading-relaxed text-zinc-600">
              Вопросы по данным — на почту{" "}
              <a
                href={`mailto:${SITE.email}`}
                className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800"
              >
                {SITE.email}
              </a>{" "}
              или боту{" "}
              <a
                href={`https://t.me/${SITE.telegramBot}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800"
              >
                @{SITE.telegramBot}
              </a>
              .
            </p>
          </div>
        }
      />

      <section className="border-b border-zinc-200 bg-[#fafafa] py-12 sm:py-16">
        <div className="container-x">
          <div className="mb-8 flex flex-col gap-3 border-l-2 border-orange-600 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13.5px] leading-relaxed text-zinc-700">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-orange-700">
                Коротко
              </span>{" "}
              — форма отправляет заявку в Telegram-бот команды. Данные не хранятся на сайте, не
              передаются третьим лицам и удаляются по первому запросу.
            </p>
            <Link href="/contact" className={buttonClass("outline", "sm", "shrink-0")}>
              <ArrowLeft className="size-3.5" aria-hidden />
              К форме заявки
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <article
                  key={s.code}
                  id={`section-${s.code}`}
                  className="relative scroll-mt-28 border border-zinc-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center border border-zinc-200 bg-[#fafafa] text-zinc-700">
                        <Icon className="size-4.5" aria-hidden />
                      </span>
                      <div>
                        <div className="label-mono text-zinc-500">
                          <span className="text-orange-700">{s.code}</span> / раздел
                        </div>
                        <h2 className="mt-1 font-display text-lg font-bold uppercase leading-tight tracking-tight text-zinc-900">
                          {s.title}
                        </h2>
                      </div>
                    </div>
                  </div>
                  {s.intro && (
                    <p className="mt-4 text-[13.5px] leading-relaxed text-zinc-600">{s.intro}</p>
                  )}
                  <dl className="mt-4 divide-y divide-dashed divide-zinc-200 border-t border-zinc-200">
                    {s.items.map((item) => (
                      <div key={item.label} className="grid gap-1 py-2.5 sm:grid-cols-[130px_1fr] sm:gap-4">
                        <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                          {item.label}
                        </dt>
                        <dd className="text-[13px] leading-relaxed text-zinc-800">{item.text}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              );
            })}
          </div>

          <div className="mt-8 grid gap-3 border border-dashed border-zinc-300 bg-white px-5 py-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-orange-700" aria-hidden />
              <div>
                <div className="label-mono text-zinc-500">Почта</div>
                <a
                  href={`mailto:${SITE.email}`}
                  className="mt-0.5 block font-mono text-[12px] text-zinc-900 underline-offset-2 hover:text-orange-700 hover:underline"
                >
                  {SITE.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Send className="mt-0.5 size-4 shrink-0 text-orange-700" aria-hidden />
              <div>
                <div className="label-mono text-zinc-500">Telegram-бот</div>
                <a
                  href={`https://t.me/${SITE.telegramBot}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 block font-mono text-[12px] text-zinc-900 underline-offset-2 hover:text-orange-700 hover:underline"
                >
                  @{SITE.telegramBot}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <FileText className="mt-0.5 size-4 shrink-0 text-orange-700" aria-hidden />
              <div>
                <div className="label-mono text-zinc-500">Страница</div>
                <div className="mt-0.5 font-mono text-[12px] text-zinc-900">
                  {siteUrl}/privacy
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 text-[12px] leading-relaxed text-zinc-600">
            Политика описывает обработку данных только формой заявки на этом портале и не заменяет
            внутренние документы колледжа и НовГУ. При изменении формы или получателя данных
            редакция политики и версия согласия обновляются, а в Telegram-сообщении фиксируется
            версия согласия, действовавшая на момент отправки.
          </p>
        </div>
      </section>
    </>
  );
}
