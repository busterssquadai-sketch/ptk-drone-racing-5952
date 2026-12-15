# Аудит портала ПТК 5952 — 2026-12-15 (baseline)

Ветка: `arena/dbec6191-ptk-drone-racing-5952` (вместо запрошенной `quality-hardening/2026-01`:
сессия привязана к этой ветке, переключаться на другие ветки запрещено правилами окружения).
Базовая точка: `86489ae`. Прод: https://ptk-drone-racing-5952.vercel.app

Инструменты: Lighthouse 12.8.2 (headless Chromium `/tmp/chromium`, mobile preset + desktop
`--preset=desktop`), axe-core 4.x, `next build --analyze` (Next 16.5.1 Turbopack), puppeteer-core
для overflow/клавиатурных проверок. Сырые результаты: `reports/baseline/*`,
`reports/lighthouse/baseline-summary.json`, `reports/screenshots/baseline-*.png`.

---

## 1. Lighthouse baseline (локальная прод-сборка, `next start`)

| Страница | Mobile Perf | Mobile A11y | Mobile BP | Mobile SEO | LCP m | CLS m | Desktop Perf | Desktop A11y | Desktop CLS |
|---|---|---|---|---|---|---|---|---|---|
| `/` | 87 | 90 | 100 | 100 | 3.6 s | 0.004 | 99 | 90 | 0.007 |
| `/team` | 87 | 92 | 100 | 100 | 3.5 s | 0.02 | 99 | 92 | 0.007 |
| `/fleet` | 87 | 92 | 100 | 100 | 3.5 s | 0.002 | 100 | 92 | 0.001 |
| `/wiki` | 84 | 91 | 100 | 100 | 3.9 s | 0.016 | 82 | 91 | **0.357** |
| `/media` | 89 | 85 | 96 | 100 | 3.3 s | 0.02 | 100 | 85 | 0.005 |
| `/contact` | 83 | 93 | 100 | 100 | 4.1 s | 0 | 90 | 93 | **0.195** |

Наблюдения:
- Mobile LCP 3.3–4.1 s (цель < 2.5 s): LCP-элемент — текстовый блок в `PageHero`/Hero,
  `elementRenderDelay` ~0.22 s, остальное — шрифты и сеть. На мобильном симуляторе Lighthouse
  (Slow 4G) заметен вклад шрифтов: 4 семейства × кириллица+латиница ≈ 200 КБ woff2.
- Desktop CLS 0.357 на `/wiki` и 0.195 на `/contact` — сдвиг при замене Suspense-fallback
  (`WikiFallback` / форма после гидрации). **P0 (CLS).**
- Mobile CLS 0.016–0.02 — в норме, но `Counter` в Hero при попадании во вьюпорт выставляет `raw.set(0)`
  после гидрации — потенциальный «прыжок» цифры; при reduced-motion остаётся финальное значение.
- Best Practices 96 на `/media`: `errors-in-console` — `ERR_CONNECTION_CLOSED` на внешних обложках
  `i.ytimg.com` (в песочнице внешняя сеть закрыта; в проде должно быть ок, но graceful fallback есть).
- JS на первую загрузку: ~310 КБ transfer (React 19 + Next runtime ~130 КБ gzip, framer-motion
  полный ~63 КБ gzip, lucide ~26 КБ, zod+RHf — только на `/contact`). Полный `framer-motion`
  (~186 КБ raw в одном чанке) грузится на всех страницах — **P1: LazyMotion/m**.

## 2. axe-core (все страницы × mobile/desktop)

Итого нарушений по уровням: **critical 2, serious 415, moderate 2**.

| Правило | Уровень | Кол-во узлов | Где |
|---|---|---|---|
| `color-contrast` | serious | 345 | все страницы |
| `label-content-name-mismatch` | serious | 38 | логотип (aria-label «ПТК 5952 — на главную» ≠ видимому тексту), футер, кнопки-постеры видео |
| `aria-prohibited-attr` | serious | 20 | `Counter`: `aria-label` на `<span>` без роли |
| `definition-list` | serious | 12 | футер: `<dl>` с `<div>`-обёрткой внутри → `div > span` |
| `aria-valid-attr-value` | critical | 2 | `/media`: `aria-controls="media-panel-videos"` — id не существует |
| `list` | serious | 2 | `/media`: `<ul>` c `<div>` внутри |
| `heading-order` | moderate | 2 | `/wiki`: `h3` после `h1` без `h2` (карточки/аккордеон) |

