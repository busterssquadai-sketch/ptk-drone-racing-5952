# ПТК 5952 — веб-портал команды гонок дронов ПТК НовГУ

Портал команды FPV-дронов Политехнического колледжа Новгородского государственного
университета (ПТК НовГУ), группа **5952**, специальность **09.02.01 КСИК**
(Компьютерные системы и комплексы).

Светлая «аэрокосмическая лаборатория»: фон `#FAFAFA`, панели `#F4F4F5`, карточки `#FFFFFF`,
тонкие графитовые рамки `border-zinc-200/300`, акценты — Safety Orange `#F97316` и
Electric Cobalt `#2563EB`, моноширинные цифры и телеметрия, OSD-уголки на карточках,
blueprint-сетка на фоне. Тёмных секций нет.

> **Данные демонстрационные.** Участники, борта, результаты и медиа — аккуратные
> иллюстративные заглушки (OSD-плейты вместо фото). Реальных персональных данных,
> фотографий и статистики на сайте нет; всё заменяется через JSON и файлы в `public/`.

## Стек

| Слой | Технология |
| --- | --- |
| Фреймворк | Next.js 16 (App Router, Turbopack, Cache Components) |
| Язык | TypeScript 5 (strict) |
| Стили | Tailwind CSS 4 (CSS-first `@theme`, `@tailwindcss/turbopack`) |
| Анимации | Framer Motion через `LazyMotion` + `m` (лёгкий DOM-набор фич, `domMax`) |
| Иконки | Lucide React |
| Форма | React Hook Form + Zod (`@hookform/resolvers`) |
| Шрифты | локальные woff2 (`src/fonts/`, `next/font/local`) — Unbounded, Manrope, Inter, JetBrains Mono, без внешних CDN |
| OG-картинки | статические PNG 1200×630 в `public/og/`, генерируются кодом (`npm run og`) |

## Страницы

