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

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Укажите имя — минимум 2 символа")
    .max(60, "Слишком длинное имя (до 60 символов)"),
  group: z
    .string()
    .trim()
    .min(2, "Укажите группу, например 5952")
    .max(20, "Слишком длинная запись (до 20 символов)")
    .regex(/^[0-9A-Za-zА-Яа-яЁё\s\-/.]+$/, "Только буквы, цифры, дефис и слэш"),
  experience: z.enum(experienceValues, {
    message: "Выберите уровень опыта",
  }),
  direction: z.enum(directionValues, {
    message: "Выберите направление",
  }),
  contact: z
    .string()
    .trim()
    .min(3, "Укажите Telegram, VK, почту или телефон")
    .max(120, "Слишком длинная строка (до 120 символов)"),
  message: z
    .string()
    .trim()
    .max(600, "Не больше 600 символов")
    .optional()
    .or(z.literal("")),
  // Honeypot + метка времени монтирования формы (анти-спам, необязательные)
  website: z.string().max(200).optional(),
  startedAt: z.number().optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

/** Полезная нагрузка, которую реально ждёт API (без служебных полей) */
export type ContactPayload = Pick<
  ContactFormValues,
  "name" | "group" | "experience" | "direction" | "contact" | "message"
>;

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
    | "RATE_LIMITED"
    | "DELIVERY_NOT_CONFIGURED"
    | "DELIVERY_FAILED";
  message: string;
  fieldErrors?: Partial<Record<keyof ContactPayload, string>>;
}

export type ContactApiResponse = ContactApiSuccess | ContactApiError;
