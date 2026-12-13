"use client";

import { useRef } from "react";
import { Lines } from "@/components/ui/Type";

const POSTERS = ["hotel-1", "hotel-2", "hotel-3", "hotel-4"] as const;
const LETTERS = [
  { num: "01", badge: "TG" },
  { num: "02", badge: "MAX" },
  { num: "03", badge: "TG" },
  { num: "04", badge: "MAX" },
] as const;

/**
 * Ступенчатая 4-колоночная мозаика 9:16 под живые видеообзоры отелей Натальи.
 */
export function HotelReviews() {
  return (
    <section id="obzory" aria-labelledby="obzory-title" className="bg-[var(--surface)] px-[var(--gutter)] py-24 md:py-32">
      <div className="mx-auto max-w-[1520px]">
        <div>
          <Lines
            id="obzory-title"
            className="display max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
            lines={["Отели без фотошопа:", "обзоры от Натальи"]}
          />
          <p data-reveal="fade" className="mt-4 max-w-[36rem] text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[17px]">
            Короткие видео прямо с территории: какой вход в море, как выглядят номера вживую и что реально подают в ресторане.
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-2 items-start gap-4 md:grid-cols-4 md:gap-6">
          {POSTERS.map((tone, i) => (
            <li key={tone} className={i % 2 === 1 ? "mt-5 md:mt-12" : ""}>
              <div
                role="img"
                aria-label={`Плейсхолдер: видеообзор отеля 0${i + 1} (уточняется у Натальи)`}
                data-reveal="photo"
                className="photo group relative aspect-[9/16] w-full overflow-hidden rounded-[22px] bg-[var(--ink)]"
              >
                <div className="photo-mask">
                  <div className={`photo-in tone-${tone}`} data-photo-in="" />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,30,54,0.06)_0%,rgba(15,30,54,0.18)_48%,rgba(15,30,54,0.74)_100%)]"
                  />

                  <span
                    aria-hidden
                    className="liquid-glass-dark absolute left-1/2 top-[44%] z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white transition-transform duration-300 ease-[var(--ease-expo)] group-hover:scale-105 md:size-16"
                  >
                    <svg viewBox="0 0 16 16" width="17" height="17" fill="currentColor" className="translate-x-[1px] drop-shadow-[0_2px_6px_rgba(15,30,54,0.45)]">
                      <path d="M5 3.2v9.6L13 8z" />
                    </svg>
                  </span>

                  <div className="absolute inset-x-4 bottom-4 z-10 text-white md:inset-x-5 md:bottom-5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/80">
                      Видеообзор 0{i + 1} · готовим к публикации
                    </p>
                    <p className="mt-1 text-[13px] font-medium leading-[1.35] text-white">
                      Слот под живой обзор отеля от Натальи
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Горизонтальный слайдер iOS-карточек переписок в технике Double-Bezel (без выдуманных цитат).
 */
export function Letters() {
  const scrollerRef = useRef<HTMLUListElement>(null);

  const slide = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 380), behavior: "smooth" });
  };

  return (
    <section id="otzyvy" aria-labelledby="reviews-title" className="bg-white px-[var(--gutter)] py-24 md:py-32">
      <div className="mx-auto max-w-[1520px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Lines
            id="reviews-title"
            className="display max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
            lines={["Живые переписки", "после возвращения"]}
          />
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
          {LETTERS.map(({ num, badge }) => (
            <li key={num} className="w-[82vw] max-w-[340px] shrink-0 snap-start">
              {/* Double-Bezel: внешняя оболочка + внутренний экран чата */}
              <article className="rounded-[28px] bg-[var(--surface)] p-2.5 ring-1 ring-[var(--ink)]/6">
                <div className="flex min-h-[360px] flex-col rounded-[21px] bg-white p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_28px_-18px_rgba(15,30,54,0.14)]">
                  <header className="flex items-center justify-between border-b border-[var(--ink)]/8 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-7 min-w-7 place-items-center rounded-full bg-[var(--ink)] px-2 text-[10px] font-semibold tracking-[0.06em] text-white">
                        {badge}
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold text-[var(--ink)]">Отзыв · {num}</p>
                        <p className="text-[11px] text-[var(--ink-soft)]">Слот под скриншот</p>
                      </div>
                    </div>
                  </header>

                  <div className="mt-4 flex flex-col gap-3">
                    <div className="max-w-[90%] rounded-[18px] rounded-bl-[6px] bg-[var(--surface)] px-4 py-3 text-[13.5px] leading-[1.5] text-[var(--ink)]">
                      Слот под оригинальный скриншот переписки из Telegram или MAX. Ждём материалы от Натальи.
                    </div>
                    <div className="ml-auto max-w-[84%] rounded-[18px] rounded-br-[6px] bg-[var(--aegean)] px-4 py-3 text-[13.5px] leading-[1.5] text-white">
                      Никаких придуманных текстов: здесь будут только реальные сообщения клиентов.
                    </div>
                  </div>

                  <div className="mt-auto pt-5">
                    <p className="rounded-full bg-[var(--surface)] px-3.5 py-2 text-center text-[12px] font-medium text-[var(--ink-soft)]">
                      Telegram / MAX · публикуем с согласия
                    </p>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
