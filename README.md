# ПТК 5952 — веб-портал команды гонок дронов ПТК НовГУ

Портал команды FPV-дронов Политехнического колледжа Новгородского государственного
университета (ПТК НовГУ), группа **5952**, специальность **09.02.01 КСИК**
(Компьютерные системы и комплексы).

Светлая «аэрокосмическая лаборатория»: фон `#FAFAFA`, панели `#F4F4F5`, карточки `#FFFFFF`,
тонкие графитовые рамки `border-zinc-200/300`, акценты — Safety Orange `#F97316` и
Electric Cobalt `#2563EB`, моноширинные цифры и телеметрия, OSD-уголки на карточках,
blueprint-сетка на фоне. Тёмных секций нет.

## Стек

| Слой | Технология |
| --- | --- |
| Фреймворк | Next.js 16 (App Router, Turbopack, Cache Components) |
| Язык | TypeScript 5 (strict) |
| Стили | Tailwind CSS 4 (CSS-first `@theme`, `@tailwindcss/turbopack`) |
| Анимации | Framer Motion |
| Иконки | Lucide React |
| Форма | React Hook Form + Zod (`@hookform/resolvers`) |
| Шрифты | `@fontsource-variable` (Unbounded, Manrope, Inter, JetBrains Mono) — локально, без внешних CDN |

## Страницы

