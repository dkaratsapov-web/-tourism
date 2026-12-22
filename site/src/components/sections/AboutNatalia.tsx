"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const STORY_PARAGRAPHS = [
  "Моя история началась в небе. Два года я работала бортпроводницей и летала по всей России. Именно там я научилась замечать мелочи, от которых зависит комфорт человека в путешествии.",
  "За эти годы я побывала в десятках стран, лично изучила множество курортов и отелей. Мне важно знать, как проходит ваш отдых, как вас встретили, понравился ли номер и оправдались ли ваши ожидания. Поэтому я остаюсь на связи с вами на протяжении всей поездки.",
  "Особое место в моём сердце занимает Турция. Я прожила там три года, изучила её побережья, отельную базу и с удовольствием открою для вас эту страну во всём её многообразии — от уютных бухт Эгейского моря до удивительных пещерных отелей Каппадокии.",
] as const;

const METRICS = [
  { value: "15 лет", label: "В туризме" },
  { value: "2 года", label: "Работы в авиации" },
  { value: "3 года", label: "Жизни в Турции" },
  { value: "Десятки стран", label: "Посетила лично" },
] as const;

/**
 * Блок 07 · Знакомство с основательницей:
 * на ПК — слева крупный портрет (40–45% ширины) с цитатой и подписью, справа рассказ от первого лица;
 * на телефоне — заголовки и представление → портрет с цитатой → рассказ → 4 показателя 2×2 → кнопка.
 */
export function AboutNatalia() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (reduced || !el) return;

    const ctx = gsap.context(() => {
      const items = el.querySelectorAll<HTMLElement>("[data-about-anim]");
      if (items.length) {
        gsap.fromTo(
          items,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 72%", once: true },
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
      className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f7fafd_52%,#ffffff_100%)] px-[var(--gutter)] py-20 md:py-28"
    >
      {/* Лёгкий премиальный анимированный фон */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="animate-ambient-drift absolute -left-[6%] top-[14%] h-[40vw] w-[40vw] max-h-[520px] max-w-[520px] rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.28)_0%,rgba(169,205,235,0.06)_50%,transparent_74%)]" />
        <div className="animate-ambient-drift-slow absolute -right-[6%] bottom-[12%] h-[38vw] w-[38vw] max-h-[500px] max-w-[500px] rounded-full bg-[radial-gradient(circle,rgba(29,111,150,0.14)_0%,rgba(169,205,235,0.08)_50%,transparent_74%)]" />
      </div>

      <div className="mx-auto max-w-[1520px]">
        {/* Основная композиция: на ПК — портрет слева (5/12 = ~42%), текст справа (7/12); на мобилке — заголовки + лид → портрет → рассказ */}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6 xl:gap-x-16">
          {/* Заголовки + выделенное представление (1-м на телефоне, справа сверху на ПК) */}
          <div data-about-anim className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <p className="label text-[var(--aegean)]">ПОЧЕМУ FASHION TOURS?</p>
            <Lines
              id="natalia-title"
              className="display mt-3 max-w-[16ch] text-[clamp(2.1rem,4.2vw,3.65rem)] text-[var(--ink)]"
              lines={["Давайте знакомиться"]}
            />
            <p className="mt-5 text-[18px] font-semibold leading-[1.52] tracking-[-0.01em] text-[var(--ink)] md:mt-6 md:text-[21px]">
              Меня зовут Наталия. Я основательница туристического агентства Fashion Tours. Вместе со своей командой я организую путешествия по всему миру.
            </p>
          </div>

          {/* Крупный портрет с цитатой и подписью внизу (2-м на телефоне, слева на 2 строки на ПК) */}
          <div data-about-anim className="lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <Photo
              id="founder-preview"
              alt="Наталия, основательница туристического агентства Fashion Tours"
              sizes="(min-width: 1024px) 42vw, 96vw"
              pos="50% 18%"
              reveal="photo"
              className="aspect-[3/4] w-full rounded-[28px] bg-[var(--surface)] shadow-[0_32px_72px_-28px_rgba(15,30,54,0.28)] ring-1 ring-[var(--ink)]/10 md:rounded-[32px]"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0f1e36]/82 via-[#0f1e36]/34 to-transparent"
              />
              <blockquote className="absolute inset-x-4 bottom-4 z-10 rounded-[20px] border border-white/20 bg-[#0f1e36]/62 p-4 text-white backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:p-5">
                <p className="text-[15.5px] font-medium leading-[1.45] text-white sm:text-[17px]">
                  «Я подбираю туры так, как выбрала бы для себя и своих близких».
                </p>
                <footer className="mt-2.5 text-[12.5px] font-medium tracking-[0.02em] text-white/80">
                  Наталия, основательница Fashion Tours
                </footer>
              </blockquote>
            </Photo>
          </div>

          {/* Три абзаца рассказа от первого лица (3-м на телефоне, справа под лидом на ПК) */}
          <div data-about-anim className="space-y-4 text-[16px] leading-[1.66] text-[var(--ink-soft)] md:space-y-5 md:text-[17px] lg:col-span-7 lg:col-start-6 lg:row-start-2">
            {STORY_PARAGRAPHS.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* 4 показателя под обеими колонками: 1 ряд на ПК, 2×2 на телефоне */}
        <dl
          data-about-anim
          className="mt-12 grid grid-cols-2 gap-4 border-y border-[var(--ink)]/12 py-8 md:mt-16 md:grid-cols-4 md:gap-8 md:py-10"
        >
          {METRICS.map((m) => (
            <div key={m.label} className="flex flex-col">
              <dt className="text-[clamp(1.65rem,2.9vw,2.65rem)] font-light leading-[1.08] tracking-[-0.03em] tabular-nums text-[var(--ink)]">
                {m.value}
              </dt>
              <dd className="mt-2 text-[14px] leading-snug text-[var(--ink-soft)] md:text-[15px]">
                {m.label}
              </dd>
            </div>
          ))}
        </dl>

        {/* Кнопка действия */}
        <div data-about-anim className="mt-10 flex justify-start md:mt-12 md:justify-center">
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="group inline-flex h-13 cursor-pointer items-center gap-3.5 rounded-full bg-[var(--ink)] pl-7 pr-2.5 text-[15px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.35)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
          >
            <span>Обсудить путешествие</span>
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
