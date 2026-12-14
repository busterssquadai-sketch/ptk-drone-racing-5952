import { NextResponse } from "next/server";
import {
  DIRECTION_LABELS,
  EXPERIENCE_LABELS,
  contactSchema,
  type ContactApiError,
  type ContactApiResponse,
  type ContactPayload,
} from "@/lib/contact-schema";

/**
 * POST /api/contact
 * Принимает заявку из формы на /contact (имя, группа, опыт, контакт, направление,
 * комментарий) и отправляет уведомление в Telegram Bot API.
 *
 * GET /api/contact — диагностика интеграции (без отправки сообщений):
 * проверяет, что переменные окружения заданы, токен валиден (getMe) и что
 * у бота есть доступ к чату TELEGRAM_CHAT_ID (getChat). Токен и chat_id
 * никогда не возвращаются в ответе — только маскированный id и статусы.
 * Ответ всегда 200; итог — в поле `ok`, детали — в `checks`.
 *
 * Переменные окружения:
 *   TELEGRAM_BOT_TOKEN — токен бота (BotFather)
 *   TELEGRAM_CHAT_ID   — ID чата/канала получателя
 *
 * Защита от спама:
 *   1. Honeypot-поле `website` — скрыто от людей, заполняется ботами.
 *      При заполнении отвечаем 200 OK (delivered: false), чтобы бот не подбирал обход.
 *   2. Минимальное время заполнения формы (startedAt) — 1.5 секунды.
 *   3. Проверка Content-Type и ограничение размера тела запроса (16 КБ).
 *   4. Простой in-memory rate limit по IP: 5 заявок за 10 минут.
 *   5. Серверная валидация Zod (та же схема, что на клиенте) + экранирование HTML.
 */

/** Базовый URL Telegram Bot API. Переопределяется только для локальных тестов. */
const TELEGRAM_API = (process.env.TELEGRAM_API_BASE ?? "https://api.telegram.org").replace(/\/$/, "");
const MAX_BODY_BYTES = 16 * 1024;
const MIN_FILL_TIME_MS = 1_500;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

