"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lines } from "@/components/ui/Type";
import { asset, openLeadDialog } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const STORIES = [
  {
    id: "turkey-trio",
    category: "Индивидуальный маршрут",
    title: "Три разные Турции за один отпуск",
    route: "Москва → Анталия → Каппадокия → Стамбул",
    image: "/media/format-cappadocia.webp",
    alt: "Терраса отеля над скалистой долиной Каппадокии и воздушные шары на рассвете",
    posClass: "object-[50%_50%]",
    paragraphs: [
      "Сначала — отдых у моря в Анталии, потом — скалистые долины Каппадокии, а в финале — шумный Стамбул.",
      "Наталия подобрала отели в Анталии и Каппадокии и спланировала перелёты по всему маршруту из Москвы.",
    ],
  },
  {
    id: "gulf-cruise",
    category: "Сопровождение",
    title: "Как мы помогли перенести круиз",
    route: "Персидский залив",
    image: "/media/w/case-step-01.webp",
    alt: "Круизный лайнер в порту Персидского залива на фоне вечерней панорамы города",
    posClass: "object-[38%_58%]",
    paragraphs: [
      "Мы забронировали для туристов недельный круиз и ещё семь ночей в отеле. Когда на лайнере ввели ограничения, Наталия оставалась с ними на связи.",
      "После возвращения туристы выбирали между возвратом денег и переносом круиза. Они захотели пройти тот же маршрут через год. Наталия переоформила бронь и получила подтверждение от круизной компании.",
    ],
  },
] as const;

/**
 * Блок 11 · Истории путешествий (#kejsy):
 * 2 карточки разных поездок рядом на одном экране (готово к добавлению 3-й истории).
 */
export function Cases() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (reduced || !el) return;

    const ctx = gsap.context(() => {
      const cards = el.querySelectorAll<HTMLElement>("[data-story-card]");
      if (cards.length) {
        gsap.fromTo(
          cards,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.14,
            ease: "expo.out",
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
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
      className="bg-[#f8f7f4] px-[var(--gutter)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1520px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-[var(--aegean)]">Истории путешествий</p>
            <Lines
              id="cases-title"
              className="display mt-2.5 text-[clamp(2rem,4vw,3.45rem)] text-[var(--ink)]"
              lines={["Путешествия с Fashion Tours"]}
            />
          </div>
        </div>

        {/* 2 истории рядом на широком экране (сетка легко расширяется до 3 колонок при добавлении 3-й истории) */}
        <div className="mt-10 grid gap-8 md:mt-12 md:grid-cols-2 md:gap-10">
          {STORIES.map((story) => (
            <article
              key={story.id}
              data-story-card
              className="group flex flex-col overflow-hidden rounded-[26px] border border-[var(--ink)]/10 bg-white shadow-[0_22px_54px_-32px_rgba(15,30,54,0.18)] transition-shadow duration-300 hover:shadow-[0_28px_64px_-28px_rgba(15,30,54,0.24)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(story.image)}
                  alt={story.alt}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04] ${story.posClass}`}
                />
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <p className="text-[11.5px] font-semibold tracking-[0.11em] text-[#9b6c39] uppercase">
                  {story.category}
                </p>
                <h3 className="mt-2.5 text-[24px] font-semibold leading-[1.18] tracking-[-0.025em] text-[var(--ink)] sm:text-[28px]">
                  {story.title}
                </h3>
                <p className="mt-2 text-[14px] font-medium text-[#9b6c39]">
                  {story.route}
                </p>

                <div className="mt-4 space-y-3 text-[15.5px] leading-[1.64] text-[var(--ink-soft)]">
                  {story.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Общая кнопка под историями */}
        <div className="mt-10 border-t border-[var(--ink)]/12 pt-8 md:mt-12">
          <button
            type="button"
            onClick={() =>
              openLeadDialog({
                sourceBlock: "11. Кейсы",
                sourceButton: "Обсудить свою поездку",
              })
            }
            className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[15px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.35)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
          >
            <span>Обсудить свою поездку</span>
            <span
              aria-hidden
              className="grid size-8 place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5"
            >
              ↗
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
