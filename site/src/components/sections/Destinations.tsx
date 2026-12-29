"use client";

import { useState } from "react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { Photo, Picture } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { DESTINATIONS, asset, openLeadDialog } from "@/lib/site";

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
      openLeadDialog({
        destination,
        country: destination.chip,
        topic: destination.city,
        sourceBlock: "08. Направления",
        sourceButton: destination.city,
      });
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
          lines={["Куда лететь в ваши даты?"]}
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
            <h3 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[clamp(1.9rem,2.8vw,2.5rem)] font-medium leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
              <span>Наша любимая</span>
              <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
                <span>{turkey.city}</span>
                <CountryFlag code={turkey.code} className="h-[18px] w-[27px]" />
              </span>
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

            {/* Живая авторская цитата Наталии с реальным кадром утреннего кофе над бухтой Турции */}
            <figure className="mt-4 flex items-start gap-3.5 rounded-[18px] border border-[var(--ink)]/10 bg-[var(--surface)] px-3.5 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- локальный квадратный ретина-портрет 240x240 с учётом basePath */}
              <img
                src={asset("/media/w/founder-avatar-turkey-240.webp")}
                alt="Наталия, основательница Fashion Tours, с утренним кофе на террасе над бухтой в Турции"
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
                className="mt-0.5 size-12 shrink-0 rounded-[13px] object-cover ring-1 ring-[var(--ink)]/12"
              />
              <div className="min-w-0">
                <blockquote className="text-[12.5px] leading-[1.45] text-[var(--ink)]">
                  «Я 3 года жила в Турции, лично изучила её побережья, пляжи и нюансы отельной базы — подскажу, где вам будет по-настоящему комфортно»
                </blockquote>
                <figcaption className="mt-1 text-[11.5px] font-medium text-[var(--aegean)]">
                  Наталия · основательница Fashion Tours
                </figcaption>
              </div>
            </figure>

            <button
              type="button"
              onClick={() =>
                openLeadDialog({
                  destination: turkey,
                  country: turkey.chip,
                  topic: turkey.city,
                  sourceBlock: "08. Направления",
                  sourceButton: "Подобрать поездку в Турцию",
                })
              }
              className="group mt-5 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[14px] font-medium text-white transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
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

        {/* Зона Б: интерактивный индекс 7 направлений мира (жёсткая высота на ПК — 0 скачков при наведении) */}
        <div className="mt-16 grid items-stretch gap-8 lg:mt-20 lg:h-[696px] lg:grid-cols-12 lg:gap-10">
          <ul className="lg:col-span-7 lg:flex lg:h-full lg:flex-col">
            {others.map((d, i) => {
              const isDesktopActive = safeIdx === i;
              const isMobileOpen = activeIdx === i;

              return (
                <li
                  key={d.code}
                  className="border-t border-[var(--ink)]/12 last:border-b lg:flex lg:flex-1 lg:flex-col lg:justify-center"
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIdx(i)}
                    onFocus={() => setActiveIdx(i)}
                    onClick={() => handleRowClick(i, d)}
                    aria-expanded={isMobileOpen}
                    className="group flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left md:py-4 lg:h-full"
                  >
                    <span className="flex min-w-0 items-center gap-4 md:gap-6">
                      <span className="w-7 shrink-0 text-[12px] font-medium tracking-[0.08em] tabular-nums text-[var(--ink-soft)]">
                        {d.code}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`flex items-center gap-2.5 text-[20px] font-medium leading-tight tracking-[-0.02em] text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] sm:text-[23px] lg:text-[25px] ${
                            isDesktopActive ? "lg:translate-x-2" : "group-hover:translate-x-2"
                          }`}
                        >
                          <span className="truncate">{d.city}</span>
                          <CountryFlag code={d.code} />
                        </span>
                        <span
                          className={`mt-1 hidden truncate text-[12.5px] text-[var(--ink-soft)] transition-transform duration-300 ease-[var(--ease-expo)] lg:block ${
                            isDesktopActive ? "lg:translate-x-2" : "group-hover:translate-x-2"
                          }`}
                        >
                          {d.season} · ✈ {d.flight} · {d.nights}
                        </span>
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
                          onClick={() =>
                            openLeadDialog({
                              destination: d,
                              country: d.chip,
                              topic: d.city,
                              sourceBlock: "08. Направления",
                              sourceButton: "Подобрать тур",
                            })
                          }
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

          {/* Карточка справа на ПК: жёсткая высота h-full = 696px + min-h-0, 0 скачков при переключении стран */}
          <div className="hidden lg:col-span-5 lg:flex lg:h-full lg:min-h-0 lg:flex-col">
            <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[26px] border border-[var(--ink)]/10 bg-white shadow-[0_24px_56px_-26px_rgba(15,30,54,0.2)]">
              {/* Верхняя зона: 100% чистое фото курорта фиксированной высоты */}
              <div className="relative h-[244px] w-full shrink-0 overflow-hidden bg-[var(--surface)]">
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

                <div className="pointer-events-none absolute inset-x-3.5 top-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0f1e36]/80 px-3.5 py-1.5 text-[12px] font-medium text-white shadow-[0_6px_18px_-6px_rgba(15,30,54,0.45)] backdrop-blur-md">
                    ✈ {activeDest.flight} · {activeDest.nights}
                  </span>
                  <span className="rounded-full bg-white/95 px-3.5 py-1.5 text-[12.5px] font-semibold tabular-nums text-[var(--ink)] shadow-[0_6px_18px_-6px_rgba(15,30,54,0.28)]">
                    {activeDest.price}
                  </span>
                </div>
              </div>

              {/* Нижняя зона: контрастное описание тура на чистом белом фоне */}
              <div className="flex min-h-0 flex-1 flex-col justify-between p-5 xl:p-6">
                <div className="min-h-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[var(--aegean)]">
                      {activeDest.season}
                    </span>
                    <span className="shrink-0 rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--ink-soft)]">
                      {activeDest.meal}
                    </span>
                  </div>

                  <h3 className="mt-2 flex items-center gap-2.5 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink)]">
                    <span className="truncate">{activeDest.city}</span>
                    <CountryFlag code={activeDest.code} />
                  </h3>
                  <p className="mt-1 truncate text-[12.5px] font-medium text-[var(--ink-soft)]">{activeDest.resorts}</p>

                  <p className="mt-2.5 line-clamp-3 min-h-[65px] text-[14px] leading-[1.55] text-[var(--ink-soft)]">
                    {activeDest.text}
                  </p>

                  <ul className="mt-3.5 space-y-1.5 border-t border-[var(--ink)]/10 pt-3 text-[13px] leading-[1.46] text-[var(--ink)]">
                    {activeDest.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--aegean)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex shrink-0 items-center justify-between gap-4 border-t border-[var(--ink)]/10 pt-3.5">
                  <span className="min-w-0 flex-1 line-clamp-2 text-[12.5px] leading-[1.4] text-[var(--ink-soft)]">
                    Подойдёт: <strong className="font-medium text-[var(--ink)]">{activeDest.audience}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openLeadDialog({
                        destination: activeDest,
                        country: activeDest.chip,
                        topic: activeDest.city,
                        sourceBlock: "08. Направления",
                        sourceButton: "Подобрать тур",
                      })
                    }
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
                  >
                    Подобрать тур
                    <span aria-hidden>→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Блок 09 · Индивидуальный расчёт: компактная строка с кнопкой «Обсудить маршрут» */}
        <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[26px] border border-[var(--ink)]/10 bg-[var(--surface)] px-6 py-6 sm:flex-row sm:items-center sm:px-8 sm:py-7 md:mt-16">
          <div className="max-w-[44rem]">
            <h3 className="text-[20px] font-semibold leading-[1.24] tracking-[-0.02em] text-[var(--ink)] md:text-[23px]">
              Нужна другая страна или сложный маршрут?
            </h3>
            <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[var(--ink-soft)] md:text-[15px]">
              Соберём комбинированный маршрут, стыковки, виллы или поездку в любую точку мира — расскажите о задаче, а расчёт и варианты подготовим мы.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openLeadDialog({
                topic: "Сложный маршрут",
                sourceBlock: "09. Индивидуальный расчёт",
                sourceButton: "Обсудить маршрут",
              })
            }
            className="group inline-flex h-12 shrink-0 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[14px] font-medium text-white transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
          >
            <span>Обсудить маршрут</span>
            <span
              aria-hidden
              className="grid size-8 place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