Контраст (расчётные пары Tailwind v4):
- `text-zinc-400 #9f9fa9` на белом/фане: **2.6:1** (нужно ≥ 4.5) — 345 нарушений в основном здесь;
- `text-orange-600 #f54900` (мелкий моно-текст на белом/фане): **3.45–3.6:1**;
- `text-orange-400` на тёмной плашке `zinc-900`: 7.4:1 (ок);
- белый текст на `bg-orange-500 #ff6900`: **2.89:1** — кнопки `primary` не проходят AA для текста
  (нужен `#c2410c`/`orange-700`, 5.2:1; либо текст `zinc-900` на orange-500 — 6.1:1).

## 3. Bundle

- `next build --analyze`: клиентский бандл на маршрут ~1.5 МБ raw / ~0.9 МБ gzip (с React/Next runtime).
- Крупные чанки: `2xtrnnu4fe7ud` 230 КБ (Next runtime), `0r41ylu_ps6-d` 186 КБ (framer-motion +
  lucide), `29im9a_q_u_l3` 172 КБ (React DOM), `2i_vrrtlqxs4g` 163 КБ (zod — только `/contact`),
  `0cz1d0mv5g_q7` 113 КБ (полифилы legacy).
- Неиспользуемый JS на главной: ~50 КБ (zod не грузится на `/`, но framer-motion грузится целиком).
- `lucide-react` 1.91 — tree-shaking работает (в чанк попадают только используемые иконки).
- Шрифты: 6–8 файлов woff2 (Inter, Unbounded, JetBrains Mono; cyrillic+latin) — можно оставить
  cyrillic+latin через `@font-face` с `unicode-range` (уже так) и `preload` только для Inter.

## 4. SEO

| Пункт | Состояние |
|---|---|
| `<title>` / `description` | уникальные на всех страницах — ок |
| `canonical` | **отсутствует** везде — P0 |
| OG/Twitter | теги есть, но одинаковые для всех страниц (`og:title` из layout) и **без `og:image`** — P0 |
| JSON-LD | **отсутствует** — P0 |
| `sitemap.xml` | валиден, 16 URL, но `lastmod` захардкожен `2026-12-14` для всех статических; нет `/privacy`; нет `updatedAt` данных — P0 |
| `robots.txt` | ок (`Disallow: /api/`, sitemap) |
| 404 | отдаёт 404 и `noindex` (Next default) — ок, но нужно подтвердить для служебных |
| `/wiki/[slug]` | `generateMetadata` есть, без `openGraph.images` и canonical |
| `/api/contact` | в `robots.txt` закрыт |

## 5. API `/api/contact`

- Контракт (415/413/400/422/429/503/502, honeypot, `startedAt`, 16 КБ) — см.
  `reports/baseline/api-and-content-checks.md`; работает, покрыт локальными мок-тестами.
- **P0**: `GET /api/contact` публично раскрывает конфигурацию и маскированный `chat_id`, дёргает
  `getMe`/`getChat` без авторизации.
- **P0**: rate-limit in-memory (per-instance) — на Vercel обходится; нужен внешний store
  (Upstash REST / Vercel KV) с фолбэком, ключ = sha256(IP+salt).
- **P0**: нет согласия на обработку ПДн (чекбокс + `/privacy`).
- Валидация: длины полей в Zod есть (name ≤ 60, group ≤ 20, contact ≤ 120, message ≤ 600) —
  ок; добавить нормализацию пробелов/управляющих символов, единый `sanitize`.
- Ошибки Telegram: все не-2xx сводятся к `502 DELIVERY_FAILED` — нужно разделить 403 (бот
  заблокирован), 404 (чат не найден), 429 (retry_after) с вежливыми сообщениями.
- Логи: PII не пишутся (только статус/описание Telegram) — ок, сохранить.

## 6. Контент

