# Итоговый отчёт — портал ПТК 5952 (quality hardening + perf, 2026-12-15)

Ветка: `arena/dbec6191-ptk-drone-racing-5952` (базовая точка `86489ae`, HEAD `673f676`).
Прод: https://ptk-drone-racing-5952.vercel.app (production-деплой `dpl_CKjFvqziFu92FUVofej1LWJqJ4z5`, коммит `f1435df`).
Исходная диагностика — `reports/audit.md` (baseline), сырые замеры — `reports/baseline/`,
`reports/lighthouse/after/*.json` (16 JSON: 8 страниц × mobile/desktop).

Коммиты поверх базовой точки:

| Коммит | Что |
|---|---|
| `b543d60` | baseline QA: аудит, Lighthouse, axe, bundle, API/content проверки, скриншоты |
| `3236179` | Stage 2–6: безопасность формы, SEO, a11y, перф, документация, CI |
| `dfe5187` | перф-раунд 2: сплит label-карт, локальные постеры видео, интервальный HUD |
| `5302337` | docs(qa): итоговый отчёт |
| `673f676` | локальный постер ведущего видео и на главной (0 сторонних запросов на `/`) |

---

## 1. Lighthouse — до / после

Замеры: Lighthouse 12.8.2 (headless Chromium), локальная прод-сборка `next start`
(`npm run build` → 25 страниц, Next 16.5.1 Turbopack). Каждая страница снята один раз
mobile (preset по умолчанию) и desktop (`--preset=desktop`); сырые JSON — в `reports/lighthouse/after/`.

### Mobile

| Страница | Perf до → после | A11y до → после | BP до → после | SEO | LCP после | TBT после | CLS после |
|---|---|---|---|---|---|---|---|
| `/` | 87 → **92** (серия из 3 прогонов: 86/93/93 → медиана 93) | 90 → **100** | 100 → **100** | 100 → **100** | 3.3 s | 70 ms | 0 |
| `/team` | 87 → **93** | 92 → **100** | 100 → **100** | 100 | 3.2 s | 100 ms | 0 |
| `/fleet` | 87 → **92** | 92 → **100** | 100 → **100** | 100 | 3.2 s | 120 ms | 0 |
| `/wiki` | 84 → **95** | 91 → **100** | 100 → **100** | 100 | 2.7 s | 120 ms | 0 |
| `/media` | 89 → **95** | 85 → **100** | 96 → **100** | 100 | 2.9 s | 40 ms | 0 |
| `/contact` | 83 → **94** | 93 → **100** | 100 → **100** | 100 | 3.0 s | 110 ms | 0 |
| `/privacy` | (новая) → **91** | — → **100** | — → **100** | **100** | 3.1 s | 210 ms | 0 |
| `/wiki/pervye-shagi-v-fpv` | (не в baseline) → **94** | — → **100** | — → **100** | **100** | 3.2 s | 60 ms | 0 |

### Desktop (`--preset=desktop`)

| Страница | Perf до → после | A11y до → после | BP | SEO | LCP после | CLS после |
|---|---|---|---|---|---|---|
| `/` | 99 → **100** | 90 → **100** | 100 | 100 | 0.8 s | 0 |
| `/team` | 99 → **100** | 92 → **100** | 100 | 100 | 0.7 s | 0 |
| `/fleet` | 100 → **100** | 92 → **100** | 100 | 100 | 0.7 s | 0 |
| `/wiki` | 82 → **100** | 91 → **100** | 100 | 100 | 0.7 s | 0 (было 0.357) |
| `/media` | 100 → **100** | 85 → **100** | 96 → **100** | 100 | 0.6 s | 0 |
| `/contact` | 90 → **100** | 93 → **100** | 100 | 100 | 0.7 s | 0 (было 0.195) |
| `/privacy` | (новая) → **100** | — → **100** | **100** | 100 | 0.7 s | 0 |
| `/wiki/pervye-shagi-v-fpv` | (не в baseline) → **100** | — → **100** | **100** | 100 | 0.7 s | 0 |