/** In-memory счётчик запросов (на один инстанс; для Vercel достаточно как первый барьер) */
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);

  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    // Периодическая чистка, чтобы карта не росла бесконечно
    if (rateBuckets.size > 500) {
      for (const [key, value] of rateBuckets) {
        if (value.resetAt <= now) rateBuckets.delete(key);
      }
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  if (bucket.count >= RATE_LIMIT_MAX) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fail(
  status: number,
  error: ContactApiError["error"],
  message: string,
  fieldErrors?: ContactApiError["fieldErrors"],
  headers?: HeadersInit,
) {
  return NextResponse.json<ContactApiError>(
    { ok: false, error, message, ...(fieldErrors ? { fieldErrors } : {}) },
    { status, headers },
  );
}

function buildTelegramMessage(data: ContactPayload): string {
  const lines = [
    "🛰️ <b>НОВАЯ ЗАЯВКА В КОМАНДУ 5952</b>",
    "━━━━━━━━━━━━━━━━━━━━",
    `👤 <b>Имя:</b> ${escapeHtml(data.name)}`,
    `🎓 <b>Группа:</b> ${escapeHtml(data.group)}`,
    `📡 <b>Опыт:</b> ${escapeHtml(EXPERIENCE_LABELS[data.experience])}`,
    `🧭 <b>Направление:</b> ${escapeHtml(DIRECTION_LABELS[data.direction])}`,
    `💬 <b>Контакт:</b> ${escapeHtml(data.contact)}`,
  ];

  if (data.message) {
    lines.push(`📝 <b>Комментарий:</b> ${escapeHtml(data.message)}`);
  }

  lines.push(
    "━━━━━━━━━━━━━━━━━━━━",
    `🕒 ${new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })} (МСК)`,
  );

  return lines.join("\n");
}

export async function POST(request: Request): Promise<NextResponse<ContactApiResponse>> {
  /* 1. Формат и размер тела */
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return fail(415, "INVALID_JSON", "Ожидается Content-Type: application/json");
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return fail(413, "PAYLOAD_TOO_LARGE", "Слишком большой запрос");
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return fail(400, "INVALID_JSON", "Не удалось прочитать тело запроса");
  }
  if (raw.length > MAX_BODY_BYTES) {
    return fail(413, "PAYLOAD_TOO_LARGE", "Слишком большой запрос");
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return fail(400, "INVALID_JSON", "Тело запроса — не корректный JSON");
  }

  if (typeof json !== "object" || json === null || Array.isArray(json)) {
    return fail(400, "INVALID_JSON", "Ожидается JSON-объект");
  }

  /* 2. Honeypot + время заполнения: тихо отсеиваем ботов */
  const body = json as Record<string, unknown>;
  const honeypot = typeof body.website === "string" ? body.website.trim() : "";
  const startedAt = typeof body.startedAt === "number" ? body.startedAt : null;
  const tooFast =
    startedAt !== null && Number.isFinite(startedAt) && Date.now() - startedAt < MIN_FILL_TIME_MS;

  if (honeypot.length > 0 || tooFast) {
    // Отвечаем как при успехе, но ничего не отправляем
    return NextResponse.json<ContactApiSuccessLike>({ ok: true, delivered: false });
  }

  /* 3. Валидация полезной нагрузки */
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContactPayload, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        typeof key === "string" &&
        key !== "website" &&
        key !== "startedAt" &&
        fieldErrors[key as keyof ContactPayload] === undefined
      ) {
        fieldErrors[key as keyof ContactPayload] = issue.message;
      }
    }
    const firstMessage =
      Object.values(fieldErrors)[0] ?? "Проверьте правильность заполнения полей";
    return fail(422, "VALIDATION_ERROR", firstMessage, fieldErrors);
  }

  const data: ContactPayload = {
    name: parsed.data.name,
    group: parsed.data.group,
    experience: parsed.data.experience,
    direction: parsed.data.direction,
    contact: parsed.data.contact,
    message: parsed.data.message?.trim() || undefined,
  };

  /* 4. Rate limit */
  const ip = getClientIp(request);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return fail(
      429,
      "RATE_LIMITED",
      "Слишком много заявок подряд. Попробуйте через несколько минут.",
      undefined,
      { "Retry-After": String(rate.retryAfterSec) },
    );
  }

  /* 5. Отправка в Telegram */
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    // Конфигурация не задана — форма всё равно получит понятный ответ
    console.error(
      "[api/contact] TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID не заданы — заявка не отправлена.",
    );
    return fail(
      503,
      "DELIVERY_NOT_CONFIGURED",
      "Отправка заявок пока не настроена. Напишите нам напрямую в Telegram или на почту.",
    );
  }

  try {
    const telegramResponse = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: buildTelegramMessage(data),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });

    if (!telegramResponse.ok) {
      const detail = await telegramResponse.text().catch(() => "");
      // Не логируем токен и полный текст заявки — только код и краткую причину
      console.error(
        `[api/contact] Telegram API ответил ${telegramResponse.status}: ${detail.slice(0, 200)}`,
      );
      return fail(
        502,
        "DELIVERY_FAILED",
        "Не удалось доставить заявку. Попробуйте ещё раз или напишите нам в Telegram.",
      );
    }

    return NextResponse.json<ContactApiResponse>({ ok: true, delivered: true });
  } catch (error) {
    console.error(
      "[api/contact] Ошибка сети при обращении к Telegram:",
      error instanceof Error ? error.name : "unknown",
    );
    return fail(
      502,
      "DELIVERY_FAILED",
      "Сервис уведомлений временно недоступен. Попробуйте ещё раз чуть позже.",
    );
  }
}

type ContactApiSuccessLike = { ok: true; delivered: false };

/* ── Диагностика интеграции (GET) ─────────────────────────────── */

type CheckState = "ok" | "error" | "missing";

interface DiagnosticCheck {
  state: CheckState;
  detail: string;
}

interface ContactDiagnostics {
  ok: boolean;
  checks: {
    botToken: DiagnosticCheck;
    chatId: DiagnosticCheck;
    bot: DiagnosticCheck;
    chat: DiagnosticCheck;
  };
  webhook: {
    /** Задан ли webhook у бота (сам URL не раскрываем) */
    configured: boolean;
    pendingUpdateCount: number | null;
  };
}

function maskChatId(chatId: string): string {
  const sign = chatId.startsWith("-") ? "-" : "";
  const digits = chatId.replace(/^-/, "");
  if (digits.length <= 4) return `${sign}${"•".repeat(digits.length)}`;
  return `${sign}${"•".repeat(digits.length - 4)}${digits.slice(-4)}`;
}

