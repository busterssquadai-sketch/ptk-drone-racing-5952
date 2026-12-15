# Baseline: API и контент (ручная проверка, 2026-12-15)

## `/api/contact`
- `POST` без `Content-Type: application/json` → `415 INVALID_JSON` (ок)
- Тело > 16 КБ → `413 PAYLOAD_TOO_LARGE` (ок)
- Невалидный JSON → `400 INVALID_JSON` (ок)
- Honeypot `website` заполнен → `200 {ok:true, delivered:false}` (ок)
- `startedAt` < 1500 мс назад → `200 {ok:true, delivered:false}` (ок)
- Zod-ошибки → `422 VALIDATION_ERROR` + `fieldErrors` (ок)
- Нет env → `503 DELIVERY_NOT_CONFIGURED` (ок)
- Telegram не-2xx / сеть → `502 DELIVERY_FAILED` (ок)
- `429 RATE_LIMITED` — счётчик in-memory `Map` (теряется между инстансами Vercel) — **P0**
- `GET /api/contact` — публичная диагностика: отдаёт состояние токена/чата и маскированный `chat_id`, вызывает `getMe`/`getChat` на каждый запрос — **P0**
- Логи: пишутся только статус и `description` Telegram (PII не логируется) — ок

## Контент
- `pilots.json`: 10 записей, id уникальны; `drones.json`: 7, `board` уникальны; `articles.json`: 10, `slug`/`id` уникальны; `media.json`: 7 видео / 13 фото, id уникальны
- Все ссылки `pilots`/`crew` в дронах разрешаются в `pilots.json`
- Все файлы `photo.src` и `fallbackThumb` существуют в `public/media`
- Внутренние ссылки `href` валидны; якоря `#<pilot.id>`, `/media#photos`, `/media#video-<id>`, `/media#videos` существуют
- Хардкод чисел в текстах: «Десять человек» (`/team`), «Семь бортов» (`/fleet`), «Площадки=2» (`/media`), `v. 2026.12` (`/wiki`), «Обновлено: Декабрь 2026» (`/media`), `BUILD 26.12` (футер) — **P0 (source of truth)**
- В `src/data` нет `updatedAt` на уровне датасетов (есть только `articles[].updatedAt`)
- Данные (состав, статистика, медиа) — демонстрационный концепт; явной пометки «демо-данные» в UI нет — **P0**
- Превью-плейты в `public/media/*.svg` — иллюстративные OSD-схемы (не фото); alt/подписи это отражают

## Адаптивность (360 / 390 / 768 / 1280 / 1920)
- Горизонтального переполнения нет ни на одной из 8 проверенных страниц (включая 404)

## Клавиатура (исходное состояние)
- Skip-link `#main` есть; глобальный `:focus-visible` (cobalt outline) есть
- `/media`: `role="tablist"` без стрелок и roving tabindex; `aria-controls` ссылается на несуществующий id (`media-panel-videos`) — **critical axe**
- Lightbox: Esc/←/→ и возврат фокуса есть, focus-trap отсутствует — **P0**
- Аккордеоны `/wiki`: `aria-expanded`/`aria-controls`/`region` корректны
- Форма: радиогруппы с `peer-focus-visible`, ошибки с `role="alert"`; чекбокса согласия нет — **P0**