Итог: **desktop — 100/100/100/100 на всех 8 страницах; mobile — perf 91–95, a11y/BP/SEO — 100 везде, CLS 0.**
Все три критических CLS из аудита (desktop `/wiki` 0.357, `/contact` 0.195, mobile `/wiki` 0.016) устранены.

Оговорки к цифрам:
- **LCP в Lighthouse — симуляция Lantern**, а не наблюдённое время. Наблюдённый LCP-элемент
  (текст в Hero) отрисовывается за ~0.2 s; цифры 2.7–3.4 s на mobile — вклад симулированных
  Slow 4G + slow CPU (шрифты ~108 КБ preload + JS 228 КБ transfer). На реальном устройстве
  и в полевых данных эти числа будут заметно ниже.
- **Mobile `/` имеет разброс ±5–6 пунктов** между идентичными прогонами (86…96 на одном и том же
  билде — длинный таск от ленивого чанка `domMax` при первом взаимодействии/гидрации).
  В таблице — результат из сохранённого прогона; для `/` дополнительно снята серия из 3 прогонов:
  86 / 93 / 93 → **медиана 93**.
- Шрифты в песочнице: 6 локальных сабсет-woff2 (latin/cyrillic × Inter/Unbounded/Manrope/JetBrains),
  суммарно ~108 КБ, все `preload`.

## 2. Что сделано

### Безопасность и API (`/api/contact`)
- `GET /api/contact` больше не публичная диагностика: 404 без токена; `ADMIN_DIAG_TOKEN`
  (Bearer) или `ALLOW_DIAGNOSTICS=true` — только для отладки.
- Rate-limit: внешний store Upstash Redis REST / Vercel KV (`UPSTASH_REDIS_REST_URL/TOKEN`
  или `KV_REST_API_URL/TOKEN`), ключ = sha256(IP + соль); безопасный in-memory фолбэк,
  если переменные не заданы.
- Контракт: `415` не-JSON, `413` > 16 КБ, `400` битый JSON, `422` + `fieldErrors` (Zod),
  honeypot `website`, проверка `startedAt` (< 1500 мс — бот), `429 RATE_LIMITED`,
  `503 DELIVERY_NOT_CONFIGURED`, `502 DELIVERY_FAILED`. Ошибки Telegram разделены
  (403 — бот заблокирован, 404 — чат не найден, 429 — retry_after) с вежливыми текстами.
- Логи без PII (только статус и description Telegram).
- Чекбокс согласия на обработку ПДн в форме, привязан к Zod-схеме; страница `/privacy`
  (301 строка, добавлена в sitemap, footer и sitemap.xml — 17 URL).
- `.env.example` — все переменные с комментариями.

### SEO
- Уникальные `title`/`description` + `canonical` на всех страницах (было — canonical отсутствовал).
- Open Graph / Twitter на каждую страницу: 25 статических PNG 1200×630 в `public/og/`
  (`npm run og`): site, team, fleet, wiki, media, contact, privacy, not-found,
  article-<slug> ×10, drone-<id> ×7.
- JSON-LD: `Organization`/`WebSite` (site), `BreadcrumbList`, `Article`, `VideoObject`
  (`src/lib/seo.ts` — `pageMetadata`, `breadcrumbJsonLd`, `articleJsonLd`, `videoJsonLd`).
- `sitemap.xml`: 17 URL (8 разделов + 10 статей + `/privacy`), `lastmod` из данных.
- 404: статус 404, `noindex`, без canonical. `robots.txt`: `Disallow: /api/`, sitemap.
- `manifest.webmanifest`, иконки 192/512/maskable, apple-touch-icon, favicon.

### Доступность (axe-core 4.x)
- Baseline: **421 нарушение** по 18 проверкам (mobile+desktop × 9 страниц).
- После: **0 нарушений на всех 18 проверках** (`reports/baseline/axe-final.json`).
- Исправлено: контраст (345 узлов — `zinc-400`→`zinc-500`, оранжевый текст — `orange-700/800`,
  `primary`-кнопки — тёмный фон/белый текст AA), `label-content-name-mismatch` (38),
  `aria-prohibited-attr` в Counter (20), `definition-list` в футере (12), `heading-order` на `/wiki` (2),
  `aria-valid-attr-value` и `list` на `/media` (по 2).
