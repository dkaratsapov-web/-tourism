"use client";

import { Photo } from "@/components/ui/Media";
import { openLeadDialog } from "@/lib/site";

/**
 * Полноэкранный эмоциональный визуальный акцент — чередование ритма после спокойных белых блоков.
 */
export function VisualBreak() {
  return (
    <section aria-label="Отдых под ключ" className="relative isolate flex min-h-[72svh] items-end overflow-hidden bg-[var(--ink)] px-[var(--gutter)] py-16 text-white md:min-h-[80svh] md:items-center md:py-24">
      <Photo
        id="story-terrace"
        mobileId="story-terrace-m"
        alt="Атмосферный кадр: солнечная терраса с видом на море"
        sizes="100vw"
        pos="58% 55%"
        posMobile="50% 55%"
        reveal="photo"
        className="absolute! inset-0 -z-20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,30,54,0.22)_0%,rgba(15,30,54,0.52)_55%,rgba(15,30,54,0.74)_100%)] md:bg-[linear-gradient(90deg,rgba(15,30,54,0.72)_0%,rgba(15,30,54,0.38)_52%,rgba(15,30,54,0.12)_100%)]"
      />
      <div className="mx-auto w-full max-w-[1220px]">
        <p className="label text-white/80">Сопровождение под ключ</p>
        <h2 className="display mt-4 max-w-[16ch] text-[clamp(2.2rem,4.8vw,4.3rem)] text-white">
          Вы выбираете настроение отпуска — детали берём на себя
        </h2>
        <p className="mt-4 max-w-[32rem] text-[16px] leading-[1.6] text-white/90 md:text-[18px]">
          От подбора отеля и перелёта до трансфера, экскурсий и поддержки в нестандартных ситуациях во время поездки.
        </p>
        <div className="mt-7">
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-white px-7 text-[15px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--sky)]"
          >
            Подобрать поездку
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
