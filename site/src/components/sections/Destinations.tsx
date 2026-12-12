"use client";

import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { DESTINATIONS, openLeadDialog } from "@/lib/site";

/**
 * Ключевые направления по всему миру с ориентиром бюджета «от … ₽ на двоих».
 * Чистый белый фон, сочные карточки, быстрый переход к подбору по клику.
 */
export function Destinations() {
  return (
    <section id="napravleniya" aria-labelledby="dest-title" className="bg-white px-[var(--gutter)] py-20 md:py-28">
      <div className="mx-auto max-w-[1220px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-[var(--aegean)]">География</p>
            <Lines
              id="dest-title"
              className="display mt-3 text-[clamp(2.1rem,4.4vw,3.9rem)] text-[var(--ink)]"
              lines={["Ключевые направления", "по всему миру"]}
            />
          </div>
          <p className="max-w-[26rem] text-[16px] leading-[1.6] text-[var(--ink-soft)]">
            Подбираем отдых под ваш бюджет и сезон — от популярных курортов с прямыми перелётами до редких индивидуальных маршрутов.
          </p>
        </div>

        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((d, i) => (
            <li
              key={d.code}
              data-reveal="fade"
              style={{ transitionDelay: `${(i % 4) * 60}ms` }}
              className="group flex flex-col overflow-hidden rounded-[20px] border border-[var(--ink)]/10 bg-white transition-shadow duration-300 hover:shadow-[0_20px_44px_-24px_rgba(15,30,54,0.22)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface)]">
                <Photo
                  id={d.image}
                  alt={`Атмосферный кадр: ${d.city}`}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  reveal="none"
                  className="h-full w-full transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                />
                {d.featured ? (
                  <span className="absolute left-3 top-3 rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-[var(--ink)] uppercase backdrop-blur-sm">
                    Особая экспертиза
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-[12px] font-medium text-[var(--aegean)]">{d.season}</p>
                <h3 className="mt-1.5 text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink)]">{d.city}</h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[var(--ink-soft)]">{d.text}</p>

                <div className="mt-auto pt-5">
                  <p className="text-[15px] font-semibold text-[var(--ink)]">{d.price}</p>
                  <p className="mt-0.5 text-[12px] text-[var(--ink-soft)]">ориентир бюджета</p>
                  <button
                    type="button"
                    onClick={() => openLeadDialog(d)}
                    className="mt-4 flex h-11 w-full cursor-pointer items-center justify-between rounded-full border border-[var(--ink)]/15 px-4 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
                  >
                    Подобрать тур
                    <span aria-hidden>→</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-[var(--surface)] px-6 py-5">
          <p className="text-[15px] leading-[1.55] text-[var(--ink-soft)]">
            <strong className="font-medium text-[var(--ink)]">Нужна другая страна?</strong> Организуем поездки на Кубу, в Мексику, на Гавайи, в Европу или соберём комбинированный маршрут из нескольких городов и отелей.
          </p>
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
          >
            Обсудить запрос
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
