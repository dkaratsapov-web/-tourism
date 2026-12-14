"use client";

import type { ReactNode } from "react";
import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";

interface FormatItem {
  n: string;
  title: string;
  text: string;
  icon: ReactNode;
}

const FORMATS: readonly FormatItem[] = [
  {
    n: "01",
    title: "С детьми и родителями",
    text: "Время трансфера из аэропорта, пологий песчаный вход без плит, тень у бассейна, детское меню и тихие корпуса.",
    icon: (
      <svg viewBox="0 0 28 28" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 14a9.5 9.5 0 0 1 19 0Z" fill="rgba(169,205,235,0.32)" />
        <path d="M14 4.5V22" />
        <path d="M14 4.5c-2.6 2.5-4 5.8-4 9.5" />
        <path d="M14 4.5c2.6 2.5 4 5.8 4 9.5" />
        <path d="M5 23.5c2.2-1.2 4.2-1.2 6.4 0 2.2 1.2 4.2 1.2 6.4 0 1.8-1 3.5-1.1 5.2-.3" />
      </svg>
    ),
  },
  {
    n: "02",
    title: "Поездка вдвоём",
    text: "Тихие бухты без детского шума, рестораны у воды и номера с реальным видом на море. Можно совместить город и пляж.",
    icon: (
      <svg viewBox="0 0 28 28" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="14" cy="11.5" r="4.5" fill="rgba(169,205,235,0.36)" />
        <path d="M14 4v1.5M21.5 11.5H23M5 11.5h1.5M19.3 6.2l1.1-1.1M7.6 6.2L6.5 5.1" />
        <path d="M4 18.5c2.5-1.4 4.8-1.4 7.2 0 2.4 1.4 4.8 1.4 7.2 0 2-1.1 3.9-1.2 5.6-.4" />
        <path d="M6.5 22.5c2-1 4-1 6 0s4 1 6 0 3.2-.8 4.5-.2" />
      </svg>
    ),
  },
  {
    n: "03",
    title: "Составной маршрут",
    text: "3 дня в Стамбуле + неделя на море или месяц на Кубе. Стыкуем перелёты, отели и внутренние переезды в один план.",
    icon: (
      <svg viewBox="0 0 28 28" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6.5" cy="20.5" r="2.75" fill="rgba(169,205,235,0.4)" />
        <circle cx="21.5" cy="7.5" r="2.75" fill="rgba(169,205,235,0.4)" />
        <path d="M8.8 18.8C11.5 11 16 16.5 19.2 9.4" strokeDasharray="2.5 2.5" />
        <path d="M16.5 7.2h2.8v2.8" />
      </svg>
    ),
  },
  {
    n: "04",
    title: "Активный отпуск",
    text: "Каппадокия, Стамбул, Азия и редкие маршруты для тех, кто не сидит в одном отеле. Адекватный темп, гиды и время на отдых.",
    icon: (
      <svg viewBox="0 0 28 28" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="14" cy="14" r="9.5" fill="rgba(169,205,235,0.22)" />
        <polygon points="17.8,10.2 15.6,15.6 10.2,17.8 12.4,12.4" fill="rgba(29,111,150,0.22)" />
        <circle cx="14" cy="14" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
] as const;

/**
 * Компактная секция форматов отдыха:
 * узкая горизонтальная полоса с 4 карточками, тонкими векторными иконками и краткими описаниями.
 */
export function Formats() {
  return (
    <section
      id="formaty"
      aria-labelledby="formats-title"
      className="border-y border-[var(--ink)]/8 bg-[var(--surface)] px-[var(--gutter)] py-14 md:py-18"
    >
      <div className="mx-auto max-w-[1520px]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <Lines
            id="formats-title"
            className="display max-w-[24ch] text-[clamp(1.75rem,3vw,2.65rem)] text-[var(--ink)]"
            lines={["Что мы проверяем под состав вашей поездки"]}
          />
          <p data-reveal="fade" className="max-w-[34rem] text-[15px] leading-[1.55] text-[var(--ink-soft)]">
            Один и тот же отель 5* отлично подходит паре и портит отпуск семье с коляской. Отбираем варианты по задачам, возрасту и логистике.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FORMATS.map((f, i) => (
            <button
              key={f.n}
              type="button"
              onClick={() => openLeadDialog()}
              data-reveal="fade"
              style={{ transitionDelay: `${i * 50}ms` }}
              className="group flex cursor-pointer flex-col justify-between rounded-[22px] border border-[var(--ink)]/10 bg-white p-5 text-left transition-all duration-300 ease-[var(--ease-expo)] hover:-translate-y-0.5 hover:border-[var(--aegean)]/40 hover:shadow-[0_16px_34px_-22px_rgba(15,30,54,0.22)]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-[14px] bg-[var(--surface)] text-[var(--aegean)] ring-1 ring-[var(--ink)]/8 transition-colors duration-300 group-hover:bg-[var(--ink)] group-hover:text-white">
                    {f.icon}
                  </span>
                  <span className="text-[12px] font-medium tracking-[0.08em] tabular-nums text-[var(--ink-soft)]/70">
                    {f.n}
                  </span>
                </div>

                <h3 className="mt-4 text-[17.5px] font-medium leading-snug tracking-[-0.02em] text-[var(--ink)]">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-[1.55] text-[var(--ink-soft)]">
                  {f.text}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--aegean)] transition-transform duration-300 group-hover:translate-x-0.5">
                Подобрать формат
                <span aria-hidden>→</span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ink)]/10 pt-4">
          <p className="text-[14px] leading-[1.55] text-[var(--ink-soft)]">
            Также собираем <strong className="font-medium text-[var(--ink)]">групповые и деловые поездки</strong> под запрос: единое бронирование перелётов, проживания и трансферов.
          </p>
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="link-draw inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 text-[14px] font-medium text-[var(--ink)]"
          >
            Обсудить задачу
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
