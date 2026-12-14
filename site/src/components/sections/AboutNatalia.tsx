"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const LEFT_UTPS = [
  {
    num: "01",
    title: "Проверяем детали до оплаты",
    text: "Свежесть реновации корпусов, реальный вход в море, питание, стыковки рейсов и точное время дороги из аэропорта.",
  },
  {
    num: "02",
    title: "3–5 вариантов вместо каталога",
    text: "Честно показываем плюсы, минусы и полную стоимость с перелётом и трансфером — без скрытых доплат на месте.",
  },
] as const;

const RIGHT_UTPS = [
  {
    num: "03",
    title: "Личная экспертиза по Турции",
    text: "Наталья прожила в стране 4 года и бывает здесь до 120 дней в году: знает свежие корпуса, пляжи и людей на заселении.",
  },
  {
    num: "04",
    title: "Прямая связь, если планы сбились",
    text: "Не оставляем один на один с чат-ботом агрегатора — подключаемся руками при переносах рейсов, овербукинге и форс-мажорах.",
  },
] as const;

/**
 * О нас и основателе Наталье:
 * журнальная зеркальная композиция без шаблонных карточек —
 * портрет по центру, слева и справа крупная лёгкая типографика цифр и тонкие линейные УТП,
 * мягкая анимированная графика на фоне и плавный въезд колонок при скролле.
 */
