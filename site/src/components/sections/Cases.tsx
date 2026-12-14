"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { asset } from "@/lib/media";
import { openLeadDialog } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    n: "01",
    label: "Ситуация в порту",
    badge: "Форс-мажор",
    image: "/media/w/case-step-01.webp",
    alt: "Круизный лайнер у пирса в Дубае в сумерках на фоне небоскрёбов",
    accent: "from-[#7db8e8]/70 to-white/90",
    text: "Туристы прилетели в Дубай и заселились на лайнер. Из-за обострения обстановки в Персидском заливе корабль остался в порту, маршрут сорвался, а с обратными вылетами возникли сбои.",
  },
  {
    n: "02",
    label: "Что сделали мы",
    badge: "Личное участие",
    image: "/media/w/case-step-02.webp",
    alt: "Вечерняя работа личного турагента: документы, телефон и тёплый свет лампы",
    accent: "from-[#e6c18a]/85 to-white/95",
    text: "Вместо переписки с чат-ботом подключилась Наталья. Она вела прямые переговоры с туроператором, координировала изменения по обратному вылету и собрала пакет документов на перерасчёт.",
  },
  {
    n: "03",
    label: "Результат",
    badge: "Возврат и компенсация",
    image: "/media/w/case-step-03.webp",
    alt: "Золотой рассвет в панорамном зале ожидания аэропорта перед вылетом домой",
    accent: "from-[#f0c77a]/90 to-[#a9cdeb]",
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
 * Секция «Кейс в Дубае»: журнальная 3-кадровая кинораскадровка (сумерки → ночная работа → рассвет)
 * с атмосферными иллюстрациями Higgsfield, плавной GSAP-анимацией и блоком типовых задач.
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
          { scale: 1.09 },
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

      const cards = el.querySelectorAll<HTMLElement>("[data-case-card]");
      if (cards.length) {
        gsap.fromTo(
          cards,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.14,
            ease: "expo.out",
            scrollTrigger: {
              trigger: el,
              start: "top 66%",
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
      className="relative isolate overflow-hidden bg-[#0a1629] px-[var(--gutter)] py-20 text-white md:py-28"
    >
      {/* Фоновая панорама порта Дубая с деликатным затемнением */}
      <Photo
        id="case-dubai-cruise"
        alt="Лайнеры и суда в порту Дубая на фоне небоскрёбов"
        sizes="100vw"
        pos="50% 56%"
        reveal="none"
        className="absolute! inset-0 -z-30 opacity-40"
        data={{ "data-dubai-bg": "" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_85%_60%_at_75%_18%,rgba(230,193,138,0.14)_0%,transparent_60%),linear-gradient(180deg,rgba(9,20,38,0.88)_0%,rgba(10,22,41,0.78)_48%,rgba(8,17,32,0.96)_100%)]"
      />

      {/* Тонкая векторная графика маршрута */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-55"
          fill="none"
        >
          <path
            d="M -60 540 Q 420 200 840 330 T 1520 150"
            stroke="rgba(169, 205, 235, 0.22)"
            strokeWidth="1.2"
            strokeDasharray="6 10"
            className="animate-route-flow"
          />
        </svg>
      </div>

      <div className="mx-auto max-w-[1520px]">
        {/* Верхняя редакционная строка */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/14 pb-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[11.5px] font-semibold tracking-[0.06em] text-[var(--ink)] uppercase">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brick)] opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-[var(--brick)]" />
              </span>
              Реальный кейс · ОАЭ, Дубай
            </span>
            <span className="text-[12px] font-medium tracking-[0.08em] text-[#e6c18a] uppercase">
              25.2°N · 55.3°E · Персидский залив
            </span>
          </div>

          <span className="text-[11.5px] font-medium tracking-[0.1em] text-white/65 uppercase">
            Агрегатор продаёт картинку · Мы отвечаем за всё после посадки
          </span>
        </div>

        {/* Заголовок + акцентный лид */}
        <div className="mt-8 grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Lines
              id="cases-title"
              className="display max-w-[20ch] text-[clamp(2.05rem,4.1vw,3.65rem)] text-white"
              lines={["Круиз из Дубая не вышел в море —", "мы добились возврата и компенсации"]}
            />
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15.5px] leading-[1.62] text-white/84 md:text-[16.5px]">
              Подобрать отель по фото может каждый, но при отмене рейса или срыве маршрута в агрегаторе отвечает чат-бот. Ценность личного агента видна, когда нужно не ошибиться на 350 000 ₽ или вернуть деньги в реальном форс-мажоре.
            </p>
          </div>
        </div>

        {/* 3-кадровая журнальная кинораскадровка кейса с иллюстрациями Higgsfield */}
        <ol className="mt-10 grid gap-5 lg:mt-12 lg:grid-cols-3 lg:gap-6">
          {STEPS.map((step, i) => {
            const isActive = activeStep === i;
            return (
              <li
                key={step.n}
                data-case-card
                onMouseEnter={() => setActiveStep(i)}
                onClick={() => setActiveStep(i)}
                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-[24px] border transition-all duration-500 ease-[var(--ease-expo)] ${
                  isActive
                    ? "border-white/35 bg-white/[0.11] shadow-[0_28px_70px_-28px_rgba(0,0,0,0.75)] backdrop-blur-md -translate-y-1.5"
                    : "border-white/12 bg-white/[0.05] backdrop-blur-sm hover:border-white/25 hover:bg-white/[0.08]"
                }`}
              >
                {/* Кинематографичный кадр сверху */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0e1e36]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset(step.image)}
                    alt={step.alt}
                    width={960}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] ${
                      isActive ? "scale-[1.05]" : "scale-100 group-hover:scale-[1.03]"
                    }`}
                  />
                  {/* Мягкий кинематографичный градиент снизу кадра для связки с текстом */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,22,41,0.22)_0%,transparent_42%,rgba(10,22,41,0.76)_100%)]"
                  />

                  {/* Верхние стеклянные бейджи этапа прямо поверх кадра */}
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11.5px] font-semibold tabular-nums backdrop-blur-md transition-colors duration-300 ${
                        isActive
                          ? "bg-white text-[var(--ink)] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45)]"
                          : "border border-white/25 bg-[#0a1629]/60 text-white"
                      }`}
                    >
                      <span>{step.n}</span>
                    </span>

                    <span className="rounded-full border border-white/20 bg-[#0a1629]/55 px-3 py-1 text-[11px] font-medium tracking-[0.04em] text-white/95 backdrop-blur-md">
                      {step.badge}
                    </span>
                  </div>

                  {/* Название этапа у нижнего края кадра */}
                  <div className="absolute inset-x-5 bottom-3.5">
                    <h3 className="text-[19px] font-medium tracking-[-0.01em] text-white md:text-[21px]">
                      {step.label}
                    </h3>
                  </div>
                </div>

                {/* Редакционный текст под кадром */}
                <div className="flex flex-1 flex-col justify-between p-5 md:p-6">
                  <p className="text-[14.8px] leading-[1.62] text-white/88 md:text-[15.5px]">
                    {step.text}
                  </p>

                  {/* Индикатор активного этапа */}
                  <div className="mt-5 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full origin-left rounded-full bg-gradient-to-r ${step.accent} transition-transform duration-500 ease-[var(--ease-expo)] ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Нижняя полоса: 2 типовые задачи + CTA */}
        <div className="mt-8 grid items-center gap-5 rounded-[22px] border border-white/12 bg-white/[0.04] p-5 backdrop-blur-sm sm:p-6 lg:mt-10 lg:grid-cols-12 lg:gap-6 lg:p-7">
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {UPCOMING_CASES.map((item) => (
              <article key={item.tag} className="border-l border-[#e6c18a]/40 pl-4">
                <p className="text-[11px] font-semibold tracking-[0.08em] text-[#e6c18a] uppercase">
                  {item.tag}
                </p>
                <h3 className="mt-1.5 text-[15px] font-medium leading-snug text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.52] text-white/72">{item.desc}</p>
              </article>
            ))}
          </div>

          <div className="flex flex-col items-start gap-2 lg:col-span-4 lg:items-end">
            <button
              type="button"
              onClick={() => openLeadDialog()}
              className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-white pl-6 pr-2 text-[14.5px] font-medium text-[var(--ink)] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.5)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[#e6c18a] active:scale-[0.98]"
            >
              <span>Обсудить вашу поездку</span>
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-full bg-[var(--ink)] text-white transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5"
              >
                →
              </span>
            </button>
            <p className="text-[12px] text-white/62 lg:text-right">
              Честный расчёт полной цены и поддержка до возвращения домой
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
