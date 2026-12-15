"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  Mail,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  CONTACT_FORM_DEFAULTS,
  CONSENT_VERSION,
  DIRECTION_OPTIONS,
  EXPERIENCE_OPTIONS,
  HONEYPOT_FIELD,
  contactSchema,
  type ContactApiResponse,
  type ContactFormInput,
  type ContactFormValues,
  type ContactPayload,
} from "@/lib/contact-schema";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { StatusDot } from "@/components/ui/Tag";
import { springSnappy } from "@/lib/motion";

type FormStatus = "idle" | "sending" | "success";

const INPUT_BASE =
  "h-12 w-full border bg-white px-3.5 font-sans text-[14.5px] text-zinc-900 outline-none transition-colors placeholder:text-zinc-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-red-700">
      <CircleAlert className="size-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [rootError, setRootError] = useState<string | null>(null);
  const startedAtRef = useRef<number>(0);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors },
  } = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: CONTACT_FORM_DEFAULTS,
  });

  // Метка времени монтирования — для антиспам-проверки «слишком быстрого» сабмита
  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  // Фокус на заголовок успеха (a11y + скринридеры)
  useEffect(() => {
    if (status === "success") {
      const t = window.setTimeout(() => successHeadingRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [status]);

  // eslint-disable-next-line react-hooks/incompatible-library -- RHF watch() нельзя мемоизировать; компонент исключается компилятором React (безвредно)
  const messageLength = (watch("message") ?? "").length;

  const onSubmit = async (values: ContactFormValues) => {
    setRootError(null);
    setStatus("sending");

    const payload = {
      name: values.name,
      group: values.group,
      experience: values.experience,
      direction: values.direction,
      contact: values.contact,
      message: values.message,
      consent: values.consent,
      website: values[HONEYPOT_FIELD] ?? "",
      startedAt: startedAtRef.current || undefined,
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data: ContactApiResponse | null = null;
      try {
        data = (await response.json()) as ContactApiResponse;
      } catch {
        data = null;
      }

      if (data?.ok) {
        // Успех (в т.ч. «тихий» ответ сервера для honeypot-спама)
        reset(CONTACT_FORM_DEFAULTS);
        startedAtRef.current = Date.now();
        setStatus("success");
        return;
      }

      setStatus("idle");

      if (data && !data.ok) {
        if (data.error === "VALIDATION_ERROR" && data.fieldErrors) {
          for (const [field, message] of Object.entries(data.fieldErrors)) {
            if (field === "website" || field === "startedAt" || !message) continue;
            setError(field as keyof ContactPayload, { type: "server", message });
          }
          setRootError("Сервер не принял часть полей — проверьте выделенные подсказки.");
        } else {
          setRootError(data.message);
        }
        return;
      }

      setRootError("Сервер ответил неожиданно. Попробуйте ещё раз чуть позже.");
    } catch {
      setStatus("idle");
      setRootError("Не удалось связаться с сервером. Проверьте подключение к сети и попробуйте ещё раз.");
    }
  };

  const sending = status === "sending";

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          /* ── ЭКРАН УСПЕХА ─────────────────────────────── */
          <m.div
            key="success"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={springSnappy}
            className="relative lab-card overflow-hidden p-6 sm:p-10"
          >
            <OsdFrame tone="orange" size={14} offset={-6} />
            <div
              aria-hidden
              className="absolute -right-16 -top-20 size-64 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.16),transparent_65%)]"
            />
            <div className="relative">
              <span className="inline-flex size-14 items-center justify-center border border-emerald-300 bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="size-8" aria-hidden />
              </span>
              <p className="label-mono mt-5 text-emerald-700">TX OK · Заявка доставлена</p>
              <h2
                ref={successHeadingRef}
                tabIndex={-1}
                className="mt-2 font-display text-2xl font-bold uppercase leading-tight tracking-tight text-zinc-900 outline-none sm:text-3xl"
              >
                Принято. Мы на связи!
              </h2>
              <p className="mt-3 max-w-xl text-pretty text-[15px] leading-relaxed text-zinc-600">
                Заявка ушла в Telegram команды. Ответим в течение 1–2 дней на указанный контакт,
                позовём на ближайший сбор и подскажем, с чего начать именно тебе.
              </p>

              <pre className="mt-6 overflow-x-auto border border-zinc-200 bg-[#f4f4f5] px-4 py-3 font-mono text-[11px] leading-relaxed text-zinc-600">
{`> FORM.SUBMIT ........... OK
> TELEGRAM.NOTIFY ...... SENT TO @ptk5952dronebot
> NEXT.STEP ............. ЖДИ ОТВЕТ 1–2 ДНЯ`}
              </pre>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="inline-flex h-11 items-center gap-2 border border-zinc-900 bg-zinc-900 px-5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:border-orange-500 hover:bg-zinc-800"
                >
                  Отправить ещё одну заявку
                </button>
                <a
                  href={`https://t.me/${SITE.telegramBot}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 border border-zinc-300 bg-white px-5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-zinc-800 transition-colors hover:border-orange-500 hover:text-orange-700"
                >
                  <Send className="size-4" aria-hidden />
                  Бот команды @{SITE.telegramBot}
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              </div>
            </div>
          </m.div>
        ) : (
          /* ── ФОРМА ────────────────────────────────────── */
          <m.form
            key="form"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="relative lab-card p-5 sm:p-8"
            aria-describedby="contact-form-status"
          >
            <OsdFrame tone="orange" size={14} offset={-6} />

            {/* Шапка формы: статус-строка OSD */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-4">
              <div className="flex items-center gap-2.5">
                <StatusDot tone={sending ? "cobalt" : "orange"} pulse={!sending} />
                <span id="contact-form-status" className="label-mono text-zinc-600" role="status" aria-live="polite">
                  {sending ? "TX · отправка заявки…" : "FORM 5952 · заявка в команду"}
                </span>
              </div>
              <span className="label-mono flex items-center gap-1.5 text-zinc-600">
                <ShieldCheck className="size-3.5 text-emerald-700" aria-hidden />
                honeypot-защита активна
              </span>
            </div>

            {/* Honeypot: невидим для людей, приманка для ботов */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] top-auto h-px w-px overflow-hidden opacity-0"
            >
              <label htmlFor={`hp-${HONEYPOT_FIELD}`}>Оставьте это поле пустым</label>
              <input
                id={`hp-${HONEYPOT_FIELD}`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register(HONEYPOT_FIELD)}
              />
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {/* Имя */}
              <div>
                <label htmlFor="cf-name" className="mb-1.5 flex items-center justify-between label-mono text-zinc-600">
                  <span>
                    Имя <span className="text-orange-700">*</span>
                  </span>
                  <span className="text-zinc-300">01</span>
                </label>
                <input
                  id="cf-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Как к тебе обращаться"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "cf-name-error" : undefined}
                  className={cn(INPUT_BASE, errors.name ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-zinc-300")}
                  {...register("name")}
                />
                <FieldError id="cf-name-error" message={errors.name?.message} />
              </div>

              {/* Группа */}
              <div>
                <label htmlFor="cf-group" className="mb-1.5 flex items-center justify-between label-mono text-zinc-600">
                  <span>
                    Группа <span className="text-orange-700">*</span>
                  </span>
                  <span className="text-zinc-300">02</span>
                </label>
                <input
                  id="cf-group"
                  type="text"
                  autoComplete="off"
                  placeholder="Например, 5952"
                  aria-invalid={Boolean(errors.group)}
                  aria-describedby={cn(errors.group && "cf-group-error", "cf-group-hint")}
                  className={cn(INPUT_BASE, "font-mono", errors.group ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-zinc-300")}
                  {...register("group")}
                />
                <p id="cf-group-hint" className="mt-1.5 text-[11.5px] text-zinc-500">
                  Учишься в ПТК или другом подразделении НовГУ — напиши свою группу
                </p>
                <FieldError id="cf-group-error" message={errors.group?.message} />
              </div>
            </div>

            {/* Опыт */}
            <fieldset className="mt-6">
              <legend className="mb-2 flex w-full items-center justify-between label-mono text-zinc-600">
                <span>
                  Опыт в FPV <span className="text-orange-700">*</span>
                </span>
                <span className="text-zinc-300">03</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <label key={opt.value} className="group/exp relative block cursor-pointer">
                    <input
                      type="radio"
                      value={opt.value}
                      className="sr-only"
                      {...register("experience")}
                    />
                    <span className="block h-full border border-zinc-300 bg-white px-3.5 py-3 transition-all duration-200 group-hover/exp:border-zinc-400 group-has-[:checked]/exp:border-orange-500 group-has-[:checked]/exp:bg-orange-50 group-has-[:checked]/exp:shadow-[inset_0_0_0_1px_#f97316] group-has-[:focus-visible]/exp:ring-2 group-has-[:focus-visible]/exp:ring-blue-500 group-has-[:focus-visible]/exp:ring-offset-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.08em] text-zinc-900 transition-colors group-has-[:checked]/exp:text-orange-800">
                          {opt.label}
                        </span>
                        <span
                          aria-hidden
                          className="size-2.5 rounded-full border border-zinc-400 bg-transparent transition-colors group-has-[:checked]/exp:border-orange-500 group-has-[:checked]/exp:bg-orange-500"
                        />
                      </span>
                      <span className="mt-1 block text-[11.5px] leading-snug text-zinc-500 group-has-[:checked]/exp:text-orange-900/70">
                        {opt.hint}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              <FieldError id="cf-experience-error" message={errors.experience?.message} />
            </fieldset>

            {/* Направление */}
            <fieldset className="mt-6">
              <legend className="mb-2 flex w-full items-center justify-between label-mono text-zinc-600">
                <span>Направление в команде</span>
                <span className="text-zinc-300">04</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {DIRECTION_OPTIONS.map((opt) => (
                  <label key={opt.value} className="relative cursor-pointer">
                    <input
                      type="radio"
                      value={opt.value}
                      className="peer/dir sr-only"
                      {...register("direction")}
                    />
                    <span className="inline-flex h-10 items-center gap-2 border border-zinc-300 bg-white px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-700 transition-all duration-200 hover:border-zinc-400 peer-checked/dir:border-blue-600 peer-checked/dir:bg-blue-600 peer-checked/dir:text-white peer-focus-visible/dir:ring-2 peer-focus-visible/dir:ring-blue-500 peer-focus-visible/dir:ring-offset-1">
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
              <FieldError id="cf-direction-error" message={errors.direction?.message} />
            </fieldset>

            {/* Контакт */}
            <div className="mt-6">
              <label htmlFor="cf-contact" className="mb-1.5 flex items-center justify-between label-mono text-zinc-600">
                <span>
                  Контакт для связи <span className="text-orange-700">*</span>
                </span>
                <span className="text-zinc-300">05</span>
              </label>
              <div className="relative">
                <Mail aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-600" />
                <input
                  id="cf-contact"
                  type="text"
                  autoComplete="email"
                  placeholder="Telegram @nick, VK, e-mail или телефон"
                  aria-invalid={Boolean(errors.contact)}
                  aria-describedby={errors.contact ? "cf-contact-error" : undefined}
                  className={cn(INPUT_BASE, "pl-10", errors.contact ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-zinc-300")}
                  {...register("contact")}
                />
              </div>
              <FieldError id="cf-contact-error" message={errors.contact?.message} />
            </div>

            {/* Комментарий */}
            <div className="mt-6">
              <label htmlFor="cf-message" className="mb-1.5 flex items-center justify-between label-mono text-zinc-600">
                <span>Комментарий</span>
                <span className={cn("num", messageLength > 600 ? "text-red-700" : "text-zinc-600")}>
                  {messageLength}/600
                </span>
              </label>
              <textarea
                id="cf-message"
                rows={4}
                placeholder="Расскажи о себе: есть ли дрон или аппаратура, что интересно — пилотирование, сборка, электроника, медиа…"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "cf-message-error" : undefined}
                className={cn(
                  "w-full resize-y border bg-white px-3.5 py-3 font-sans text-[14.5px] leading-relaxed text-zinc-900 outline-none transition-colors placeholder:text-zinc-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15",
                  errors.message ? "border-red-400" : "border-zinc-300",
                )}
                {...register("message")}
              />
              <FieldError id="cf-message-error" message={errors.message?.message} />
            </div>

            {/* Согласие на обработку персональных данных */}
            <div className="mt-6">
              <label
                htmlFor="cf-consent"
                className={cn(
                  "group/consent flex cursor-pointer items-start gap-3 border px-3.5 py-3 transition-colors",
                  errors.consent
                    ? "border-red-400 bg-red-50/60"
                    : "border-zinc-300 bg-white hover:border-zinc-400",
                )}
              >
                <input
                  id="cf-consent"
                  type="checkbox"
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={cn(errors.consent && "cf-consent-error", "cf-consent-hint")}
                  className="peer/consent sr-only"
                  {...register("consent")}
                />
                <span
                  aria-hidden
                  className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center border-2 border-zinc-400 bg-white text-transparent transition-colors peer-checked/consent:border-orange-600 peer-checked/consent:bg-orange-600 peer-checked/consent:text-white peer-focus-visible/consent:ring-2 peer-focus-visible/consent:ring-blue-500 peer-focus-visible/consent:ring-offset-2"
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-medium leading-snug text-zinc-900">
                    Согласен(-на) на обработку персональных данных{" "}
                    <span className="text-orange-700">*</span>
                  </span>
                  <span id="cf-consent-hint" className="mt-1 block text-[12px] leading-relaxed text-zinc-600">
                    Имя, группа и контакт нужны только чтобы ответить на заявку. Данные получает
                    команда 5952 через Telegram-бота и хранит до завершения переписки. Подробно — в{" "}
                    <Link
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800"
                    >
                      политике обработки данных
                    </Link>
                    .
                  </span>
                </span>
              </label>
              <FieldError id="cf-consent-error" message={errors.consent?.message} />
            </div>

            {/* Корневая ошибка отправки */}
            <AnimatePresence>
              {rootError && (
                <m.div
                  role="alert"
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: "auto", marginTop: 20 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-start gap-2.5 border border-red-300 bg-red-50 px-4 py-3 text-[13.5px] leading-snug text-red-800">
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>{rootError}</span>
                  </div>
                </m.div>
              )}
            </AnimatePresence>

            {/* Подвал формы */}
            <div className="mt-7 flex flex-col gap-4 border-t border-zinc-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-sm text-[12px] leading-relaxed text-zinc-600">
                Заявка уходит только Telegram-боту команды — без сторонних сервисов, рекламы и
                рассылок. Версия согласия: <span className="num">{CONSENT_VERSION}</span>.
              </p>
              <button
                type="submit"
                disabled={sending}
                className="group/btn inline-flex h-12 shrink-0 items-center justify-center gap-2 border border-orange-800 bg-orange-700 px-6 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-[0_14px_30px_-16px_rgba(194,65,12,0.9)] transition-all duration-200 hover:bg-orange-800 active:translate-y-px disabled:pointer-events-none disabled:opacity-60"
              >
                {sending ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                    Отправляем…
                  </>
                ) : (
                  <>
                    Отправить заявку
                    <Send className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" aria-hidden />
                  </>
                )}
              </button>
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