export function AboutNatalia() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (reduced || !el) return;

    const ctx = gsap.context(() => {
      const leftItems = el.querySelectorAll<HTMLElement>("[data-about-left]");
      const rightItems = el.querySelectorAll<HTMLElement>("[data-about-right]");

      if (leftItems.length) {
        gsap.fromTo(
          leftItems,
          { x: -24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.12,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 68%", once: true },
          },
        );
      }

      if (rightItems.length) {
        gsap.fromTo(
          rightItems,
          { x: 24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.12,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 68%", once: true },
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={root}
      id="natalia"
      aria-labelledby="natalia-title"
      className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f7fafd_52%,#ffffff_100%)] px-[var(--gutter)] pb-24 pt-20 md:pb-32 md:pt-28"
    >
      {/* Лёгкий премиальный анимированный фон: небесные ореолы, орбиты и воздушные дуги */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="animate-ambient-drift absolute -left-[6%] top-[18%] h-[42vw] w-[42vw] max-h-[540px] max-w-[540px] rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.34)_0%,rgba(169,205,235,0.08)_50%,transparent_74%)]" />
        <div className="animate-ambient-drift-slow absolute -right-[6%] bottom-[10%] h-[40vw] w-[40vw] max-h-[520px] max-w-[520px] rounded-full bg-[radial-gradient(circle,rgba(29,111,150,0.16)_0%,rgba(169,205,235,0.09)_50%,transparent_74%)]" />

        <svg
          viewBox="0 0 1440 860"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          fill="none"
        >
          <g className="animate-orbit-slow origin-[720px_490px]" stroke="rgba(29, 111, 150, 0.18)" strokeWidth="1.1">
            <circle cx="720" cy="490" r="285" strokeDasharray="3 11" />
            <circle cx="720" cy="490" r="440" strokeDasharray="1.5 14" />
          </g>
          <g className="animate-orbit-reverse origin-[720px_490px]" stroke="rgba(15, 30, 54, 0.08)" strokeWidth="1">
            <circle cx="720" cy="490" r="360" strokeDasharray="7 16" />
          </g>
          <path
            d="M -60 630 Q 340 280 720 490 T 1500 280"
            stroke="rgba(29, 111, 150, 0.22)"
            strokeWidth="1.2"
            strokeDasharray="5 10"
            className="animate-route-flow"
          />
          <path
            d="M -50 300 Q 380 650 720 490 T 1490 640"
            stroke="rgba(15, 30, 54, 0.1)"
            strokeWidth="1"
            strokeDasharray="3 13"
            className="animate-route-flow"
            style={{ animationDuration: "24s", animationDirection: "reverse" }}
          />
        </svg>
      </div>

      <div className="mx-auto max-w-[1520px] border-t border-[var(--ink)]/12 pt-16 md:pt-20">
        {/* Оцентрованная редакционная шапка */}
        <div className="mx-auto max-w-[780px] text-center">
          <p className="label text-[var(--aegean)]">О нас и основателе</p>
          <Lines
            id="natalia-title"
            className="display mx-auto mt-3 max-w-[20ch] text-[clamp(2rem,4vw,3.5rem)] text-[var(--ink)]"
            lines={["Опыт, который страхует", "от плохих номеров"]}
          />
          <p data-reveal="fade" className="mx-auto mt-4 max-w-[40rem] text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[17.5px]">
            Агентство основала <strong className="font-medium text-[var(--ink)]">Наталья</strong> — в туризме около 15 лет.
            Мы работаем командой с ведущими туроператорами и прямыми партнёрами, и большинство клиентов приходят к нам по рекомендациям друзей.
          </p>
        </div>

        {/* Зеркальная журнальная 3-колоночная сетка: без коробок, с тонкой типографикой и крупными цифрами */}
        <div className="mt-14 grid items-stretch gap-10 md:mt-18 lg:grid-cols-12 lg:gap-8 xl:gap-12">
          {/* Левая колонка: крупный якорь «~15 лет» + 2 линейных УТП (выравнивание к портрету на ПК) */}
          <div className="order-2 flex flex-col justify-between gap-8 lg:order-1 lg:col-span-4 lg:py-4 lg:text-right">
            <div data-about-left className="border-b border-[var(--ink)]/14 pb-6">
              <p className="text-[clamp(2.6rem,4vw,3.9rem)] font-light leading-none tracking-[-0.04em] tabular-nums text-[var(--ink)]">
                ~15 лет
              </p>
              <p className="mt-2.5 text-[14.5px] leading-snug text-[var(--ink-soft)]">
                в туризме и прямом контакте с ведущими туроператорами и отелями
              </p>
            </div>

            <div className="space-y-7">
              {LEFT_UTPS.map((item) => (
                <article
                  key={item.num}
                  data-about-left
                  className="group border-b border-[var(--ink)]/12 pb-6 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 lg:justify-end">
                    <span className="text-[11.5px] font-semibold tracking-[0.14em] tabular-nums text-[var(--aegean)]">
                      {item.num}
                    </span>
                    <span
                      aria-hidden
                      className="h-px w-8 bg-[var(--aegean)]/45 transition-all duration-300 group-hover:w-12 group-hover:bg-[var(--aegean)]"
                    />
                  </div>
                  <h3 className="mt-2.5 text-[20px] font-medium leading-snug tracking-[-0.02em] text-[var(--ink)] md:text-[22px]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Центральная колонка: портрет по центру в тонкой светлой раме */}
          <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-4">
            <div className="relative w-full max-w-[440px]">
              {/* Деликатные горизонтальные засечки, связывающие портрет с боковыми колонками */}
              <span
                aria-hidden
                className="pointer-events-none absolute -left-6 top-1/2 hidden h-px w-6 bg-[var(--aegean)]/35 lg:block xl:-left-8 xl:w-8"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -right-6 top-1/2 hidden h-px w-6 bg-[var(--aegean)]/35 lg:block xl:-right-8 xl:w-8"
              />

              <Photo
                id="founder-preview"
                alt="Редакционный превью-портрет основателя Fashion Tours (заменить на реальное фото Натальи)"
                sizes="(min-width: 1024px) 32vw, 92vw"
                pos="50% 18%"
                reveal="photo"
                className="aspect-[3/4] w-full rounded-[30px] bg-[var(--surface)] shadow-[0_36px_80px_-30px_rgba(15,30,54,0.32)] ring-1 ring-[var(--ink)]/10"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0f1e36]/55 via-[#0f1e36]/15 to-transparent"
                />
                <span className="liquid-glass absolute left-4 top-4 z-10 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.03em] text-[var(--ink)]">
                  Превью · заменить на фото Натальи
                </span>
                <div className="liquid-glass absolute inset-x-4 bottom-4 z-10 rounded-[20px] p-4">
                  <p className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
                    Наталья · основатель Fashion Tours
                  </p>
                  <p className="mt-1 text-[13px] leading-[1.45] text-[var(--ink-soft)]">
                    Личный контроль подбора и поддержка клиентов в сложных ситуациях.
                  </p>
                </div>
              </Photo>
            </div>
          </div>

          {/* Правая колонка: зеркальные крупные цифры «4 года / до 120 дней» + 2 линейных УТП */}
          <div className="order-3 flex flex-col justify-between gap-8 lg:col-span-4 lg:py-4 lg:text-left">
            <dl
              data-about-right
              className="grid grid-cols-2 gap-6 border-b border-[var(--ink)]/14 pb-6"
            >
              <div>
                <dt className="text-[clamp(2.2rem,3.4vw,3.3rem)] font-light leading-none tracking-[-0.04em] tabular-nums text-[var(--ink)]">
                  4 года
                </dt>
                <dd className="mt-2.5 text-[14px] leading-snug text-[var(--ink-soft)]">
                  жизни в Турции
                </dd>
              </div>
              <div className="border-l border-[var(--ink)]/12 pl-6">
                <dt className="text-[clamp(2.2rem,3.4vw,3.3rem)] font-light leading-none tracking-[-0.04em] tabular-nums text-[var(--ink)]">
                  120 дн.
                </dt>
                <dd className="mt-2.5 text-[14px] leading-snug text-[var(--ink-soft)]">
                  в году в стране и отелях
                </dd>
              </div>
            </dl>

            <div className="space-y-7">
              {RIGHT_UTPS.map((item) => (
                <article
                  key={item.num}
                  data-about-right
                  className="group border-b border-[var(--ink)]/12 pb-6 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="h-px w-8 bg-[var(--aegean)]/45 transition-all duration-300 group-hover:w-12 group-hover:bg-[var(--aegean)]"
                    />
                    <span className="text-[11.5px] font-semibold tracking-[0.14em] tabular-nums text-[var(--aegean)]">
                      {item.num}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-[20px] font-medium leading-snug tracking-[-0.02em] text-[var(--ink)] md:text-[22px]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Оцентрованная кнопка действия */}
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[15px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.35)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
          >
            <span>Обсудить вашу поездку</span>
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