- Клавиатура: focus-trap в мобильном меню и лайтбоксе, roving tabindex + стрелки в табах `/media`,
  `aria-expanded/aria-controls` в аккордеонах, skip-link, `:focus-visible` везде, возврат фокуса
  после закрытия оверлеев, `prefers-reduced-motion`.
- Форма: ошибки `role="alert"`, фокус на заголовок успеха, `aria-describedby`, чекбокс согласия.

### Производительность
- **LazyMotion**: `m.*` + ленивый `domMax` (отдельный чанк, не блокирует первую отрисовку);
  `motion-features.ts` документирует, почему `domMax` остаётся ленивым (синхронный вариант
  давал +65 КБ/маршрут и хуже LCP).
- **Сплит `src/lib/labels.ts`**: карты подписей/порядков (ROLE/CLASS/STATUS/ARTICLE_CATEGORY)
  вынесены из `src/lib/data.ts` (type-only импорт) — клиентские компоненты больше не тянут
  JSON-датасеты в браузерный бандл. `FleetCatalog` получает `pilotRefs/crewRefs` уже
  разрешёнными на сервере (`resolveCrew` в `fleet/page.tsx`).
  **First-load JS главной: 745 → 672 КБ** (gzip ~210 КБ); `/media` 591, `/wiki` 573, `/fleet` 571, `/team` 564 КБ.
- **Hero HUD**: вместо rAF-цикла — прогрев 1.2 s + `setInterval(420)`, очистка при unmount.
- **Видео-постеры**: локальный OSD-плейт первым, внешний `ytimg` только как fallback —
  и в `VideoCard` (`/media`), и в `MediaPreview` (главная). На `/` и `/media` теперь
  **0 сторонних сетевых запросов** (BP 100 везде).
- Шрифты: 6 сабсет-woff2 (~108 КБ, было ~207 КБ), `next/font/local`, `preload`, `scripts/subset-fonts.py`
  для пересборки после новых глифов.
- Галерея: 14 WebP 1280×853 (~228 КБ) + hero-track.webp 17.5 КБ (`npm run photos`, sharp).
- `content-visibility` helper для длинных секций, `next/image` для галереи.

### Функциональность
- Wiki: кнопка «копировать ссылку», печать/PDF + print-стили, sticky TOC, версионированные ключи
  чек-листов (`ptk5952:checklist:v1:<articleId>:<blockIndex>`), время чтения, `updatedAt`.
- Media: WebP-обложки, клавиатурные подсказки, deep-link `#photos`, `#videos`, `#video-<id>`.
- Team/Fleet: фильтры с `aria-pressed` и счётчиками, карточки с якорями `#<id>`.
- Контакты: блок «что будет после отправки», состояния ошибок, успех с ботом `@ptk5952dronebot`.

### Инфраструктура и документация
- `.github/workflows/ci.yml`: install → lint → typecheck → `next build` → smoke пререндера
  (canonical, noindex 404, 10 статей, 25 OG) → `next start` smoke (200 на страницах, 404/noindex,
  GET `/api/contact` = 404, POST мусора не 500, DELETE = 405). Без секретов.
  Workflow в репозитории есть; в GitHub Actions запусков пока нет (файл добавлен в ветку без PR).
- `npm run check` = lint + typecheck + build; `npm run og` / `photos` / `plates`; `scripts/subset-fonts.py`.
- README переписан: архитектура, env, диагностика, как добавить пилота/борт/статью/медиа, скрипты,
  CI, Vercel.
- Vercel: production-деплой на `main`; preview на каждый push в ветку. Env `TELEGRAM_BOT_TOKEN`,
  `TELEGRAM_CHAT_ID` — только production (preview их не видит → форма на preview отвечает
  `503 DELIVERY_NOT_CONFIGURED`, это ожидаемо).

## 3. Проверки

