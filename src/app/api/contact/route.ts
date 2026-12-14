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

/** Остальные методы не поддерживаются */
export function GET() {
  return fail(405, "INVALID_JSON", "Метод не поддерживается. Используйте POST.");
}
