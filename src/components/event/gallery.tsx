"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "../ui/icons";
import { Photo } from "../ui/primitives";

/** Swipe on a phone, or tap a small photo to jump to it. */
export function Gallery({ photos, alt }: { photos: (string | null)[]; alt: string }) {
  const t = useTranslations();
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (i: number) => strip.current?.scrollTo({ left: i * strip.current.clientWidth, behavior: "smooth" });
  if (!photos.length) return null;
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <div ref={strip} tabIndex={0} role="group" aria-label={t("event.photos")} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] max-lg:-mx-4 lg:rounded-[20px]">
          {photos.map((p, i) => <Photo key={i} src={p} alt={`${alt} ${i + 1}`} priority={i === 0} sizes="(width >= 64rem) 720px, 100vw" className="aspect-4/3 w-full shrink-0 snap-center lg:aspect-video" />)}
        </div>
        <span className="absolute right-0 top-3.5 rounded-full bg-[rgb(20_24_21/0.72)] px-2.5 py-1.25 text-xs font-semibold text-white lg:right-3.5" aria-live="polite" aria-label={t("event.photoCount", { n: at + 1, total: photos.length })}>{at + 1}/{photos.length}</span>
        {([[-1, "left-3.5", ChevronLeft], [1, "right-3.5", ChevronRight]] as const).map(([step, side, Icon]) => photos[at + step] !== undefined && (
          <button key={step} type="button" onClick={() => go(at + step)} aria-label={t("event.photoCount", { n: at + step + 1, total: photos.length })} className={`absolute top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md lg:flex ${side}`}><Icon size={20} /></button>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="grid grid-cols-4 gap-2 lg:gap-3">
          {photos.slice(0, 4).map((p, i) => (
            <button key={i} type="button" onClick={() => go(i)} aria-label={t("event.photoCount", { n: i + 1, total: photos.length })} aria-current={i === at} className="relative overflow-hidden rounded-[14px] aria-[current=true]:ring-3 aria-[current=true]:ring-brand">
              <Photo src={p} alt="" label={t("common.photo")} sizes="180px" className="aspect-square" />
              {i === 3 && photos.length > 4 && <span className="absolute inset-0 flex items-center justify-center bg-[rgb(20_24_21/0.6)] text-lg font-extrabold text-white">+{photos.length - 4}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
