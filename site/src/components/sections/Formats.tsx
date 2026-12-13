"use client";

import { useState } from "react";
import { Picture } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";

const FORMATS = [
  {
    n: "01",
    title: "С детьми и родителями",
    text: "Проверяем время трансфера от аэропорта, пологий песчаный вход без плит, тень у бассейна, детское меню и тихие корпуса вдали от вечерней анимации.",
    id: "format-family",
    alt: "Атмосферный кадр: семейный отдых у моря",
    pos: "48% 54%",
  },
  {
    n: "02",
    title: "Поездка вдвоём",
    text: "Отбираем отели без детского шума, тихие бухты, рестораны у воды и номера с реальным видом на море. При желании соединяем 2–3 дня в городе с неделей на пляже.",
    id: "format-coast",
    alt: "Атмосферный кадр: тихая бухта на побережье",
    pos: "30% 50%",
  },
  {
    n: "03",
    title: "Составной маршрут",
    text: "Когда поездку нельзя собрать в обычном поиске: 3 дня в Стамбуле + неделя на Эгейском море или месяц на Кубе. Стыкуем перелёты, отели и внутренние переезды в один план.",
    id: "format-route",
    alt: "Атмосферный кадр: живописная дорога вдоль побережья",
    pos: "65% 55%",
  },
  {
    n: "04",
    title: "Активный отпуск",
    text: "Каппадокия, Стамбул, Азия и редкие маршруты для тех, кто не готов сидеть в одном отеле. Закладываем адекватный темп переездов, гидов и время на отдых.",
    id: "format-cappadocia",
    alt: "Атмосферный кадр: воздушные шары над Каппадокией",
    pos: "50% 40%",
  },
] as const;

/**
 * Форматы отдыха:
 * на ПК — горизонтальный 4-панельный фото-аккордеон со стеклянной кнопкой,
 * на мобильных — безрамочные полнокадровые фото-карточки 4:4.5.
 */
export function Formats() {
  const [active, setActive] = useState(0);

  return (
    <section id="formaty" aria-labelledby="formats-title" className="bg-[var(--surface)] px-[var(--gutter)] py-24 md:py-32">
      <div className="mx-auto max-w-[1520px]">
        <div className="mx-auto max-w-[44rem] text-center">
          <Lines
            id="formats-title"
            className="display text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
            lines={["Что мы проверяем", "под состав вашей поездки"]}
          />
          <p data-reveal="fade" className="mt-4 text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[18px]">
            Один и тот же отель 5* отлично подходит паре и портит отпуск семье с коляской. Отбираем варианты по задачам, возрасту и логистике.
          </p>
        </div>

        {/* ПК: горизонтальный интерактивный фото-аккордеон */}
        <div className="mt-14 hidden h-[540px] gap-3.5 lg:flex">
          {FORMATS.map((f, i) => {
            const isActive = active === i;
            return (
              <article
                key={f.n}
                onMouseEnter={() => setActive(i)}
                className={`relative isolate overflow-hidden rounded-[24px] bg-[var(--ink)] transition-[flex-grow] duration-700 ease-[var(--ease-expo)] ${
                  isActive ? "flex-[2.9]" : "flex-[1]"
                }`}
              >
                <Picture
                  id={f.id}
                  alt={f.alt}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  pos={f.pos}
                  className="pointer-events-none absolute inset-0 -z-20"
                  imgClassName={`transition-[transform,filter] duration-700 ease-[var(--ease-expo)] ${
                    isActive ? "scale-[1.03] brightness-100" : "scale-100 brightness-[0.84]"
                  }`}
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,30,54,0.36)_0%,rgba(15,30,54,0.06)_38%,rgba(15,30,54,0.82)_100%)]"
                />

                {/* Кнопка активации панели (sibling по отношению к CTA внутри активной панели) */}
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  aria-label={`Выбрать формат: ${f.title}`}
                  aria-pressed={isActive}
                  className="absolute inset-0 z-10 cursor-pointer"
                />

                <div className="pointer-events-none relative flex h-full flex-col justify-between p-6 xl:p-7">
                  <span className="text-[clamp(2rem,3vw,2.75rem)] font-light leading-none tracking-[-0.04em] tabular-nums text-white/90">
                    {f.n}
                  </span>

                  {/* Компактный заголовок для неактивных узких панелей */}
                  <h3
                    aria-hidden={isActive}
                    className={`text-[17px] font-medium leading-[1.25] tracking-[-0.01em] text-white transition-opacity duration-300 ${
                      isActive ? "opacity-0" : "opacity-100 delay-150"
                    }`}
                  >
                    {f.title}
                  </h3>
                </div>

                {/* Фиксированная ширина контента активной панели предотвращает прыжки переноса строк при ресайзе */}
                <div
                  aria-hidden={!isActive}
                  className={`absolute bottom-7 left-7 z-20 w-[380px] xl:w-[440px] transition-[opacity,transform] duration-500 ease-[var(--ease-expo)] ${
                    isActive ? "translate-y-0 opacity-100 delay-150" : "pointer-events-none translate-y-4 opacity-0"
                  }`}
                >
                  <h3 className="text-[26px] font-medium leading-[1.15] tracking-[-0.02em] text-white xl:text-[28px]">
                    {f.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.55] text-white/90">{f.text}</p>
                  <button
                    type="button"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => openLeadDialog()}
                    className="liquid-glass-dark mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-[14px] font-medium text-white transition-transform duration-300 ease-[var(--ease-expo)] hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Подобрать формат
                    <span aria-hidden>→</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Мобильные и планшеты (< lg): чистые безрамочные фото-карточки */}
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:hidden">
          {FORMATS.map((f, i) => (
            <li
              key={f.n}
              data-reveal="fade"
              style={{ transitionDelay: `${i * 60}ms` }}
              className="relative isolate flex aspect-[4/4.5] flex-col justify-between overflow-hidden rounded-[22px] bg-[var(--ink)] p-6 text-white"
            >
              <Picture
                id={f.id}
                alt={f.alt}
                sizes="(min-width: 640px) 50vw, 100vw"
                pos={f.pos}
                className="pointer-events-none absolute inset-0 -z-20"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,30,54,0.34)_0%,rgba(15,30,54,0.08)_36%,rgba(15,30,54,0.84)_100%)]"
              />
              <span className="text-[32px] font-light leading-none tracking-[-0.04em] tabular-nums text-white/90">
                {f.n}
              </span>
              <div>
                <h3 className="text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-white">{f.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-white/90">{f.text}</p>
                <button
                  type="button"
                  onClick={() => openLeadDialog()}
                  className="liquid-glass-dark mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-[14px] font-medium text-white active:scale-[0.98]"
                >
                  Подобрать формат
                  <span aria-hidden>→</span>
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* Нижняя строка без коробки */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ink)]/10 pt-5">
          <p className="text-[15px] leading-[1.6] text-[var(--ink-soft)]">
            Также собираем <strong className="font-medium text-[var(--ink)]">групповые и деловые поездки</strong> под запрос: единое бронирование перелётов, проживания и трансферов.
          </p>
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="link-draw inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-[15px] font-medium text-[var(--ink)]"
          >
            Обсудить задачу
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
