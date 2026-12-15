import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import {
  CONSENT_VERSION,
  DIRECTION_LABELS,
  EXPERIENCE_LABELS,
  contactSchema,
  type ContactApiError,
  type ContactApiResponse,
  type ContactPayload,
} from "@/lib/contact-schema";
import { checkRateLimit, hashClientKey, isPersistentRateLimitConfigured } from "@/lib/rate-limit";

/**
 * POST /api/contact
 * Принимает заявку из формы на /contact (имя, группа, опыт, направление,
 * контакт, комментарий, согласие на обработку ПДн) и отправляет уведомление
 * в Telegram Bot API.
 *
 * Переменные окружения:
 *   TELEGRAM_BOT_TOKEN — токен бота (BotFather)
 *   TELEGRAM_CHAT_ID   — ID чата/канала получателя
 *   RATE_LIMIT_SALT    — соль для хэширования IP в rate-limit (рекомендуется)
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN  (или KV_REST_API_*)
 *                      — внешний store для общего rate-limit между инстансами
 *   ADMIN_DIAG_TOKEN   — Bearer-токен для GET-диагностики (если задан)
 *   ALLOW_DIAGNOSTICS  — «true» разрешает диагностику в production без токена
 *                      (только для отладки; по умолчанию выключено)
 *   TELEGRAM_API_BASE  — подмена базового URL Bot API (только для тестов)
 *
 * Защита от спама:
 *   1. Honeypot-поле `website`: если заполнено — тихий 200 OK без отправки.
 *   2. Минимальное время заполнения формы (startedAt) — 1,5 секунды.
 *   3. Строгий Content-Type + лимит размера тела (16 КБ) + лимит длины полей.
 *   4. Rate limit по хэшу IP: 5 заявок за 10 минут (Upstash/KV, фолбэк — память).
 *   5. Серверная валидация Zod + нормализация строк + HTML-экранирование.
 *
 * Приватность: IP не хранится в чистом виде (sha256 с солью), персональные
 * данные заявителя не пишутся в логи — только коды ответа Telegram.
 */

/** Базовый URL Telegram Bot API. Переопределяется только для локальных тестов. */
const TELEGRAM_API = (process.env.TELEGRAM_API_BASE ?? "https://api.telegram.org").replace(/\/$/, "");
const MAX_BODY_BYTES = 16 * 1024;
const MIN_FILL_TIME_MS = 1_500;
const RATE_LIMIT_WINDOW_SEC = 10 * 60;
const RATE_LIMIT_MAX = 5;
const TELEGRAM_TIMEOUT_MS = 8_000;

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

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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
    `🔐 Согласие на обработку ПДн: да (ред. ${CONSENT_VERSION})`,
  );

  return lines.join("\n");
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

function getRateLimitSalt(): string {
  // Соль из окружения; если не задана — детерминированный префикс (хэш всё равно
  // не раскрывает IP без перебора, но с солью — корректнее).
  return process.env.RATE_LIMIT_SALT ?? process.env.TELEGRAM_BOT_TOKEN?.slice(-8) ?? "ptk5952";
}

/* ── Обработка ответа Telegram ─────────────────────────────── */

type DeliveryOutcome =
  | { ok: true }
  | {
      ok: false;
      status: 502;
      error: "DELIVERY_FAILED" | "DELIVERY_BLOCKED" | "DELIVERY_RATE_LIMITED" | "DELIVERY_TIMEOUT";
      message: string;
      headers?: HeadersInit;
    };

interface TelegramErrorBody {
  ok?: boolean;
  error_code?: number;
  description?: string;
  parameters?: { retry_after?: number };
}

