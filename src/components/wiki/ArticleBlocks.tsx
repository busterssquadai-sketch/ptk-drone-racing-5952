import { AlertTriangle, CheckCircle2, CircleAlert, Info, ListChecks } from "lucide-react";
import type { ArticleBlock as Block } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ChecklistBlock } from "./ChecklistBlock";

const CALLOUT_STYLES = {
  info: {
    box: "border-blue-300 bg-blue-50/70",
    icon: "text-blue-600",
    title: "text-blue-800",
    Icon: Info,
  },
  warning: {
    box: "border-orange-300 bg-orange-50/80",
    icon: "text-orange-600",
    title: "text-orange-800",
    Icon: AlertTriangle,
  },
  danger: {
    box: "border-red-300 bg-red-50/80",
    icon: "text-red-600",
    title: "text-red-800",
    Icon: CircleAlert,
  },
} as const;

/** Рендер блоков статьи базы знаний */
export function ArticleBlocks({ blocks, articleId }: { blocks: Block[]; articleId: string }) {
  return (
    <div className="mt-8 space-y-6">
      {blocks.map((block, i) => {
        const key = `${articleId}-${i}`;

        switch (block.type) {
          case "p":
            return (
              <p key={key} className="text-pretty text-[15.5px] leading-[1.75] text-zinc-700">
                {block.text}
              </p>
            );

          case "list":
            return (
              <ul key={key} className="space-y-2.5">
                {block.items.map((item, j) => (
                  <li key={j} className="flex items-start gap-3 text-[15px] leading-relaxed text-zinc-700">
                    <span aria-hidden className="mt-[9px] h-1.5 w-3 shrink-0 bg-orange-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );

          case "checklist": {
            const storageKey = `ptk5952:checklist:${articleId}:${i}`;
            return (
              <figure key={key} className="not-prose">
                <ChecklistBlock items={block.items} storageKey={storageKey} />
                <figcaption className="mt-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                  <ListChecks className="size-3" aria-hidden />
                  Отметки сохраняются в этом браузере · блок {String(i + 1).padStart(2, "0")}
                </figcaption>
              </figure>
            );
          }

          case "steps":
            return (
              <ol key={key} className="relative space-y-0 border-l border-zinc-200 pl-0">
                {block.items.map((step, j) => (
                  <li key={j} id={`block-${i}-step-${j}`} className="relative flex scroll-mt-28 gap-4 pb-6 pl-6 last:pb-0">
                    <span
                      aria-hidden
                      className="absolute -left-[15px] top-0 flex size-[30px] items-center justify-center border border-zinc-300 bg-white font-mono text-[11px] font-bold text-orange-600"
                    >
                      {String(j + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <h4 className="font-display text-[15px] font-semibold uppercase tracking-tight text-zinc-900">
                        {step.title}
                      </h4>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-zinc-600">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            );

          case "callout": {
            const style = CALLOUT_STYLES[block.tone];
            const Icon = style.Icon;
            return (
              <aside id={`block-${i}`} key={key} className={cn("relative scroll-mt-28 border-l-4 border px-5 py-4", style.box)}>
                <div className="flex items-start gap-3">
                  <Icon className={cn("mt-0.5 size-5 shrink-0", style.icon)} aria-hidden />
                  <div>
                    <p
                      className={cn(
                        "font-mono text-[11px] font-bold uppercase tracking-[0.14em]",
                        style.title,
                      )}
                    >
                      {block.title}
                    </p>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-zinc-700">{block.text}</p>
                  </div>
                </div>
              </aside>
            );
          }

          case "table":
            return (
              <div key={key} className="overflow-x-auto border border-zinc-200">
                <table className="w-full min-w-[520px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#f4f4f5]">
                      {block.columns.map((c) => (
                        <th
                          key={c}
                          scope="col"
                          className="border-b border-zinc-200 px-4 py-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-600"
                        >
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r} className="bg-white even:bg-[#fafafa]">
                        {row.map((cell, c) => (
                          <td
                            key={c}
                            className={cn(
                              "border-b border-zinc-100 px-4 py-3 align-top text-[13.5px] leading-snug text-zinc-700 last:border-r-0",
                              c === 0 && "font-medium text-zinc-900",
                            )}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          default:
            return null;
        }
      })}

      <div className="flex items-center gap-2 border-t border-zinc-200 pt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
        <CheckCircle2 className="size-3.5 text-emerald-600" aria-hidden />
        Конец материала · ПТК 5952 · база знаний
      </div>
    </div>
  );
}
