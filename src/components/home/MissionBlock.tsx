import { Check, Crosshair, Flag, Radio, Wrench } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { OsdFrame } from "@/components/ui/OsdFrame";
import { DroneBlueprint } from "@/components/ui/LapGraph";
import { Tag } from "@/components/ui/Tag";

const PILLARS = [
  {
    code: "M-01",
    title: "Собирать своими руками",
    text: "Каждый борт команды проходит через руки студентов: пайка, прошивка, настройка, первый тестовый вылет.",
    icon: Wrench,
  },
  {
    code: "M-02",
    title: "Летать осознанно",
    text: "Симулятор, чек-листы и регламент безопасности — до того, как борт впервые оторвётся от стола.",
    icon: Crosshair,
  },
  {
    code: "M-03",
    title: "Представлять колледж",
    text: "Выступаем на студенческих и открытых соревнованиях, привозим опыт и результаты обратно в группу.",
    icon: Flag,
  },
];

export function MissionBlock() {
  return (
    <section className="relative border-b border-zinc-200 bg-white py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          code="01"
          eyebrow="Миссия"
          title={
            <>
              Группа 5952 —<br />
              <span className="text-orange-700">инженерный экипаж</span> полного цикла
            </>
          }
          description="Мы не делим работу на «полёты» и «всё остальное». Борт рождается в мастерской, настраивается за ноутбуком и только потом летит. Такой цикл даёт то, что не даст ни один симулятор: понимание машины целиком."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Левая часть: манифест + столпы */}
          <div className="lg:col-span-7">
            <Reveal className="relative">
              <div className="relative border-l-2 border-orange-500 bg-[#f4f4f5] py-6 pl-6 pr-5 sm:pl-8">
                <span className="label-mono mb-3 block text-zinc-600">
                  MANIFEST <span className="mx-1 text-zinc-300">/</span> <span className="text-orange-700">DOC 5952-00</span>
                </span>
                <p className="font-display text-xl font-semibold uppercase leading-snug tracking-tight text-zinc-900 sm:text-2xl">
                  «Дрон — это не игрушка с пропеллерами, а инженерная система. Мы относимся к ней
                  серьёзно — и поэтому летаем быстрее тех, кто не относится».
                </p>
                <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-zinc-500">
                  Из манифеста команды · группа 5952 (КСИК)
                </p>
              </div>
            </Reveal>

            <div className="mt-6 grid gap-px overflow-hidden border border-zinc-200 bg-zinc-200 sm:grid-cols-3">
              {PILLARS.map((p, i) => {
                const Icon = p.icon;
                return (
                  <Reveal key={p.code} delay={i * 0.08} className="bg-white">
                    <div className="group flex h-full flex-col gap-3 p-5 transition-colors hover:bg-zinc-50">
                      <div className="flex items-center justify-between">
                        <span className="label-mono text-zinc-600 group-hover:text-orange-700">{p.code}</span>
                        <Icon aria-hidden className="size-4 text-zinc-600 group-hover:text-zinc-800" />
                      </div>
                      <h3 className="font-display text-[15px] font-semibold uppercase leading-tight tracking-tight text-zinc-900">
                        {p.title}
                      </h3>
                      <p className="text-[13px] leading-relaxed text-zinc-600">{p.text}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            {/* Что делаем в цифрах */}
            <Reveal delay={0.1} className="mt-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border border-dashed border-zinc-300 px-5 py-4">
                <span className="label-mono text-zinc-500">Направления работы</span>
                {["Пилотирование FPV", "Сборка и пайка", "Схемотехника и питание", "Настройка Betaflight", "Медиа и трансляции"].map(
                  (item) => (
                    <span key={item} className="flex items-center gap-1.5 text-[13px] text-zinc-700">
                      <Check aria-hidden className="size-3.5 text-orange-700" />
                      {item}
                    </span>
                  ),
                )}
              </div>
            </Reveal>
          </div>

          {/* Правая часть: инженерный чертёж */}
          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="lab-card relative flex h-full flex-col p-4 sm:p-5">
              <OsdFrame tone="cobalt" size={12} />
              <div className="flex items-center justify-between gap-2">
                <Tag variant="cobalt">Чертёж · схема борта</Tag>
                <span className="label-mono text-zinc-600">DOC 5952-AT-01</span>
              </div>
              <div className="mt-3 overflow-hidden border border-zinc-200 bg-white">
                <DroneBlueprint label={'QUAD-X · РАМА 5" · 220 ММ'} accent="orange" />
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-px overflow-hidden border border-zinc-200 bg-zinc-200">
                {[
                  { k: "Компоновка", v: "X-рама" },
                  { k: "Питание", v: "6S LiPo" },
                  { k: "Связь", v: "ELRS 2.4" },
                ].map((row) => (
                  <div key={row.k} className="bg-white px-3 py-2.5">
                    <dt className="label-mono text-zinc-600">{row.k}</dt>
                    <dd className="num mt-1 text-[13px] font-semibold text-zinc-900">{row.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex items-start gap-2.5 border-t border-zinc-200 pt-4 text-[12px] leading-relaxed text-zinc-500">
                <Radio aria-hidden className="mt-0.5 size-3.5 shrink-0 text-orange-700" />
                Каждый борт имеет собственный паспорт: комплектация, история ремонтов, логи
                тестовых прогонов.
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