async function sendTelegram(token: string, chatId: string, text: string): Promise<DeliveryOutcome> {
  let response: Response;
  try {
    response = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "unknown";
    // Никаких персональных данных: только имя ошибки
    console.error(`[api/contact] Telegram: сетевая ошибка (${name})`);
    if (name === "TimeoutError" || name === "AbortError") {
      return {
        ok: false,
        status: 502,
        error: "DELIVERY_TIMEOUT",
        message:
          "Telegram не ответил вовремя. Заявка не потеряна — попробуйте отправить ещё раз через минуту.",
      };
    }
    return {
      ok: false,
      status: 502,
      error: "DELIVERY_FAILED",
      message: "Сервис уведомлений временно недоступен. Попробуйте ещё раз чуть позже.",
    };
  }

  if (response.ok) return { ok: true };

  const body = (await response.json().catch(() => null)) as TelegramErrorBody | null;
  const description = (body?.description ?? "").slice(0, 200);
  console.error(`[api/contact] Telegram API ответил ${response.status}: ${description}`);

  if (response.status === 429) {
    const retryAfter = Math.max(1, Math.min(Number(body?.parameters?.retry_after) || 30, 300));
    return {
      ok: false,
      status: 502,
      error: "DELIVERY_RATE_LIMITED",
      message: `Telegram временно ограничил отправку. Попробуйте через ${retryAfter} с или напишите напрямую в Telegram.`,
      headers: { "Retry-After": String(retryAfter) },
    };
  }

  if (response.status === 403 || /bot was (blocked|kicked)|bot is not a member|CHAT_WRITE_FORBIDDEN/i.test(description)) {
    return {
      ok: false,
      status: 502,
      error: "DELIVERY_BLOCKED",
      message:
        "Бот команды сейчас не может написать в чат получателя. Напишите нам напрямую в Telegram — заявку примем вручную.",
    };
  }

  if (response.status === 400 || response.status === 404 || /chat not found|PEER_ID_INVALID/i.test(description)) {
    return {
      ok: false,
      status: 502,
      error: "DELIVERY_FAILED",
      message:
        "Не удалось доставить заявку в чат команды. Напишите нам напрямую в Telegram или на почту.",
    };
  }

  return {
    ok: false,
    status: 502,
    error: "DELIVERY_FAILED",
    message: "Не удалось доставить заявку. Попробуйте ещё раз или напишите нам в Telegram.",
  };
}

/* ── POST: приём заявки ────────────────────────────────────── */

export async function POST(request: Request): Promise<NextResponse<ContactApiResponse>> {
  /* 1. Формат и размер тела */
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (!contentType.includes("application/json")) {
    return fail(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Ожидается Content-Type: application/json",
    );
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
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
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
    return NextResponse.json({ ok: true, delivered: false } satisfies ContactApiResponse);
  }

  /* 3. Валидация и нормализация полезной нагрузки */
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContactPayload | "consent", string>> & Record<string, string | undefined> = {};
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
      Object.values(fieldErrors).find((m): m is string => Boolean(m)) ??
      "Проверьте правильность заполнения полей";
    return fail(422, "VALIDATION_ERROR", firstMessage, fieldErrors);
  }

  const data: ContactPayload = {
    name: parsed.data.name,
    group: parsed.data.group,
    experience: parsed.data.experience,
    direction: parsed.data.direction,
    contact: parsed.data.contact,
    message: parsed.data.message || undefined,
  };

  /* 4. Rate limit по хэшу IP (Upstash/KV → фолбэк память) */
  const ip = getClientIp(request);
  const bucket = hashClientKey(ip, getRateLimitSalt());
  const rate = await checkRateLimit(bucket, {
    limit: RATE_LIMIT_MAX,
    windowSec: RATE_LIMIT_WINDOW_SEC,
  });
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
    console.error("[api/contact] TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID не заданы — заявка не отправлена.");
    return fail(
      503,
      "DELIVERY_NOT_CONFIGURED",
      "Отправка заявок пока не настроена. Напишите нам напрямую в Telegram или на почту.",
    );
  }

  const outcome = await sendTelegram(token, chatId, buildTelegramMessage(data));
  if (!outcome.ok) {
    return fail(outcome.status, outcome.error, outcome.message, undefined, outcome.headers);
  }

  return NextResponse.json<ContactApiResponse>({ ok: true, delivered: true });
}

/* ── Диагностика интеграции (GET) — только по токену ──────── */

type CheckState = "ok" | "error" | "missing" | "skipped";

interface DiagnosticCheck {
  state: CheckState;
  detail: string;
}