| Маршрут | Что внутри |
| --- | --- |
| `/` | Hero с FPV-«псевдовидео» (OSD-прицел), счётчиками на Framer Motion (налёт часов, борта, победы) и карточкой специальности 5952 КСИК; телеметрия, миссия, интерактивное превью флота (класс → борт), пилоты, база знаний, медиа, CTA-блок |
| `/team` | Карточки участников: роли (пилот / инженер / схемотехник / программист), позывные, сетапы и инструменты, фильтр по ролям |
| `/fleet` | Каталог дронов: классы Whoop, 3.5", 5" Race, фильтр по классам, карточки-спецификации с OSD-уголками и бейджами протоколов (ELRS / Crossfire, HDZero / Analog, Betaflight) |
| `/wiki` | База знаний: поиск, категории (основы / чек-листы / регламенты / инженерия), аккордеон гайдов с выжимками (и переключатель на сетку карточек) |
| `/wiki/[slug]` | Статья: блоки `p`, `list`, `checklist` (с сохранением отметок в браузере), `steps`, `callout`, `table`, содержание, соседние материалы |
| `/media` | Вкладки «Видео» (адаптивные эмбеды YouTube и VK Видео по клику) и «Фото» (сетка с фильтром по тегам и лайтбоксом: стрелки ← → и Esc); deep-link `/media#photos` |
| `/contact` | Форма заявки в команду + блок ссылок и площадок |
| `/api/contact` | POST: валидация Zod, honeypot, rate-limit, отправка в Telegram Bot API |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/icon.svg` | SEO и PWA-мелочи |

## Структура проекта

```
src/
├── app/                    # маршруты App Router
│   ├── api/contact/route.ts
│   ├── team/ fleet/ wiki/ wiki/[slug]/ media/ contact/
│   ├── layout.tsx  page.tsx  not-found.tsx  globals.css
│   └── sitemap.ts  robots.ts  manifest.ts  icon.svg
├── components/
│   ├── layout/             # Logo, Navbar (+ мобильное меню), Footer, PageHero
│   ├── ui/                 # OsdFrame, Tag, Counter (Framer Motion), ProtocolBadges, Reveal, SectionHeading, LapGraph, DroneSilhouette, Button
│   ├── home/               # секции главной страницы
│   ├── team/ fleet/ wiki/ media/ contact/
├── data/                   # типизированные локальные JSON
│   ├── pilots.json         # 10 участников
│   ├── drones.json         # 7 бортов: whoop / 35 / 5
│   ├── articles.json       # 10 материалов базы знаний
│   └── media.json          # 7 видео + 13 фото
└── lib/                    # types, data (геттеры), site (навигация/ссылки), contact-schema, motion, utils
public/media/               # OSD-плейты (SVG), генератор — scripts/generate-media-plates.mjs
```

### Данные

Все данные лежат в `src/data/*.json` и типизированы в `src/lib/types.ts`; доступ — через
геттеры из `src/lib/data.ts` (`getPilots`, `getDrones`, `getArticles`, `getMedia`, …).
Чтобы добавить участника, борт или материал, достаточно дописать объект в JSON — страницы,
счётчики и фильтры подхватят его автоматически.

- `pilots.json → telemetry` содержит `hours`, `bestLap`, `races`, `wins` (1-е места) и
  `podiums`; `getTeamStats()` суммирует их в счётчики команды (налёт, победы, подиумы),
  которые видны в Hero и полосе телеметрии на главной.
- `drones.json → protocols` — массив строк-протоколов (`ELRS`, `Crossfire`, `HDZero`,
  `Analog`, `Betaflight`, `BLHeli_32`); из него рендерятся бейджи в карточках флота.
  Цифровой тракт — у борта «Квант-5» (HDZero).

### Медиа-заглушки

Фото и обложки-фолбэки видео — это локальные SVG-плейты в `public/media/` (стиль OSD:
сетка, рамки, телеметрия). Их можно заменить настоящими кадрами с теми же именами файлов
(`.jpg`/`.webp` — не забудьте обновить пути в `media.json`). Пересобрать плейты:
`node scripts/generate-media-plates.mjs`.

Внешние видео (YouTube / VK Видео) подключаются только по клику на превью: до этого
страница не тянет сторонние скрипты. Если обложка с `i.ytimg.com` недоступна (офлайн,
блокировка), `VideoPoster` автоматически переключается на локальный `fallbackThumb`
из `media.json`, затем на схематичную заглушку.

## Форма заявки и Telegram

`POST /api/contact` принимает JSON:

```json
{
  "name": "Иван Петров",
  "group": "5952",
  "experience": "zero | sim | amateur | racer",
  "direction": "pilot | engineer | electronics | software | media | undecided",
  "contact": "@telegram",
  "message": "необязательно, до 600 символов",
  "website": "",
  "startedAt": 1765666800000
}
```

Защита от спама:

- **honeypot** — скрытое поле `website`: если оно заполнено, запрос тихо отклоняется с `200 OK` без отправки;
- **минимальное время заполнения** — `startedAt` (момент открытия формы) должен быть старше 1,5 с;
- **rate-limit** — не более 5 заявок за 10 минут с одного IP (in-memory).

Ответы: `200 {ok:true, delivered}` — доставлено (или тихо отброшено как спам);
`422 VALIDATION_ERROR` с `fieldErrors`; `429 RATE_LIMITED`; `503 DELIVERY_NOT_CONFIGURED`
— не заданы переменные окружения; `502 DELIVERY_FAILED` — Telegram вернул ошибку.

Сообщение уходит в Telegram Bot API через `sendMessage` (HTML-экранирование, время МСК).

### Переменные окружения

Скопируйте `.env.example` в `.env.local` и заполните:

| Переменная | Обязательна | Назначение |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | да (для отправки) | токен бота из BotFather |
| `TELEGRAM_CHAT_ID` | да (для отправки) | ID чата/канала получателя (для групп отрицательный) |
| `NEXT_PUBLIC_SITE_URL` | нет | публичный URL для metadata / sitemap / robots |
| `TELEGRAM_API_BASE` | нет | подмена базового URL Bot API (только для локальных интеграционных тестов) |

Как узнать `chat_id`: написать боту, затем открыть
`https://api.telegram.org/bot<TOKEN>/getUpdates` и взять `chat.id`.

Бот команды — [@ptk5952dronebot](https://t.me/ptk5952dronebot). Важно: бот может писать
только в тот чат, где он уже состоит, — в личном чате сначала отправьте ему `/start`,
а в группу/канал добавьте его (для канала — администратором).

### Диагностика интеграции

`GET /api/contact` — безопасная проверка без отправки сообщений. Возвращает `200` и JSON:

```json
{
  "ok": true,
  "checks": {
    "botToken": { "state": "ok", "detail": "TELEGRAM_BOT_TOKEN задан" },
    "chatId": { "state": "ok", "detail": "TELEGRAM_CHAT_ID задан (-•••••••••7890)" },
    "bot": { "state": "ok", "detail": "Токен валиден, бот @ptk5952dronebot" },
    "chat": { "state": "ok", "detail": "Бот видит чат (группа: ПТК 5952 · Заявки)" }
  },
  "webhook": { "configured": false, "pendingUpdateCount": 0 }
}
```

Проверки: заданы ли переменные → `getMe` (валиден ли токен) → `getChat` (видит ли бот
указанный чат). Значения токена и `chat_id` в ответ не попадают — только маскированный id.
Если `ok: false`, поле `detail` подскажет причину: «Telegram отклонил токен»,
«Чат не найден — напишите боту /start» и т. п.

## Запуск

```bash
npm install
cp .env.example .env.local   # заполнить TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID
npm run dev                  # http://localhost:3000
```

Проверки и продакшен-сборка:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run build       # next build
npm run start       # next start (после build)
```

## Деплой на Vercel

1. Импортировать репозиторий в Vercel (framework — Next.js, настройки по умолчанию).
2. В Project Settings → Environment Variables добавить `TELEGRAM_BOT_TOKEN` и
   `TELEGRAM_CHAT_ID` (и, при желании, `NEXT_PUBLIC_SITE_URL`).
3. Deploy. Маршрут `/api/contact` работает как serverless-функция без доп. настроек.

Rate-limit в памяти процесса на serverless работает «на инстанс» — для полноценного
ограничения на масштабе стоит вынести счётчик в внешнее хранилище (Upstash Redis и т. п.).