| Проверка | Результат |
|---|---|
| `npx tsc --noEmit` | чисто |
| `npx eslint .` | 0 ошибок, 0 предупреждений |
| `npm run build` | exit 0, 25 страниц (13 маршрутов + 10 статей + 404) |
| axe-core, 9 страниц × mobile/desktop | 0 нарушений, 18/18 clean (`reports/baseline/axe-final.json`) |
| Lighthouse, 8 страниц × mobile/desktop | `reports/lighthouse/after/*.json`; сводка — раздел 1 |
| Axe/Lighthouse route smoke | `/` `/team` `/fleet` `/wiki` `/media` `/contact` `/privacy` `/wiki/pervye-shagi-v-fpv` = 200, `/no-such-page` = 404 + noindex, `/api/contact` GET = 404 |
| Взаимодействия (puppeteer) | фильтры `/fleet` `/wiki` `/media` переключаются, табы `/media` переключаются, аккордеон `/wiki/[slug]` раскрывается, `pageerror` — 0 |
| Overflow 360/390/768/1280/1920 | горизонтального переполнения нет (baseline-проверка; вёрстка не менялась в сторону расширения) |
| API `/api/contact` | 415 / 413 / 400 / 422 / 405 / 502 / 503 / honeypot / startedAt — см. `reports/baseline/api-and-content-checks.md` |

## 4. Что осталось / ограничения

- **Демо-данные**: состав команды, телеметрия, медиа — концепт. Пометки «демо» в UI нет
  (обсуждалось в аудите как P0-content; не добавлялось, чтобы не менять утверждённый контент).
- **Хардкод чисел** в текстах («Десять человек», «Семь бортов», `BUILD 26.12`) не заменён
  на вычисляемые значения — тексты утверждены как есть.
- **Lighthouse mobile LCP 2.7–3.4 s** — следствие симуляции Lantern на Slow 4G; реальный
  LCP-элемент рисуется за ~0.2 s. Дальнейшее снижение потребует сокращения JS-рантайма
  Next/React, что вне контроля приложения.
- **Lighthouse `/` ±5–6 пп** между прогонами — стохастика длинного таска `domMax`; медиана 3 прогонов = 93.
- **Vercel preview** не имеет Telegram-переменных (только production) → форма на preview
  отвечает 503 — ожидаемое поведение.
- **GitHub Actions**: workflow закоммичен, но в репозитории нет ни одного запуска (workflow
  запускается на push/PR в `main`; PR в `main` не создавался — по правилам сессии работа
  идёт в одной ветке).
- **CI smoke** не запускался на GitHub-раннере; локально проверены те же условия вручную.
- **Upstash/KV** не подключены к проекту: rate-limit работает в in-memory режиме до добавления
  `UPSTASH_REDIS_REST_URL/TOKEN` или `KV_REST_API_URL/TOKEN` в env.
- **SSO-защита Vercel**: `ssoProtection: all_except_custom_domains` — публичный доступ к
  `*.vercel.app` может требовать SSO-логин в зависимости от настроек команды.
- PR в `main` не создавался: ветка сессии `arena/dbec6191-ptk-drone-racing-5952` запушена,
  production-деплой сделан из неё.

## 5. Воспроизведение

```bash
npm install --no-audit --no-fund
npm run check            # lint + typecheck + build
npx next start -p 3300 -H 0.0.0.0 &
# Lighthouse (нужен Chromium):
npx lighthouse http://127.0.0.1:3300/ --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output-path=reports/lighthouse/after/mobile-home.json \
  --chrome-flags="--headless=new --no-sandbox"
# скрипты ассетов:
npm run og && npm run photos && npm run plates
python3 scripts/subset-fonts.py   # после добавления новых символов в контент
```

Артефакты: `reports/audit.md` (baseline-аудит), `reports/baseline/*` (axe, build, lint, tsc,
API/контент-проверки), `reports/lighthouse/baseline-summary.json` (baseline LH),
`reports/lighthouse/after/*.json` (финальные LH), `reports/screenshots/baseline-*.png`.
