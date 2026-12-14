"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    n: "01",
    label: "Ситуация в порту",
    badge: "Форс-мажор",
    text: "Туристы прилетели в Дубай и заселились на лайнер. Из-за обострения обстановки в Персидском заливе корабль остался в порту, маршрут сорвался, а с обратными вылетами возникли сбои.",
  },
  {
    n: "02",
    label: "Что сделали мы",
    badge: "Личное участие",
    text: "Вместо переписки с чат-ботом подключилась Наталья. Она вела прямые переговоры с туроператором, координировала изменения по обратному вылету и собрала пакет документов на перерасчёт.",
  },
  {
    n: "03",
    label: "Результат",
    badge: "Возврат и компенсация",
    text: "Туристы благополучно вернулись домой, а туроператор согласовал возврат средств и компенсацию за несостоявшуюся часть круиза.",
  },
] as const;

const UPCOMING_CASES = [
  {
    tag: "Типовая задача 02 · Семья с детьми",
    title: "Бюджет до 400 000 ₽: сравнить Турцию, ОАЭ и Вьетнам под даты отпуска",
    desc: "Отсеиваем старые номера, неудобный заход в море и скрытые доплаты за трансфер. Семья получает 3–5 честных вариантов с итоговой ценой.",
  },
  {
    tag: "Типовая задача 03 · Сложный маршрут",
    title: "Стамбул + море + Каппадокия или 4 недели на Кубе под ключ",
    desc: "Когда обычный поиск не складывает перелёты, переезды и отели в один план. Берём стыковки, трансферы и проверку отелей на себя.",
  },
] as const;

/**
 * Объединённая секция «Разница с агрегаторами + Кейс в Дубае»:
 * полноэкранный фон Дубая с GSAP scrub-масштабом, живые векторные дуги,
 * интерактивная 3-шаговая хроника антикризисного кейса с анимированной осью прогресса.
 */