- Дубли id/slug: нет (pilots 10, drones 7, articles 10, videos 7, photos 13).
- Битые внутренние ссылки: нет. Якоря `#<pilot.id>` валидны.
- Изображения: все `src`/`fallbackThumb` существуют в `public/media`.
- **Хардкод чисел**, расходящийся с данными: «Десять человек», «Семь бортов», «Площадки 2»,
  `v. 2026.12`, «Декабрь 2026», `BUILD 26.12` — заменить на вычисляемые значения / `updatedAt`.
- **Демо-данные**: данные команды (состав, телеметрия, медиа) — концепт. Пометки в UI нет.
  Добавить аккуратный дисклеймер в футере и в `src/data/*.json` поле `updatedAt` (+ `demo: true`).
- Фото в галерее — иллюстративные OSD-плейты (`credit: «Плейт 5952»`), не фото; это указано,
  но CTA/подписи «фото с трассы» стоит смягчить пометкой «иллюстрация».

## 7. Адаптивность

360 / 390 / 768 / 1280 / 1920 px, 8 страниц — горизонтального переполнения нет. Мелкие
`text-[9px]`/`text-[8.5px]` метки — декоративные, но в OSD-пилюлях встречаются читаемые
подписи < 12 px (П2: поднять до 10.5–11 px там, где это контент).

## 8. Клавиатура

- Меню: кнопка с `aria-expanded`, Esc закрывает, фон блокируется — ок; focus не переводится
  в меню при открытии (П1).
- Фильтры `/team`, `/fleet`, `/wiki`: кнопки с `aria-pressed` — ок.
- Табы `/media`: `role="tablist"` без Arrow-навигации, `aria-controls` битый, `tabIndex` не
  управляется — **P0**.
- Аккордеоны `/wiki`: `aria-expanded`/`aria-controls` на кнопке, `role="region"` на панели — ок.
- Lightbox: Esc/←/→ и возврат фокуса — ок; нет focus-trap — **P0**.
- Форма: ошибки `role="alert"`, фокус на заголовок успеха — ок; нет чекбокса согласия — **P0**.

## 9. Приоритезация

P0: закрыть диагностику; rate-limit во внешнем store; согласие + `/privacy`; source-of-truth
статистика + `updatedAt` + демо-пометка; контраст (`orange-700` для текста, `zinc-500` вместо
`zinc-400`, кнопки `primary` — `bg-orange-600`+текст white или затемнённый оттенок); axe
critical/serious=0; focus-visible везде; ARIA для табов; focus-trap; skip-link (есть);
`aria-hidden` на декор; reduced-motion; stable SSR/CSR для счётчиков.

P1: LazyMotion/m; `next/image` + AVIF/WebP; `priority` только для LCP; lazy embeds по клику
(уже есть); `next/font`-подобная оптимизация шрифтов (preload Inter); content-visibility для
длинных секций; OG-изображения 1200×630 (общее + страницы + статьи); JSON-LD; canonical;
sitemap с корректным `lastmod`; noindex для 404; брендовый знак/фавикон-сет; токены;
hero CTA; карточки; `/wiki` sticky TOC, reading time, updated, print CSS, copy link,
версионированные ключи localStorage; `/media` клавиатура табов, focus restore, подсказки
клавиш; `/contact` блок «что будет после отправки», error states, success с ботом.

P2: GitHub Actions CI; preview deployments; README; `.env.example`; Vercel Analytics/Speed
Insights (код-хуки); RSS Wiki (опционально); Sentry — вне скоупа.

## 10. Ограничения окружения

- Прод-URL `*.vercel.app` недоступен из bash песочницы (только `fetch_page`), поэтому Lighthouse
  снят на локальной прод-сборке (`next start` в том же окружении, что и Vercel-сборка).
  Внешние обложки YouTube (`i.ytimg.com`) в песочнице не загружаются — фолбэки проверены.
- Vercel KV/Upstash не подключены к проекту; интеграция rate-limit реализована через REST
  Upstash (env `UPSTASH_REDIS_REST_URL/TOKEN` или `KV_REST_API_URL/TOKEN`) с безопасным
  in-memory фолбэком — при отсутствии переменных поведение остаётся прежним, при наличии —
  общий счётчик между инстансами.
