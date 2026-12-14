import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Tag, StatusDot } from "@/components/ui/Tag";
import { buttonClass } from "@/components/ui/Button";
import { getPilots, ROLE_ORDER, ROLE_LABELS } from "@/lib/data";
import { ACCENT } from "@/components/ui/accents";

/** Превью пилотов и экипажа на главной */
export function PilotsPreview() {
  const pilots = getPilots();
  // Сначала капитаны/пилоты, затем остальные роли — по одному яркому представителю
  const featured = [
    pilots.find((p) => p.captain),
    pilots.find((p) => p.role === "engineer"),
    pilots.find((p) => p.role === "circuit"),
    pilots.find((p) => p.role === "software"),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));

  const counts = ROLE_ORDER.map((role) => ({
    role,
    label: ROLE_LABELS[role],
    count: pilots.filter((p) => p.role === role).length,
  }));

  return (
    <section className="relative border-b border-zinc-200 bg-white py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          code="03"
          eyebrow="Экипаж"
          title={
            <>
              Не только <span className="text-orange-600">пилоты</span>
            </>
          }
          description="Борт летает ровно столько, сколько над ним работают. В группе 5952 есть пилоты, инженеры, схемотехники и программисты — и каждый со своим позывным."
          aside={
            <Link href="/team" className={buttonClass("outline", "md")}>
              Весь состав
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          }
        />

        {/* Счётчики по ролям */}
        <div className="mt-8 flex flex-wrap gap-2">
          {counts.map((c) => (
            <Tag key={c.role} variant="soft" size="md" className="rounded-none">
              {c.label}
              <span className="text-orange-600">{String(c.count).padStart(2, "0")}</span>
            </Tag>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((p, i) => {
            const a = ACCENT[p.accent];
            return (
              <Reveal key={p.id} delay={i * 0.07}>
                <Link
                  href={`/team#${p.id}`}
                  className="group relative flex h-full flex-col justify-between overflow-hidden border border-zinc-200 bg-[#fafafa] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:bg-white hover:shadow-[0_28px_60px_-40px_rgba(24,24,27,0.45)]"
                >
                  {/* Фоновый позывной */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-3 top-1/2 -translate-y-1/2 font-display text-[88px] font-bold leading-none tracking-tighter text-zinc-900/[0.04] transition-colors duration-300 group-hover:text-zinc-900/[0.07]"
                  >
                    {p.callsign.slice(0, 2)}
                  </span>

                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <span className={`inline-flex size-11 items-center justify-center border ${a.border} ${a.bgSoft} ${a.text} font-display text-sm font-bold`}>
                        {p.callsign.slice(0, 2)}
                      </span>
                      <span className="label-mono flex items-center gap-1.5 text-zinc-400">
                        <StatusDot tone={p.accent} />
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <p className={`mt-5 font-display text-2xl font-bold uppercase leading-none tracking-tight ${a.text}`}>
                      {p.callsign}
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-zinc-800">{p.name}</p>
                    <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-500">
                      {p.roleLabel}
                    </p>
                  </div>

                  <div className="relative mt-6">
                    <div className="flex flex-wrap gap-1.5">
                      {p.focus.slice(0, 2).map((f) => (
                        <span
                          key={f}
                          className="border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[10px] text-zinc-600"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3">
                      <span className="num text-[12px] font-semibold text-zinc-700">
                        {p.course} курс · гр. {p.group}
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="size-4 text-zinc-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-orange-600"
                      />
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