export function Cases() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    const el = root.current;
    if (reduced || !el) return;

    const ctx = gsap.context(() => {
      const bg = el.querySelector<HTMLElement>("[data-dubai-bg] [data-photo-in]");
      if (bg) {
        gsap.fromTo(
          bg,
          { scale: 1.1 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }

      const axis = el.querySelector<HTMLElement>("[data-case-axis]");
      if (axis) {
        gsap.fromTo(
          axis,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: {
              trigger: el,
              start: "top 68%",
              once: true,
            },
          },
        );
      }

      const cards = el.querySelectorAll<HTMLElement>("[data-case-card]");
      if (cards.length) {
        gsap.fromTo(
          cards,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.12,
            ease: "expo.out",
            scrollTrigger: {
              trigger: el,
              start: "top 64%",
              once: true,
            },
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={root}
      id="kejsy"
      aria-labelledby="cases-title"
      className="relative isolate overflow-hidden bg-[var(--ink)] px-[var(--gutter)] py-20 text-white md:py-28"
    >
      {/* Полноэкранный фон порта Дубая с лайнерами и плавным scrub-масштабом */}
      <Photo
        id="case-dubai-cruise"
        alt="Лайнеры и суда в порту Дубая на фоне небоскрёбов"
        sizes="100vw"
        pos="50% 56%"
        reveal="none"
        className="absolute! inset-0 -z-30"
        data={{ "data-dubai-bg": "" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(180deg,rgba(10,22,42,0.82)_0%,rgba(12,26,48,0.74)_45%,rgba(9,19,36,0.94)_100%)]"
      />

      {/* Деликатная анимированная векторная графика: орбиты и бегущая маршрутная дуга */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="animate-ambient-drift absolute -right-[10%] top-[6%] h-[46vw] w-[46vw] max-h-[560px] max-w-[560px] rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.22)_0%,rgba(29,111,150,0.08)_48%,transparent_72%)]" />
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-70"
          fill="none"
        >
          <g className="animate-orbit-slow origin-[1140px_220px]" stroke="rgba(169, 205, 235, 0.16)" strokeWidth="1">
            <circle cx="1140" cy="220" r="190" strokeDasharray="3 12" />
            <circle cx="1140" cy="220" r="300" strokeDasharray="1.5 14" />
          </g>
          <path
            d="M -40 520 Q 420 220 820 340 T 1500 180"
            stroke="rgba(169, 205, 235, 0.24)"
            strokeWidth="1.2"
            strokeDasharray="6 10"
            className="animate-route-flow"
          />
        </svg>
      </div>

      {/* Видоискатель-контейнер */}
      <div className="mx-auto max-w-[1520px] rounded-[26px] border border-white/16 bg-[#0c1b33]/35 p-6 shadow-[0_32px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur-[6px] sm:p-8 md:rounded-[32px] md:p-11">
        {/* Верхняя статус-строка */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/16 pb-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[11.5px] font-semibold tracking-[0.06em] text-[var(--ink)] uppercase">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brick)] opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-[var(--brick)]" />
              </span>
              Реальный кейс · ОАЭ, Дубай
            </span>
            <span className="text-[12px] font-medium tracking-[0.08em] text-[var(--sky)] uppercase">
              25.2°N · 55.3°E · Персидский залив
            </span>
          </div>

          <span className="text-[11.5px] font-medium tracking-[0.12em] text-white/70 uppercase">
            Агрегатор продаёт картинку · Мы отвечаем за всё после посадки
          </span>
        </div>

        {/* Заголовок + акцентный лид про разницу с агрегаторами и кейс в Дубае */}
        <div className="mt-8 grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Lines
              id="cases-title"
              className="display max-w-[20ch] text-[clamp(2rem,4vw,3.55rem)] text-white"
              lines={["Круиз из Дубая не вышел в море —", "мы добились возврата и компенсации"]}
            />
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15.5px] leading-[1.6] text-white/85 md:text-[16.5px]">
              Подобрать отель по фото может каждый, но при отмене рейса или срыве маршрута в агрегаторе отвечает чат-бот. Ценность личного агента видна, когда нужно не ошибиться на 350 000 ₽ или вернуть деньги в реальном форс-мажоре.
            </p>
          </div>
        </div>

        {/* Интерактивная 3-шаговая хроника кейса с анимированной горизонтальной осью */}
        <div className="relative mt-10 md:mt-12">
          {/* Соединительная ось на ПК */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-10 right-10 top-[29px] hidden h-px bg-white/16 lg:block"
          >
            <div
              data-case-axis
              className="h-full origin-left bg-gradient-to-r from-[var(--sky)]/50 via-[var(--sky)] to-white"
            />
          </div>

          <ol className="grid gap-4 lg:grid-cols-3 lg:gap-5">
            {STEPS.map((step, i) => {
              const isActive = activeStep === i;
              return (
                <li
                  key={step.n}
                  data-case-card
                  onMouseEnter={() => setActiveStep(i)}
                  onClick={() => setActiveStep(i)}
                  className={`group relative cursor-pointer rounded-[22px] border p-5 transition-all duration-500 ease-[var(--ease-expo)] md:p-6 ${
                    isActive
                      ? "border-[var(--sky)]/60 bg-white/[0.14] shadow-[0_24px_50px_-24px_rgba(169,205,235,0.45)] backdrop-blur-md -translate-y-1"
                      : "border-white/14 bg-white/[0.06] backdrop-blur-sm hover:border-white/30 hover:bg-white/[0.1]"
                  }`}
                >
                  {/* Верхняя строка узла таймлайна */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`grid size-8 place-items-center rounded-full text-[12px] font-semibold tabular-nums transition-colors duration-300 ${
                          isActive
                            ? "bg-white text-[var(--ink)] ring-4 ring-[var(--sky)]/35"
                            : "border border-white/30 bg-[#0f1e36]/80 text-white/85"
                        }`}
                      >
                        {step.n}
                      </span>
                      <span className="text-[12px] font-semibold tracking-[0.09em] text-[var(--sky)] uppercase">
                        {step.label}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                        isActive ? "bg-white/20 text-white" : "bg-white/8 text-white/65"
                      }`}
                    >
                      {step.badge}
                    </span>
                  </div>

                  <p className="mt-4 text-[15px] leading-[1.6] text-white/92 md:text-[15.5px]">
                    {step.text}
                  </p>

                  {/* Индикатор активного шага внизу карточки */}
                  <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r from-[var(--sky)] to-white transition-transform duration-500 ease-[var(--ease-expo)] origin-left ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Нижняя полоса: 2 типовые задачи + CTA */}
        <div className="mt-8 grid items-center gap-6 border-t border-white/16 pt-7 lg:grid-cols-12">
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {UPCOMING_CASES.map((item) => (
              <article key={item.tag} className="border-l border-white/22 pl-4">
                <p className="text-[11px] font-semibold tracking-[0.08em] text-[var(--sky)] uppercase">
                  {item.tag}
                </p>
                <h3 className="mt-1 text-[15px] font-medium leading-snug text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-[13px] leading-[1.5] text-white/70">{item.desc}</p>
              </article>
            ))}
          </div>

          <div className="flex flex-col items-start gap-2 lg:col-span-4 lg:items-end">
            <button
              type="button"
              onClick={() => openLeadDialog()}
              className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-white pl-6 pr-2 text-[14.5px] font-medium text-[var(--ink)] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.45)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--sky)] active:scale-[0.98]"
            >
              <span>Обсудить вашу поездку</span>
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-full bg-[var(--ink)] text-white transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5"
              >
                →
              </span>
            </button>
            <p className="text-[12px] text-white/65">
              Честный расчёт полной цены и поддержка до возвращения домой
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
