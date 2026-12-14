"use client";

import { useState } from "react";
import { Photo, Picture } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { DESTINATIONS, openLeadDialog } from "@/lib/site";

/**
 * Секция 8 направлений:
 * Зона А — крупный флагман «Турция» (особая экспертиза),
 * Зона Б — интерактивный индекс 7 направлений мира со sticky-превью на ПК и аккордеоном на телефоне.
 */
export function Destinations() {
  const [turkey, ...others] = DESTINATIONS;
  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = activeIdx >= 0 ? activeIdx : 0;
  const activeDest = others[safeIdx];

  const handleRowClick = (index: number, destination: (typeof others)[number]) => {
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches) {
      openLeadDialog(destination);
      return;
    }
    setActiveIdx((cur) => (cur === index ? -1 : index));
  };

  return (
    <section id="napravleniya" aria-labelledby="dest-title" className="bg-white px-[var(--gutter)] py-24 md:py-32">
      <div className="mx-auto max-w-[1520px]">
        <Lines
          id="dest-title"
          className="display max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
          lines={["Куда лететь в ваши даты", "и на что смотреть в отеле"]}
        />

        {/* Зона А: флагманская экспертиза — Турция */}
        <div className="mt-12 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Photo
              id={turkey.image}
              alt={`Атмосферный кадр: ${turkey.city}`}
              sizes="(min-width: 1024px) 66vw, 100vw"
              reveal="photo"
              className="aspect-[16/10] w-full rounded-[28px] bg-[var(--surface)] lg:aspect-auto lg:h-[480px]"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0f1e36]/40 via-[#0f1e36]/10 to-transparent"
              />
              <span className="liquid-glass absolute left-4 top-4 z-10 rounded-full px-4 py-2 text-[12px] font-medium tracking-[0.04em] text-[var(--ink)] md:left-6 md:top-6">
                Личная экспертиза · {turkey.city}
              </span>
              <span className="liquid-glass-dark absolute bottom-4 right-4 z-10 rounded-full px-5 py-2.5 text-[14px] font-medium tabular-nums text-white md:bottom-6 md:right-6">
                {turkey.price}
              </span>
            </Photo>
          </div>

          <div data-reveal="fade" className="lg:col-span-4 lg:pl-4">
            <h3 className="text-[clamp(1.9rem,2.8vw,2.5rem)] font-medium leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
              {turkey.city}
            </h3>
            <p className="mt-2 text-[14px] font-medium text-[var(--aegean)]">
              {turkey.season} · ✈ {turkey.flight} · {turkey.nights}
            </p>
            <p className="mt-3.5 text-[15.5px] leading-[1.6] text-[var(--ink-soft)]">{turkey.text}</p>
            <ul className="mt-4 space-y-2 border-t border-[var(--ink)]/10 pt-4 text-[14px] leading-[1.5] text-[var(--ink-soft)]">
              {turkey.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--aegean)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3.5 text-[13px] text-[var(--ink-soft)]">
              <strong className="font-medium text-[var(--ink)]">Курорты:</strong> {turkey.resorts}
            </p>
            <button
              type="button"
              onClick={() => openLeadDialog(turkey)}
              className="group mt-6 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[14px] font-medium text-white transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
            >
              <span>Подобрать поездку в Турцию</span>
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5"
              >
                →
              </span>
            </button>
          </div>
        </div>

        {/* Зона Б: интерактивный индекс 7 направлений мира */}
        <div className="mt-16 grid items-start gap-10 lg:mt-20 lg:grid-cols-12">
          <ul className="lg:col-span-7">
            {others.map((d, i) => {
              const isDesktopActive = safeIdx === i;
              const isMobileOpen = activeIdx === i;

              return (
                <li key={d.code} className="border-t border-[var(--ink)]/12 last:border-b">
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIdx(i)}
                    onFocus={() => setActiveIdx(i)}
                    onClick={() => handleRowClick(i, d)}
                    aria-expanded={isMobileOpen}
                    className="group flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left md:py-5"
                  >
                    <span className="flex min-w-0 items-baseline gap-4 md:gap-6">
                      <span className="w-7 shrink-0 text-[12px] font-medium tracking-[0.08em] tabular-nums text-[var(--ink-soft)]">
                        {d.code}
                      </span>
                      <span
                        className={`truncate text-[20px] font-medium tracking-[-0.02em] text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] sm:text-[23px] lg:text-[26px] ${
                          isDesktopActive ? "lg:translate-x-2" : "group-hover:translate-x-2"
                        }`}
                      >
                        {d.city}
                      </span>
                    </span>

                    <span className="flex shrink-0 items-center gap-3 md:gap-5">
                      <span
                        className={`text-[13px] font-medium tabular-nums transition-colors sm:text-[15px] ${
                          isDesktopActive ? "lg:text-[var(--ink)]" : "text-[var(--ink-soft)]"
                        } text-[var(--ink-soft)]`}
                      >
                        {d.price}
                      </span>
                      <span
                        aria-hidden
                        className={`grid size-10 shrink-0 place-items-center rounded-full border transition-all duration-300 ease-[var(--ease-expo)] ${
                          isDesktopActive
                            ? "lg:border-[var(--ink)] lg:bg-[var(--ink)] lg:text-white"
                            : "border-[var(--ink)]/15 text-[var(--ink)] group-hover:border-[var(--ink)] group-hover:bg-[var(--ink)] group-hover:text-white"
                        } ${isMobileOpen ? "max-lg:border-[var(--ink)] max-lg:bg-[var(--ink)] max-lg:text-white max-lg:rotate-90" : "border-[var(--ink)]/15 text-[var(--ink)]"}`}
                      >
                        →
                      </span>
                    </span>
                  </button>

                  {/* Раскрытие карточки внутри строки на мобильных устройствах (< lg) */}
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-expo)] lg:hidden ${
                      isMobileOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-6 pt-1">
                        <Photo
                          id={d.image}
                          alt={`Атмосферный кадр: ${d.city}`}
                          sizes="100vw"
                          reveal="none"
                          className="aspect-[16/10] w-full rounded-[16px] bg-[var(--surface)]"
                        />
                        <p className="mt-4 text-[13px] font-medium text-[var(--aegean)]">
                          {d.season} · ✈ {d.flight} · {d.nights}
                        </p>
                        <p className="mt-1.5 text-[15px] leading-[1.55] text-[var(--ink-soft)]">{d.text}</p>
                        <ul className="mt-3 space-y-1.5 text-[13.5px] leading-[1.5] text-[var(--ink-soft)]">
                          {d.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--aegean)]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-3 text-[12.5px] text-[var(--ink-soft)]">
                          <strong className="font-medium text-[var(--ink)]">Курорты:</strong> {d.resorts}
                        </p>
                        <button
                          type="button"
                          onClick={() => openLeadDialog(d)}
                          className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
                        >
                          Подобрать тур
                          <span aria-hidden>→</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Sticky-фрейм справа на ПК с подробным описанием тура */}
          <div className="hidden lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:col-span-5 lg:block">
            <div className="relative min-h-[590px] overflow-hidden rounded-[26px] bg-[var(--surface)] shadow-[0_24px_56px_-26px_rgba(15,30,54,0.28)]">
              {others.map((d, i) => {
                const isActive = safeIdx === i;
                return (
                  <div
                    key={d.code}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-[var(--ease-expo)] ${
                      isActive ? "z-10 scale-100 opacity-100" : "pointer-events-none z-0 scale-[1.04] opacity-0"
                    }`}
                  >
                    <Picture
                      id={d.image}
                      alt={`Атмосферный кадр: ${d.city}`}
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      className="block h-full w-full"
                    />
                  </div>
                );
              })}

              {/* Верхняя строка бейджей: перелёт, длительность и ориентир цены */}
              <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2">
                <span className="liquid-glass-dark rounded-full px-3.5 py-1.5 text-[12px] font-medium text-white">
                  ✈ {activeDest.flight} · {activeDest.nights}
                </span>
                <span className="liquid-glass rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold tabular-nums text-[var(--ink)]">
                  {activeDest.price}
                </span>
              </div>

              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[72%] bg-gradient-to-t from-[#0b182c]/92 via-[#0f1e36]/55 to-transparent"
              />

              <div className="liquid-glass-dark absolute inset-x-4 bottom-4 z-20 rounded-[20px] p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-medium uppercase tracking-[0.08em] text-white/80">
                  <span>{activeDest.season}</span>
                  <span>{activeDest.meal}</span>
                </div>

                <h3 className="mt-2 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-white">
                  {activeDest.city}
                </h3>
                <p className="mt-1 text-[12.5px] text-white/75">{activeDest.resorts}</p>

                <p className="mt-2.5 text-[14px] leading-[1.52] text-white/95">{activeDest.text}</p>

                <ul className="mt-3 space-y-1.5 border-t border-white/14 pt-3 text-[13px] leading-[1.45] text-white/90">
                  {activeDest.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--sky)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/14 pt-3.5">
                  <span className="text-[12px] text-white/75">
                    Подойдёт: <strong className="font-medium text-white">{activeDest.audience}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => openLeadDialog(activeDest)}
                    className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--sky)]"
                  >
                    Подобрать тур
                    <span aria-hidden>→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Нижняя строка под списком без серой коробки */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ink)]/10 pt-6">
          <p className="max-w-[48rem] text-[15px] leading-[1.6] text-[var(--ink-soft)]">
            <strong className="font-medium text-[var(--ink)]">Нужна другая страна или сложный маршрут?</strong> Собираем поездки на Кубу, в Мексику, на Гавайи и в Европу, стыкуем несколько городов, отелей и перелётов под ваш бюджет.
          </p>
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="link-draw inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-[15px] font-medium text-[var(--ink)]"
          >
            Обсудить запрос
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