| Маршрут | Что внутри |
| --- | --- |
| `/` | Hero с FPV-«псевдовидео» (OSD-прицел, HUD), счётчиками (налёт часов, борта, победы, лучший круг) и карточкой специальности 5952 КСИК; телеметрия, миссия, превью флота, пилоты, база знаний, медиа, CTA |
| `/team` | Карточки участников: роли, позывные, сетапы и инструменты, фильтр по ролям |
| `/fleet` | Каталог дронов (Whoop, 3.5″, 5″ Race): фильтр, карточки-спецификации, бейджи протоколов, схема эталонной трассы (`TRACK_GATES = 5`) |
| `/wiki` | База знаний: поиск, категории (`?category=`), аккордеон гайдов и сетка карточек, время чтения, дата обновления |
| `/wiki/[slug]` | Статья: блоки `p`/`list`/`checklist`/`steps`/`callout`/`table`/`code`/`formula`, липкое содержание, «Скопировать ссылку» и «Печать / PDF» (print-стили), соседние материалы |
| `/media` | Вкладки «Видео» (адаптивные эмбеды YouTube / VK только по клику) и «Плейты» (WebP-галерея с лайтбоксом: ← →, Esc, Tab внутри окна) |
| `/contact` | Форма заявки, блок «Что будет после отправки», согласие с политикой, экран «Заявка принята» со ссылкой на бота |
| `/privacy` | Политика обработки персональных данных: цель, получатель (Telegram), срок хранения, права |
| `/api/contact` | POST: валидация Zod, honeypot, rate-limit (Upstash/KV или память), Telegram Bot API; GET: диагностика (закрыта в prod) |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/icon.svg` | SEO, PWA, иконки (`public/icons/*`, `apple-touch-icon.png`, `favicon.ico`) |

## Архитектура

```
src/
├── app/                    # маршруты App Router
│   ├── layout.tsx          # шрифты, MotionProvider (LazyMotion), skip-link, JSON-LD сайта
│   ├── globals.css         # дизайн-токены (@theme), утилиты, print-стили, reduced-motion
│   ├── api/contact/route.ts
│   ├── team/ fleet/ wiki/ wiki/[slug]/ media/ contact/ privacy/
│   ├── page.tsx  not-found.tsx  sitemap.ts  robots.ts  manifest.ts  icon.svg
├── components/
│   ├── layout/             # Logo, Navbar (меню с focus-trap), Footer, PageHero, MotionProvider
│   ├── seo/                # JsonLd, SiteJsonLd
│   ├── ui/                 # OsdFrame, Tag, Counter, Reveal, SectionHeading, LapGraph, Button, ProtocolBadges…
│   ├── home/               # секции главной (Hero, TelemetryStrip, FleetPreview, CtaBand…)
│   ├── team/ fleet/ wiki/ media/ contact/
├── data/                   # типизированные локальные JSON: pilots, drones, articles, media
├── fonts/                  # 6 сабсет-woff2 (latin/cyrillic × Inter/Unbounded/Manrope/JetBrains), ~108 КБ
└── lib/                    # types, data (геттеры + updatedAt), labels (подписи без JSON — для клиента),
                            # site (навигация), seo (metadata/JSON-LD), contact-schema,
                            # rate-limit (Upstash/KV + память), motion, motion-features, fonts, utils
scripts/
├── generate-og.mjs         # npm run og      → 25 PNG 1200×630 в public/og/
├── generate-photos.mjs     # npm run photos  → WebP-обложки в public/media/photos/ + hero-track.webp
├── generate-media-plates.mjs # npm run plates → исходные OSD-плейты SVG в public/media/
└── subset-fonts.py         # сабсеты шрифтов: TTF/OTF → woff2 (latin+cyrillic) в src/fonts/
public/
├── og/                     # OG-картинки: site, team, fleet, wiki, media, contact, privacy,
│                           # not-found, article-<slug> (×10), drone-<id> (×7)
├── media/                  # OSD-плейты SVG + photos/*.webp (галерея) + hero-track.webp
└── icons/                  # PWA-иконки (192/512/maskable), apple-touch-icon, favicon.ico
reports/                    # аудит, базовые замеры, Lighthouse, скриншоты (артефакты QA)
```

### Дизайн-токены и доступность

- Токены в `globals.css` (`@theme`): цвета, шрифты, радиусы, тени, длительности/easing анимаций.
- Текстовый оранжевый — `orange-700/800` (`#C2410C`/`#9A3412`) для контраста AA; `orange-500`
  остаётся только для линий и декора. Синий текст — `blue-700`.
- Все интерактивные элементы: видимый `focus-visible`, тач-цели ≥44px на мобильных,
  `aria-current` в навигации, skip-link, `role="dialog"` + focus-trap в мобильном меню и лайтбоксе,
  `prefers-reduced-motion` отключает анимации и счётчики показывают финальные значения.
- Семантика: один `<h1>` на страницу, вкладки `/media` — `role="tablist"` с roving tabindex и
  стрелками ← →, аккордеон `/wiki` — `aria-expanded`/`aria-controls`, чек-листы — `progressbar`.

## Данные

Все данные лежат в `src/data/*.json` и типизированы в `src/lib/types.ts`; доступ — через
геттеры из `src/lib/data.ts` (`getPilots`, `getDrones`, `getArticles`, `getVideos`, `getPhotos`,
`getTeamStats`, `getDataUpdatedAt`, `getWikiUpdatedAt`, `isDemoData`).

Каждый файл обёрнут в объект с `updatedAt` (ISO-дата) и `demo: true` — дата попадает в Footer,
`/media`, JSON-LD и `lastmod` sitemap, а флаг `demo` показывает дисклеймер о демо-данных.

### Как добавить пилота

1. Откройте `src/data/pilots.json` → массив `pilots`, добавьте объект по образцу:
   ```json
   {
     "id": "p-11",
     "callsign": "НОВЫЙ",
     "name": "Имя Фамилия",
     "role": "pilot",
     "roleLabel": "Пилот · 2 курс",
     "course": 2,
     "group": "5952",
     "captain": false,
     "quote": "Короткая цитата о подходе к полётам",
     "focus": ["Симуляторы", "Whoop"],
     "gear": [{ "label": "Очки", "value": "Аналог 5.8 ГГц" }],
     "telemetry": { "hours": 60, "bestLap": "20.10", "races": 1, "wins": 0, "podiums": 0 },
     "accent": "cobalt"
   }
   ```
   `role` — одно из `pilot` / `engineer` / `circuit` / `software` (подписи и порядок фильтров —
   в `ROLE_LABELS` / `ROLE_ORDER`, `src/lib/data.ts`); `accent` — `orange` | `cobalt`.
   Контакт (`contact.telegram`) добавляйте только с согласия человека — лучше не указывать.
2. `telemetry` необязателен; если он есть — `getTeamStats()` сам пересчитает налёт, победы,
   подиумы и лучший круг (минимум по пилотам) в Hero и телеметрии.
3. Обновите `updatedAt` файла. Фильтры и счётчики подхватят запись автоматически.

### Как добавить дрон

1. `src/data/drones.json` → массив `drones`:
   ```json
   {
     "id": "drone-8",
     "board": "БОРТ-08",
     "name": "Название",
     "droneClass": "5",
     "classLabel": "5″ Race",
     "purpose": "Гоночный борт основной категории",
     "status": "active",
     "statusLabel": "В строю",
     "tagline": "1 предложение для карточки",
     "description": "Назначение и особенности борта в 2–3 предложениях",
     "specs": { "wheelbase": "220 мм", "weight": "640 г", "motors": "2207 · 1855 KV" },
     "metrics": { "topSpeed": 150, "thrustToWeight": 8.5, "flightTime": 4.5, "weightGrams": 640 },
     "highlights": ["Короткий факт 1", "Короткий факт 2"],
     "protocols": ["ELRS", "HDZero", "Betaflight"],
     "pilots": ["vektor"],
     "crew": [],
     "accent": "orange"
   }
   ```
   `droneClass` — `whoop` | `35` | `5` (силуэт в `DroneSilhouette`); `status` — `active` | `training` |
   `build`; `pilots`/`crew` — id из `pilots.json` (геттер `resolveCrew` подставит позывные).
2. OG-картинка `public/og/drone-<id>.png` создаётся автоматически из `drones.json`:
   запустите `npm run og`.

### Как добавить статью в базу знаний

1. `src/data/articles.json` → массив `articles`:
   ```json
   {
     "id": "a-11",
     "slug": "moy-novyj-gayd",
     "category": "basics",
     "level": "Новичок",
     "title": "Заголовок",
     "excerpt": "1–2 предложения для карточки и OG",
     "readTime": 6,
     "updatedAt": "2026-12-15",
     "tags": ["fpv", "старт"],
     "blocks": [
       { "type": "p", "text": "Абзац…" },
       { "type": "list", "items": ["Пункт 1", "Пункт 2"] },
       { "type": "checklist", "items": ["Пункт 1", "Пункт 2"] },
       { "type": "steps", "items": [{ "title": "Шаг", "text": "Описание" }] },
       { "type": "callout", "tone": "warning", "title": "Важно", "text": "Текст" },
       { "type": "table", "columns": ["Параметр", "Значение"], "rows": [["KV", "1855"]] }
     ]
   }
   ```
   Категории: `basics` (Основы), `checklists` (Чек-листы), `regulations` (Регламенты),
   `engineering` (Инженерия); `tone` у callout — `info` | `warning` | `danger`. Полный тип —
   `ArticleBlock` в `src/lib/types.ts`. Блок `checklist` сохраняет отметки в браузере под
   версионированным ключом `ptk5952:checklist:v1:<articleId>:<index>` (сменить формат — поднять `v1`).
2. Slug попадает в `/wiki/[slug]`, `sitemap.xml` и JSON-LD автоматически (пререндер через
   `generateStaticParams`). Заголовки шагов и callout-блоков формируют оглавление статьи.
3. OG-картинка: `npm run og` создаст `public/og/article-<slug>.png`; метаданные уже
   подставляют `og: "article-<slug>"` из `generateMetadata`.
4. Необязательное поле `publishedAt` — если его нет, датой публикации в JSON-LD считается
   `updatedAt`. Обновите `updatedAt` файла — дата попадёт в `lastmod` sitemap и `dateModified`.

### Как добавить видео или плейт в медиа

- Видео — `src/data/media.json → videos`: `platform` (`"youtube"` | `"vk"`), `url`, `videoId`,
  `embedUrl`, `thumbnail`, `fallbackThumb: "/media/…svg"`, `title`, `description`, `author`,
  `category`, `date`. Плеер (iframe) подгружается только по клику; до клика — постер.
- Плейты/фото — `photos`: положите файл в `public/media/photos/<name>.webp` (1280×853) и укажите
  `src: "/media/photos/<name>.webp"`, `width: 1280`, `height: 853`, `alt`, `caption`, `location`,
  `date`, `tag`, `credit`. Реальную фотографию можно просто положить под тем же именем (или
  поменять `src`), сохранив пропорции 3:2 — `next/image` отдаст оптимизированный WebP/AVIF.
  Плейты — иллюстративные схемы, а не фото; подпись в `/media` об этом говорит прямо.

### Генерация ассетов

```bash
npm run og       # 25 OG-картинок 1200×630 → public/og/ (требует только next)
npm run photos   # WebP-обложки галереи и hero-track → public/media/ (sharp в devDependencies)
npm run plates   # исходные OSD-плейты SVG → public/media/
python3 scripts/subset-fonts.py  # пересобрать woff2-сабсеты в src/fonts/ (нужен fonttools)
```

Скрипты детерминированные: поменяли данные/шаблон — перезапустили — обновлённые файлы
коммитятся вместе с контентом.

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
  "consent": true,
  "website": "",
  "startedAt": 1765666800000
}
```

Защита от спама и злоупотреблений:

- **honeypot** — скрытое поле `website`: заполнено → тихий `200 OK` без отправки;
- **минимальное время заполнения** — `startedAt` старше 1,5 с;
- **строгий Content-Type** `application/json` и лимит тела 16 КБ;
- **Zod-валидация** + нормализация (удаление control/invisible-символов, схлопывание пробелов),
  лимиты длин полей, обязательное согласие `consent: true` (версия согласия — `CONSENT_VERSION`);
- **rate-limit** — 5 заявок за 10 минут на ключ `sha256(IP + RATE_LIMIT_SALT)`: сырой IP не
  хранится; при заданных Upstash/KV-переменных счётчик общий для всех инстансов, иначе
  in-memory фолбэк на инстанс.

Ответы: `200 {ok:true, delivered:true}` — доставлено (или тихо отброшено как спам с `delivered:false`);
`400`/`413`/`415` — некорректное тело/размер/тип; `422 VALIDATION_ERROR` с `fieldErrors`;
`429 RATE_LIMITED` + `Retry-After`; `503 DELIVERY_NOT_CONFIGURED` — не заданы переменные
окружения; `502 DELIVERY_FAILED` — Telegram вернул ошибку. Ошибки Telegram разбираются отдельно:
401 (неверный токен), 403/бот удалён из чата, 404/chat not found (нужен `/start`),
429 + `retry_after` (пробрасывается в `Retry-After`). Персональные данные и токены в логи
не пишутся — только коды ответа Telegram.

Сообщение уходит в `sendMessage` (HTML-экранирование, время МСК), без лишних персональных
данных сверх заполненных полей.

### Переменные окружения

Скопируйте `.env.example` в `.env.local`. На Vercel — Project Settings → Environment Variables.

| Переменная | Обязательна | Назначение |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | да (для отправки) | токен бота из BotFather |
| `TELEGRAM_CHAT_ID` | да (для отправки) | ID чата/канала получателя (для групп отрицательный) |
| `NEXT_PUBLIC_SITE_URL` | нет | публичный URL для canonical/OG/sitemap/robots/JSON-LD (на Vercel берётся `VERCEL_PROJECT_PRODUCTION_URL`) |
| `RATE_LIMIT_SALT` | рекомендуется | соль для хэша IP в rate-limit (`openssl rand -hex 24`); без неё — хвост токена бота |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | нет | внешний rate-limit store (Upstash Redis REST); альтернативные имена — `KV_REST_API_URL` / `KV_REST_API_TOKEN` |
| `ADMIN_DIAG_TOKEN` | нет | Bearer-токен для `GET /api/contact` в production |
| `ALLOW_DIAGNOSTICS` | нет | `true` — открыть `GET /api/contact` в production без токена (только отладка) |
| `TELEGRAM_API_BASE` | нет | подмена базового URL Bot API (только локальные интеграционные тесты) |

Бот команды — [@ptk5952dronebot](https://t.me/ptk5952dronebot). Бот может писать только в чат,
где он уже состоит: в личном чате сначала `/start`, в группу — добавить, в канал — администратором.
Как узнать `chat_id`: `https://api.telegram.org/bot<TOKEN>/getUpdates` → `chat.id`.

### Диагностика интеграции

`GET /api/contact` — проверка без отправки сообщений.

- В **production** эндпоинт закрыт: без `ADMIN_DIAG_TOKEN`/`ALLOW_DIAGNOSTICS` отвечает `404`.
- С заданным `ADMIN_DIAG_TOKEN`: `curl -H "Authorization: Bearer $ADMIN_DIAG_TOKEN" https://<домен>/api/contact`
  (без заголовка — `404`, с неверным токеном — `401`).
- В **development** доступен без токена.

```json
{
  "ok": true,
  "environment": "production",
  "checks": {
    "botToken": { "state": "ok", "detail": "TELEGRAM_BOT_TOKEN задан" },
    "chatId": { "state": "ok", "detail": "TELEGRAM_CHAT_ID задан (-•••••••••7890)" },
    "bot": { "state": "ok", "detail": "Токен валиден, бот @ptk5952dronebot" },
    "chat": { "state": "ok", "detail": "Бот видит чат (группа: ПТК 5952 · Заявки)" },
    "rateLimitStore": { "state": "ok", "detail": "Внешний store настроен (Upstash/KV REST)" }
  },
  "webhook": { "configured": false, "pendingUpdateCount": 0 }
}
```

Значения токена и `chat_id` в ответ не попадают (только маскированный id). Если `ok: false`,
`detail` подсказывает причину: неверный токен, чат не найден (`/start`), бот удалён и т. п.

### Как протестировать форму локально

```bash
npm run dev
# 1) Откройте http://localhost:3000/contact, заполните форму, отправьте.
# 2) Или из консоли (dev: диагностика открыта):
curl -s http://localhost:3000/api/contact | jq
# 3) Валидная заявка (startedAt в прошлом, consent=true):
curl -s -X POST http://localhost:3000/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"Тест Тестов","group":"5952","experience":"zero","direction":"pilot",
       "contact":"@test_user","message":"Проверка формы","consent":true,"website":"",
       "startedAt":1}' | jq
# 4) Ошибки: без consent → 422, text/plain → 415, >16 КБ → 413, >5 запросов → 429.
# 5) Honeypot: "website":"spam" → 200 с delivered:false, сообщение не уходит.
# 6) Проверка production-режима: npm run build && npm run start, затем
#    curl -i http://localhost:3000/api/contact        → 404
#    curl -i -H "Authorization: Bearer $ADMIN_DIAG_TOKEN" http://localhost:3000/api/contact → 200
```

## Запуск, проверки, CI

```bash
npm install
cp .env.example .env.local       # заполнить TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID
npm run dev                      # http://localhost:3000

npm run lint                     # eslint (0 ошибок, 0 предупреждений)
npm run typecheck                # tsc --noEmit
npm run build                    # next build (production, Cache Components)
npm run check                    # lint + typecheck + build
npm run og                       # 25 OG-картинок → public/og/
npm run photos                   # WebP галереи + hero-track → public/media/
npm run plates                   # исходные OSD-плейты SVG
python3 scripts/subset-fonts.py  # пересобрать сабсеты шрифтов после новых глифов (fonttools)
```

**CI** — `.github/workflows/ci.yml` (GitHub Actions, Node 22): lint → typecheck → `next build` →
smoke-проверка пререндера (canonical в готовых HTML, noindex у 404, 10 статей, 25 OG) →
smoke-проверка `next start` (200 на всех страницах, 404 и noindex, GET `/api/contact` = 404,
POST с мусором не 500, DELETE = 405). Workflow не требует секретов.

**Vercel** — подключён Git-репозиторий: каждый push в PR-ветку получает Preview Deployment,
`main` — Production. Переменные из таблицы выше задаются в Project Settings.

## Деплой на Vercel

1. Импортировать репозиторий (framework — Next.js, настройки по умолчанию).
2. Environment Variables: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (обязательны для формы),
   `RATE_LIMIT_SALT`, `ADMIN_DIAG_TOKEN` (рекомендуются), при желании `UPSTASH_REDIS_REST_*`
   и `NEXT_PUBLIC_SITE_URL`.
3. Deploy. `/api/contact` работает как serverless-функция без доп. настроек.
4. После деплоя: `GET /api/contact` с Bearer-токеном → `ok: true`; проверить `/sitemap.xml`,
   `/robots.txt`, `/privacy`.

## Отчёты QA

Аудит, базовые замеры, Lighthouse-отчёты и скриншоты лежат в `reports/` (`audit.md`,
`baseline/`, `lighthouse/`, `screenshots/`). Финальный отчёт по проходу качества —
`reports/final-report.md`.
