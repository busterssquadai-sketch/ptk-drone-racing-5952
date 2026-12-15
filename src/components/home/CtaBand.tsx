import Link from "next/link";
import { ArrowRight, Check, Clock, MessageCircle, ShieldCheck } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { StatusDot } from "@/components/ui/Tag";

const POINTS = [
  "Опыт не нужен: научим с нуля — от симулятора до первого круга",
  "Любая специальность: пилоты, инженеры, электроника, код, медиа",
  "Свободный график: сборы и тренировки по согласованию с группой",
  "Всё оборудование команды — в общем доступе",
];

export function CtaBand() {
  return (
    <section className="relative overflow-hidden border-b border-zinc-200 bg-[#fafafa] py-16 sm:py-20">
      <div aria-hidden className="absolute inset-0 bg-blueprint-fine mask-fade-edges opacity-80" />
      <div className="container-x relative">
        <Reveal>
          <div className="lab-card relative overflow-hidden px-6 py-10 sm:px-10 sm:py-12">
            <OsdFrame tone="orange" size={16} offset={-6} />
            <div
              aria-hidden
              className="absolute -right-20 -top-24 size-80 rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.14),transparent_65%)]"
            />
            <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="osd-pill border-orange-300 bg-orange-50 text-orange-700">
                    <StatusDot tone="orange" />
                    Набор открыт
                  </span>
                  <span className="osd-pill border-zinc-200 text-zinc-500">
                    <Clock className="size-3 text-orange-700" />
                    Ответ в течение 1–2 дней
                  </span>
                </div>
                <h2 className="mt-5 font-display text-3xl font-bold uppercase leading-[1.02] tracking-tight text-zinc-900 sm:text-4xl lg:text-[2.65rem]">
                  Хочешь летать?
                  <br />
                  <span className="text-orange-700">Начни с заявки.</span>
                </h2>
                <p className="mt-4 max-w-xl text-pretty leading-relaxed text-zinc-600">
                  Заполни короткую форму — расскажем, с чего начать именно тебе, позовём на ближайший
                  сбор и дадим подержать аппаратуру в руках.
                </p>
                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {POINTS.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-[13.5px] leading-snug text-zinc-700">
                      <Check className="mt-0.5 size-4 shrink-0 text-orange-700" aria-hidden />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-5 lg:items-stretch">
                <Link href="/contact" className={buttonClass("primary", "lg", "w-full")}>
                  Заполнить заявку
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
                <Link href="/wiki/pervye-shagi-v-fpv" className={buttonClass("outline", "lg", "w-full")}>
                  Сначала почитать гайд
                </Link>
                <div className="mt-1 grid gap-px overflow-hidden border border-zinc-200 bg-zinc-200 sm:grid-cols-2">
                  <div className="bg-white px-3.5 py-3">
                    <div className="label-mono flex items-center gap-1.5 text-zinc-600">
                      <ShieldCheck className="size-3" aria-hidden />
                      Заявка
                    </div>
                    <div className="mt-1 text-[12.5px] font-medium text-zinc-800">Без спама и звонков</div>
                  </div>
                  <div className="bg-white px-3.5 py-3">
                    <div className="label-mono flex items-center gap-1.5 text-zinc-600">
                      <MessageCircle className="size-3" aria-hidden />
                      Канал связи
                    </div>
                    <div className="mt-1 text-[12.5px] font-medium text-zinc-800">Telegram команды</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
