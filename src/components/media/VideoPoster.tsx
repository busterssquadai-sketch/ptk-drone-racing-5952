"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Clapperboard } from "lucide-react";

interface VideoPosterProps {
  /** Внешняя обложка (например, i.ytimg.com) */
  src?: string;
  /** Локальный постер-заглушка, если внешняя обложка недоступна */
  fallbackSrc?: string;
  /** Описание для скринридеров; по умолчанию пустое — превью декоративно */
  alt?: string;
  /** Метка площадки: YouTube / VK Видео */
  platformLabel: string;
  /** Категория ролика (для локального постера-заглушки) */
  category: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Превью видео: внешняя обложка с graceful-фолбэком на локальный
 * OSD-плейт (если CDN недоступен или картинка не загрузилась).
 *
 * Ошибку загрузки отслеживаем по URL в состоянии `failedSrc`: так переход
 * «обложка → локальный плейт → заглушка» происходит ровно один раз на
 * каждый источник, а повторные события `error` ничего не ломают.
 * Дополнительно проверяем `img.complete && naturalWidth === 0` в эффекте —
 * это ловит картинки, которые не успели загрузиться ещё до гидрации,
 * когда React уже не получит событие `error`.
 */
export function VideoPoster({
  src,
  fallbackSrc,
  alt = "",
  platformLabel,
  category,
  className,
  imgClassName,
}: VideoPosterProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const currentSrc =
    src && failedSrc !== src ? src : fallbackSrc && failedSrc !== fallbackSrc ? fallbackSrc : undefined;

  // Пост-гидрационная проверка: если <img> уже упал до навешивания onError.
  // `img.currentSrc` гарантирует, что загрузка реально началась: у только что
  // смонтированного <img> `complete === true` и `naturalWidth === 0` ещё до
  // старта загрузки — такой случай ошибкой не считаем.
  useEffect(() => {
    const img = imgRef.current;
    if (
      currentSrc &&
      img &&
      img.currentSrc &&
      img.complete &&
      img.naturalWidth === 0
    ) {
      setFailedSrc((prev) => prev ?? currentSrc);
    }
  }, [currentSrc]);

  return (
    <div className={cn("relative overflow-hidden bg-[#f4f4f5]", className)}>
      {/* Подложка всегда: blueprint-сетка */}
      <div aria-hidden className="absolute inset-0 bg-blueprint-fine" />

      {currentSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={currentSrc}
          ref={imgRef}
          src={currentSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc((prev) => prev ?? currentSrc)}
          className={cn("relative size-full object-cover", imgClassName)}
        />
      ) : (
        <div aria-hidden className="relative flex size-full items-start justify-start p-4">
          <div className="flex flex-col items-start gap-1.5 text-zinc-400">
            <Clapperboard className="size-6" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
              {platformLabel} · {category}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
