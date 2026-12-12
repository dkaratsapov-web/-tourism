"use client";

import { useRef } from "react";
import { Placeholder, type Tone } from "@/components/ui/Placeholder";
import { Lines } from "@/components/ui/Type";

const POSTERS: Tone[] = ["hotel-1", "hotel-2", "hotel-3", "hotel-4"];

/**
 * Чистый белый блок под живые видеообзоры и Reels Натальи (без текстурных фонов).
 */
export function HotelReviews() {
  return (
    <section id="obzory" aria-labelledby="obzory-title" className="bg-[var(--surface)] px-[var(--gutter)] py-20 md:py-28">
      <div className="mx-auto max-w-[1220px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-[var(--aegean)]">Живой контент</p>
            <Lines
              id="obzory-title"
              className="display mt-3 text-[clamp(2.1rem,4.4vw,3.9rem)] text-[var(--ink)]"
              lines={["Видеообзоры отелей", "глазами Натальи"]}
            />
          </div>
          <p className="max-w-[26rem] text-[16px] leading-[1.6] text-[var(--ink-soft)]">
            Короткие обзоры отелей, где Наталья побывала лично: реальный пляж, номера и атмосфера без рекламных фильтров.
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {POSTERS.map((t, i) => (
            <li key={t} data-reveal="fade" style={{ transitionDelay: `${i * 60}ms` }}>
              <Placeholder
                tone={t}
                reveal="none"
                label={`Видеообзор Натальи ${i + 1}: отель — уточнить`}
                compact
                className="aspect-[9/16] w-full rounded-[18px]"
              >
                <span aria-hidden className="absolute left-1/2 top-[44%] z-10 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-md">
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="#0f1e36">
                    <path d="M5 3.2v9.6L13 8z" />
                  </svg>
                </span>
              </Placeholder>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Слайдер реальных отзывов (скриншоты переписок клиентов). Без выдуманных отзывов.
 */
export function Letters() {
  const scrollerRef = useRef<HTMLUListElement>(null);

  const slide = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 380), behavior: "smooth" });
  };

  return (
    <section id="otzyvy" aria-labelledby="reviews-title" className="bg-white px-[var(--gutter)] py-20 md:py-28">
      <div className="mx-auto max-w-[1220px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-[var(--aegean)]">Отзывы</p>
            <Lines
              id="reviews-title"
              className="display mt-3 text-[clamp(2.1rem,4.4vw,3.9rem)] text-[var(--ink)]"
              lines={["Что пишут клиенты", "после возвращения"]}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => slide(-1)}
              aria-label="Предыдущий отзыв"
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/15 text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => slide(1)}
              aria-label="Следующий отзыв"
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/15 text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
            >
              →
            </button>
          </div>
        </div>

        <ul
          ref={scrollerRef}
          className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:thin]"
        >
          {[1, 2, 3, 4].map((num) => (
            <li key={num} className="w-[82vw] max-w-[340px] shrink-0 snap-start">
              <article className="flex min-h-[340px] flex-col rounded-[20px] border border-[var(--ink)]/10 bg-[var(--surface)] p-6">
                <p className="label text-[var(--aegean)]">Скриншот переписки · 0{num}</p>
                <p className="mt-5 text-[20px] font-medium leading-[1.3] text-[var(--ink)]">
                  Реальный отзыв клиента — ждём скриншоты от Натальи
                </p>
                <div aria-hidden className="mt-6 space-y-3">
                  <div className="h-3 w-5/6 rounded-full bg-[var(--ink)]/8" />
                  <div className="h-3 w-full rounded-full bg-[var(--ink)]/8" />
                  <div className="h-3 w-2/3 rounded-full bg-[var(--ink)]/8" />
                </div>
                <p className="mt-auto pt-6 text-[13px] leading-[1.5] text-[var(--ink-soft)]">
                  Разместим оригинальные скриншоты сообщений из Telegram / MAX с согласия туристов.
                </p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