interface ContactDiagnostics {
  ok: boolean;
  environment: string;
  checks: {
    botToken: DiagnosticCheck;
    chatId: DiagnosticCheck;
    bot: DiagnosticCheck;
    chat: DiagnosticCheck;
    rateLimitStore: DiagnosticCheck;
  };
  webhook: {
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

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

/**
 * Доступ к диагностике:
 *  - ADMIN_DIAG_TOKEN задан → требуется Authorization: Bearer <token>
 *    (если токен передан неверно — 401; если не передан — 404, чтобы не
 *     раскрывать существование эндпоинта).
 *  - ADMIN_DIAG_TOKEN не задан и ALLOW_DIAGNOSTICS=true → доступно (dev/staging).
 *  - иначе в production → 404 Not Found (эндпоинт «не существует»).
 */
function authorizeDiagnostics(request: Request): NextResponse | null {
  const token = process.env.ADMIN_DIAG_TOKEN?.trim();
  const isProd = process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";

  if (token) {
    const header = request.headers.get("authorization") ?? "";
    const provided = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (provided && safeEqual(provided, token)) return null;
    if (provided) {
      return NextResponse.json(
        { ok: false, message: "Unauthorized" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json({ ok: false, message: "Not Found" }, { status: 404 });
  }

  if (process.env.ALLOW_DIAGNOSTICS === "true") return null;
  if (!isProd) return null;

  return NextResponse.json({ ok: false, message: "Not Found" }, { status: 404 });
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
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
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
  if (status === 403 || /bot was (blocked|kicked)/i.test(description)) {
    return "Бот заблокирован пользователем или удалён из чата. Разблокируйте/добавьте его заново.";
  }
  if (/bot is not a member/i.test(description)) {
    return "Бот не состоит в этом канале — добавьте его администратором.";
  }
  if (/chat not found|chat_id is empty|PEER_ID_INVALID/i.test(description)) {
    return "Чат не найден. Напишите боту /start (или добавьте его в группу) и проверьте TELEGRAM_CHAT_ID.";
  }
  if (status === 429) {
    return "Telegram ограничил частоту запросов (429). Повторите позже.";
  }
  if (/can't parse entities/i.test(description)) {
    return "Ошибка разметки сообщения (HTML).";
  }
  return `Telegram вернул ошибку: ${description.slice(0, 160)}`;
}

/**
 * GET /api/contact — диагностика интеграции (sendMessage не вызывается).
 * В production закрыта: нужен ADMIN_DIAG_TOKEN (Bearer) либо ALLOW_DIAGNOSTICS=true.
 */
export async function GET(request: Request): Promise<NextResponse> {
  const denied = authorizeDiagnostics(request);
  if (denied) return denied;

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  const checks: ContactDiagnostics["checks"] = {
    botToken: token
      ? { state: "ok", detail: "TELEGRAM_BOT_TOKEN задан" }
      : { state: "missing", detail: "TELEGRAM_BOT_TOKEN не задан в окружении проекта" },
    chatId: chatId
      ? { state: "ok", detail: `TELEGRAM_CHAT_ID задан (${maskChatId(chatId)})` }
      : { state: "missing", detail: "TELEGRAM_CHAT_ID не задан в окружении проекта" },
    bot: { state: "skipped", detail: "не проверялось" },
    chat: { state: "skipped", detail: "не проверялось" },
    rateLimitStore: isPersistentRateLimitConfigured()
      ? { state: "ok", detail: "Внешний store настроен (Upstash/KV REST)" }
      : { state: "error", detail: "Внешний store не настроен — используется in-memory фолбэк" },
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
  const payload: ContactDiagnostics = {
    ok,
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "unknown",
    checks,
    webhook,
  };
  return NextResponse.json(payload, { status: 200, headers: { "Cache-Control": "no-store" } });
}

/* ── Остальные методы ──────────────────────────────────────── */

function methodNotAllowed() {
  return fail(
    405,
    "METHOD_NOT_ALLOWED",
    "Метод не поддерживается. Используйте POST /api/contact.",
    undefined,
    { Allow: "POST, GET" },
  );
}

export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
export const OPTIONS = methodNotAllowed;