async function telegramCall<T>(
  method: string,
  token: string,
  payload?: Record<string, unknown>,
): Promise<{ ok: true; result: T } | { ok: false; status: number; description: string }> {
  try {
    const response = await fetch(`${TELEGRAM_API}/bot${token}/${method}`, {
      method: payload ? "POST" : "GET",
      headers: payload ? { "Content-Type": "application/json" } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    const body = (await response.json().catch(() => null)) as
      | { ok?: boolean; result?: T; description?: string }
      | null;

    if (response.ok && body?.ok) {
      return { ok: true, result: body.result as T };
    }
    return {
      ok: false,
      status: response.status,
      description: body?.description ?? `HTTP ${response.status}`,
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      description: error instanceof Error ? `сеть: ${error.name}` : "сеть: неизвестная ошибка",
    };
  }
}

function describeTelegramError(status: number, description: string): string {
  if (status === 401 || /unauthorized/i.test(description)) {
    return "Telegram отклонил токен (401). Проверьте TELEGRAM_BOT_TOKEN в настройках проекта.";
  }
  if (/chat not found|chat_id is empty|PEER_ID_INVALID/i.test(description)) {
    return "Чат не найден. Напишите боту /start (или добавьте его в группу) и проверьте TELEGRAM_CHAT_ID.";
  }
  if (/bot was (blocked|kicked)/i.test(description)) {
    return "Бот заблокирован пользователем или удалён из чата. Разблокируйте/добавьте его заново.";
  }
  if (/bot is not a member/i.test(description)) {
    return "Бот не состоит в этом канале — добавьте его администратором.";
  }
  if (/can't parse entities/i.test(description)) {
    return "Ошибка разметки сообщения (HTML). Сообщите разработчику.";
  }
  return `Telegram вернул ошибку: ${description.slice(0, 160)}`;
}

/**
 * GET /api/contact — только чтение: sendMessage не вызывается.
 * Полезно, чтобы проверить настройки бота после деплоя.
 */
export async function GET(): Promise<NextResponse<ContactDiagnostics>> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  const checks: ContactDiagnostics["checks"] = {
    botToken: token
      ? { state: "ok", detail: "TELEGRAM_BOT_TOKEN задан" }
      : { state: "missing", detail: "TELEGRAM_BOT_TOKEN не задан в окружении проекта" },
    chatId: chatId
      ? { state: "ok", detail: `TELEGRAM_CHAT_ID задан (${maskChatId(chatId)})` }
      : { state: "missing", detail: "TELEGRAM_CHAT_ID не задан в окружении проекта" },
    bot: { state: "missing", detail: "не проверялось" },
    chat: { state: "missing", detail: "не проверялось" },
  };
  const webhook: ContactDiagnostics["webhook"] = { configured: false, pendingUpdateCount: null };

  if (token) {
    const me = await telegramCall<{ id: number; username?: string; first_name?: string }>(
      "getMe",
      token,
    );
    if (me.ok) {
      const label = me.result.username
        ? `@${me.result.username}`
        : (me.result.first_name ?? `id ${me.result.id}`);
      checks.bot = { state: "ok", detail: `Токен валиден, бот ${label}` };
    } else {
      checks.bot = {
        state: "error",
        detail: describeTelegramError(me.status, me.description),
      };
    }

    const info = await telegramCall<{ url?: string; pending_update_count?: number }>(
      "getWebhookInfo",
      token,
    );
    if (info.ok) {
      webhook.configured = Boolean(info.result.url);
      webhook.pendingUpdateCount = info.result.pending_update_count ?? null;
    }
  }

  if (token && chatId) {
    const chat = await telegramCall<{
      id: number | string;
      type?: string;
      title?: string;
      username?: string;
    }>("getChat", token, { chat_id: chatId });
    if (chat.ok) {
      const kind =
        chat.result.type === "private"
          ? "личный чат"
          : chat.result.type === "channel"
            ? "канал"
            : chat.result.type === "supergroup" || chat.result.type === "group"
              ? "группа"
              : (chat.result.type ?? "чат");
      const name = chat.result.title ?? (chat.result.username ? `@${chat.result.username}` : "");
      checks.chat = {
        state: "ok",
        detail: `Бот видит чат (${kind}${name ? `: ${name}` : ""})`,
      };
    } else {
      checks.chat = {
        state: "error",
        detail: describeTelegramError(chat.status, chat.description),
      };
    }
  }

  const ok = Object.values(checks).every((c) => c.state === "ok");
  // Всегда 200: это отчёт, а не health-check для балансировщика —
  // состояние интеграции передаём полем ok и статусами в checks.
  return NextResponse.json<ContactDiagnostics>(
    { ok, checks, webhook },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

/** Остальные методы не поддерживаются */
function methodNotAllowed() {
  return fail(
    405,
    "INVALID_JSON",
    "Метод не поддерживается. Используйте POST /api/contact или GET /api/contact для диагностики.",
    undefined,
    { Allow: "GET, POST" },
  );
}

export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
export const OPTIONS = methodNotAllowed;
