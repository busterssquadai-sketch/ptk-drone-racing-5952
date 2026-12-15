import { z } from "zod";

/**
 * Единая схема заявки: используется и на клиенте (React Hook Form + zodResolver),
 * и в Route Handler `/api/contact` — контракт не может разойтись.
 */

export const EXPERIENCE_OPTIONS = [
  { value: "zero", label: "С нуля", hint: "Дрон ещё не держал в руках" },
  { value: "sim", label: "Только симулятор", hint: "Летаю в Liftoff / Velocidrone" },
  { value: "home", label: "Есть свой борт", hint: "Летаю на whoop или 3.5\"/5\"" },
  { value: "race", label: "Есть старты", hint: "Участвовал в соревнованиях" },
] as const;

export const DIRECTION_OPTIONS = [
  { value: "pilot", label: "Пилот" },
  { value: "engineer", label: "Инженер-сборщик" },
  { value: "circuit", label: "Схемотехник" },
  { value: "software", label: "Бортовой программист" },
  { value: "media", label: "Медиа / FPV-съёмка" },
  { value: "unknown", label: "Ещё не определился" },
] as const;

export type ExperienceValue = (typeof EXPERIENCE_OPTIONS)[number]["value"];
export type DirectionValue = (typeof DIRECTION_OPTIONS)[number]["value"];

const experienceValues = EXPERIENCE_OPTIONS.map((o) => o.value) as [
  ExperienceValue,
  ...ExperienceValue[],
];
const directionValues = DIRECTION_OPTIONS.map((o) => o.value) as [
  DirectionValue,
  ...DirectionValue[],
];

/** Человекочитаемые названия для Telegram-уведомления */
export const EXPERIENCE_LABELS: Record<ExperienceValue, string> = {
  zero: "С нуля",
  sim: "Только симулятор",
  home: "Есть свой борт",
  race: "Есть старты на соревнованиях",
};

export const DIRECTION_LABELS: Record<DirectionValue, string> = {
  pilot: "Пилот",
  engineer: "Инженер-сборщик",
  circuit: "Схемотехник",
  software: "Бортовой программист",
  media: "Медиа / FPV-съёмка",
  unknown: "Ещё не определился",
};

/** Поле-ловушка: реальные пользователи его не видят и не заполняют */
export const HONEYPOT_FIELD = "website";

/** Предельные длины полей — единый источник правды для клиента и сервера */
export const FIELD_LIMITS = {
  name: 60,
  group: 20,
  contact: 120,
  message: 600,
  honeypot: 200,
} as const;

/** Версия текста согласия: меняется при правке /privacy — фиксируется в заявке */
export const CONSENT_VERSION = "2026-12-15";

/**
 * Нормализация строки до валидации: убирает управляющие символы и
 * невидимые «водяные» пробелы, схлопывает повторные пробелы и переводы строк.
 * Применяется и на клиенте (до RHF-валидации), и на сервере.
 */
export function normalizeText(value: string, multiline = false): string {
  let out = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  out = out.replace(/[\u200B-\u200D\u2060\uFEFF]/g, "");
  if (multiline) {
    out = out.replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n");
  } else {
    out = out.replace(/\s+/g, " ");
  }
  return out.trim();
}

const singleLine = z.string().transform((v) => normalizeText(v));

export const contactSchema = z.object({
  name: singleLine
    .pipe(z.string().min(2, "Укажите имя — минимум 2 символа"))
    .pipe(z.string().max(FIELD_LIMITS.name, "Слишком длинное имя (до 60 символов)"))
    .pipe(z.string().regex(/^[^<>@#$%^&*{}[\]|\\]+$/, "Имя не должно содержать спецсимволы")),
  group: singleLine
    .pipe(z.string().min(2, "Укажите группу, например 5952"))
    .pipe(z.string().max(FIELD_LIMITS.group, "Слишком длинная запись (до 20 символов)"))
    .pipe(z.string().regex(/^[0-9A-Za-zА-Яа-яЁё\s\-/.:]+$/, "Только буквы, цифры, дефис и слэш")),
  experience: z.enum(experienceValues, {
    message: "Выберите уровень опыта",
  }),
  direction: z.enum(directionValues, {
    message: "Выберите направление",
  }),
  contact: singleLine
    .pipe(z.string().min(3, "Укажите Telegram, VK, почту или телефон"))
    .pipe(z.string().max(FIELD_LIMITS.contact, "Слишком длинная строка (до 120 символов)")),
  message: z
    .string()
    .optional()
    .transform((v) => normalizeText(v ?? "", true))
    .pipe(z.string().max(FIELD_LIMITS.message, "Не больше 600 символов")),
  /** Явное согласие на обработку персональных данных (152-ФЗ) */
  consent: z.boolean().refine((v) => v === true, {
    message: "Нужно согласие на обработку персональных данных",
  }),
  // Honeypot + метка времени монтирования формы (анти-спам, необязательные)
  website: z.string().max(FIELD_LIMITS.honeypot).optional(),
  startedAt: z.number().optional(),
});

/** Входные значения формы (до нормализации трансформами схемы) */
export type ContactFormInput = z.input<typeof contactSchema>;
export type ContactFormValues = z.output<typeof contactSchema>;

/** Значения формы по умолчанию (поле согласия — всегда пустое) */
export const CONTACT_FORM_DEFAULTS: ContactFormInput = {
  name: "",
  group: "",
  experience: undefined as unknown as ExperienceValue,
  direction: undefined as unknown as DirectionValue,
  contact: "",
  message: "",
  consent: false,
  website: "",
};

/** Полезная нагрузка, которую реально ждёт API (без служебных полей) */
export type ContactPayload = Pick<
  ContactFormValues,
  "name" | "group" | "experience" | "direction" | "contact"
> & { message?: string };

export interface ContactApiSuccess {
  ok: true;
  /** Заявка принята. Для отсеянного спама тоже ok: true — боту не сообщаем причину */
  delivered: boolean;
}

export interface ContactApiError {
  ok: false;
  error:
    | "INVALID_JSON"
    | "VALIDATION_ERROR"
    | "PAYLOAD_TOO_LARGE"
    | "UNSUPPORTED_MEDIA_TYPE"
    | "METHOD_NOT_ALLOWED"
    | "RATE_LIMITED"
    | "DELIVERY_NOT_CONFIGURED"
    | "DELIVERY_FAILED"
    | "DELIVERY_BLOCKED"
    | "DELIVERY_RATE_LIMITED"
    | "DELIVERY_TIMEOUT";
  message: string;
  fieldErrors?: Partial<Record<keyof ContactPayload, string>>;
}

export type ContactApiResponse = ContactApiSuccess | ContactApiError;
