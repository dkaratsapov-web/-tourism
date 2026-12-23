"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { asset, openLeadDialog } from "@/lib/site";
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
 * — На ПК (≥ 1024px, без reduced-motion): кинематографичная 2-фазная скролл-сцена (CSS sticky, 60 fps):
 *   Фаза 1: полноэкранный широкоформатный портрет у моря + крупная цитата справа.
 *   Фаза 2: при скролле фон плавно уходит, портрет сворачивается в вертикальную журнальную раму слева,
 *   а справа каскадом вылетают рассказ от первого лица, 4 показателя-буллета и кнопка «Обсудить путешествие».
 * — На мобильных (< 1024px) и при prefers-reduced-motion: чистая вертикальная постановка по ТЗ.
 */
export function AboutNatalia() {
  const desktopRoot = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = desktopRoot.current;
    if (reduced || !el) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const q = gsap.utils.selector(el);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });

      // Фаза 1 → 2 (0.08 – 0.34): полноэкранная цитата и градиент мягко улетают вверх
      tl.to(
        q("[data-natalia-hero-quote]"),
        { autoAlpha: 0, y: -36, duration: 0.24, ease: "power2.in" },
        0.08,
      ).to(
        q("[data-natalia-hero-scrim]"),
        { opacity: 0, duration: 0.28, ease: "power2.inOut" },
        0.12,
      );

      // Фаза 2 (0.14 – 0.54): полноэкранное фото «отлетает» и сворачивается в левую портретную раму вокруг Наталии
      tl.fromTo(
        q("[data-natalia-frame]"),
        { clipPath: "inset(0% 0% 0% 0% round 0px)" },
        { clipPath: "inset(11.5% 56% 7.5% 4.5% round 28px)", duration: 0.44, ease: "power3.inOut" },
        0.14,
      )
        .fromTo(
          q("[data-natalia-img]"),
          { scale: 1.07 },
          { scale: 1, duration: 0.48, ease: "power2.out" },
          0.14,
        )
        .fromTo(
          q("[data-natalia-card-badge]"),
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" },
          0.46,
        );

      // Справа вылетают заголовок, рассказ, 4 показателя-буллета и кнопка
      tl.fromTo(
        q("[data-natalia-story-block]"),
        { autoAlpha: 0, x: 34 },
        { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.06, ease: "expo.out" },
        0.38,
      )
        .fromTo(
          q("[data-natalia-metric]"),
          { autoAlpha: 0, y: 24, scale: 0.96 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.26, stagger: 0.055, ease: "expo.out" },
          0.54,
        )
        .fromTo(
          q("[data-natalia-cta]"),
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.22, ease: "expo.out" },
          0.7,
        )
        // Небольшая пауза в конце для комфортного чтения перед уходом к «Направлениям»
        .to({}, { duration: 0.22 });
    });

    return () => mm.revert();
  }, [reduced]);

  return (
    <section id="natalia" aria-labelledby="natalia-title" className="relative bg-white">
      {/* === ДЕСКТОПНАЯ КИНЕМАТОГРАФИЧНАЯ СЦЕНА (≥ 1024px, без reduced-motion) === */}
      {!reduced && (
        <div ref={desktopRoot} className="relative hidden h-[230svh] lg:block">
          <div className="sticky top-0 h-svh overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f7fafd_55%,#ffffff_100%)]">
            {/* Слой 1: широкоформатное фото на весь экран → при скролле сжимается в левую вертикальную раму */}
            <div
              data-natalia-frame
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#0c1b33]"
              style={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                data-natalia-img
                src={asset("/media/w/founder-wide-cinema.webp")}
                alt="Наталия, основательница туристического агентства Fashion Tours, на террасе у моря"
                width={1600}
                height={900}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-[32%_20%]"
              />

              {/* Мягкое затемнение справа под стартовую полноэкранную цитату (исчезает при скролле) */}
              <div
                data-natalia-hero-scrim
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,22,41,0.12)_0%,rgba(10,22,41,0.22)_42%,rgba(10,22,41,0.68)_100%)]"
              />

              {/* Постоянный деликатный нижний градиент для подписи внутри портретной рамы */}
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0a1629]/75 via-[#0a1629]/25 to-transparent"
              />
            </div>

            {/* Компактная подпись внизу левой портретной рамы (появляется после сворачивания фона) */}
            <div
              data-natalia-card-badge
              className="invisible pointer-events-none absolute bottom-[10%] left-[6.2%] z-20 w-[36%] max-w-[460px]"
            >
              <div className="rounded-[18px] border border-white/22 bg-[#0c1b33]/68 px-5 py-3.5 text-white backdrop-blur-md">
                <p className="text-[14.5px] font-medium leading-[1.4] text-white">
                  «Я подбираю туры так, как выбрала бы для себя и своих близких».
                </p>
                <p className="mt-1.5 text-[12px] font-medium text-[#e6c18a]">
                  Наталия, основательница Fashion Tours
                </p>
              </div>
            </div>

            {/* Слой 2: стартовая полноэкранная цитата справа поверх моря (улетает при скролле) */}
            <div
              data-natalia-hero-quote
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-end px-[var(--gutter)] pt-[var(--header-h)]"
            >
              <div className="mx-auto grid w-full max-w-[1520px] grid-cols-12">
                <div className="col-span-6 col-start-7 flex flex-col items-start text-left text-white">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#f3d4a0] uppercase backdrop-blur-md">
                    <span className="size-1.5 rounded-full bg-[#f3d4a0]" />
                    Почему Fashion Tours?
                  </span>
                  <blockquote className="display mt-5 text-[clamp(2rem,3.3vw,3.35rem)] leading-[1.12] text-white drop-shadow-[0_8px_32px_rgba(10,22,41,0.45)]">
                    «Я подбираю туры так, как выбрала бы для себя и своих близких»
                  </blockquote>
                  <p className="mt-5 text-[15px] font-medium tracking-[0.02em] text-white/90">
                    Наталия · основательница Fashion Tours
                  </p>
                  <p className="mt-6 flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.16em] text-white/75 uppercase">
                    <span>Листайте дальше — история и опыт</span>
                    <span aria-hidden>↓</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Слой 3: правая колонка с рассказом, 4 показателями-буллетами и кнопкой (вылетает при скролле) */}
            <div className="relative z-20 flex h-full items-center px-[var(--gutter)] pt-[calc(var(--header-h)+12px)] pb-8">
              <div className="mx-auto grid w-full max-w-[1520px] grid-cols-12 items-center">
                <div className="col-span-6 col-start-7 pl-4 xl:pl-8">
                  <div data-natalia-story-block className="invisible">
                    <p className="label text-[var(--aegean)]">ПОЧЕМУ FASHION TOURS?</p>
                    <h2
                      id="natalia-title"
                      className="display mt-2 text-[clamp(2rem,3.4vw,3.25rem)] leading-[1.06] text-[var(--ink)]"
                    >
                      Давайте знакомиться
                    </h2>
                    <p className="mt-3.5 text-[16.5px] font-semibold leading-[1.48] tracking-[-0.01em] text-[var(--ink)] xl:text-[18px]">
                      Меня зовут Наталия. Я основательница туристического агентства Fashion Tours. Вместе со своей командой я организую путешествия по всему миру.
                    </p>
                  </div>

                  <div
                    data-natalia-story-block
                    className="invisible mt-3.5 space-y-2.5 text-[14.5px] leading-[1.58] text-[var(--ink-soft)] xl:text-[15.5px]"
                  >
                    {STORY_PARAGRAPHS.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>

                  {/* 4 показателя-буллета, вылетающих каскадом */}
                  <dl className="mt-5 grid grid-cols-2 gap-2.5 xl:grid-cols-4 xl:gap-3">
                    {METRICS.map((m) => (
                      <div
                        key={m.label}
                        data-natalia-metric
                        className="invisible rounded-[16px] border border-[var(--ink)]/10 bg-white/95 px-3.5 py-3 shadow-[0_14px_30px_-22px_rgba(15,30,54,0.22)]"
                      >
                        <dt className="text-[clamp(1.2rem,1.65vw,1.55rem)] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-[var(--ink)]">
                          {m.value}
                        </dt>
                        <dd className="mt-1 text-[12px] leading-snug text-[var(--ink-soft)]">
                          {m.label}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div data-natalia-cta className="invisible mt-5">
                    <button
                      type="button"
                      onClick={() => openLeadDialog()}
                      className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[14.5px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.35)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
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
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === МОБИЛЬНАЯ ВЕРСИЯ (< 1024px) И REDUCED-MOTION (чистая вертикальная постановка по ТЗ) === */}
      <div
        className={`relative isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f7fafd_52%,#ffffff_100%)] px-[var(--gutter)] py-16 md:py-24 ${
          reduced ? "block" : "lg:hidden"
        }`}
      >
        <div className="mx-auto max-w-[1520px]">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6">
            {/* Заголовки + представление */}
            <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
              <p className="label text-[var(--aegean)]">ПОЧЕМУ FASHION TOURS?</p>
              <Lines
                id={reduced ? "natalia-title" : undefined}
                className="display mt-3 max-w-[16ch] text-[clamp(2.1rem,4.2vw,3.65rem)] text-[var(--ink)]"
                lines={["Давайте знакомиться"]}
              />
              <p className="mt-5 text-[17.5px] font-semibold leading-[1.52] tracking-[-0.01em] text-[var(--ink)] md:text-[20px]">
                Меня зовут Наталия. Я основательница туристического агентства Fashion Tours. Вместе со своей командой я организую путешествия по всему миру.
              </p>
            </div>

            {/* Портрет с цитатой и подписью */}
            <div className="lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <Photo
                id="founder-preview"
                alt="Наталия, основательница туристического агентства Fashion Tours"
                sizes="(min-width: 1024px) 42vw, 96vw"
                pos="50% 18%"
                reveal="photo"
                className="aspect-[3/4] w-full rounded-[28px] bg-[var(--surface)] shadow-[0_28px_64px_-28px_rgba(15,30,54,0.26)] ring-1 ring-[var(--ink)]/10"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#0f1e36]/82 via-[#0f1e36]/34 to-transparent"
                />
                <blockquote className="absolute inset-x-4 bottom-4 z-10 rounded-[18px] border border-white/20 bg-[#0f1e36]/62 p-4 text-white backdrop-blur-md">
                  <p className="text-[15px] font-medium leading-[1.45] text-white">
                    «Я подбираю туры так, как выбрала бы для себя и своих близких».
                  </p>
                  <footer className="mt-2 text-[12px] font-medium text-white/80">
                    Наталия, основательница Fashion Tours
                  </footer>
                </blockquote>
              </Photo>
            </div>

            {/* Три абзаца рассказа */}
            <div className="space-y-4 text-[16px] leading-[1.64] text-[var(--ink-soft)] lg:col-span-7 lg:col-start-6 lg:row-start-2">
              {STORY_PARAGRAPHS.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          {/* 4 показателя 2×2 на телефоне / 1 ряд на ПК */}
          <dl className="mt-10 grid grid-cols-2 gap-4 border-y border-[var(--ink)]/12 py-7 md:grid-cols-4 md:gap-8">
            {METRICS.map((m) => (
              <div key={m.label} className="flex flex-col">
                <dt className="text-[clamp(1.6rem,2.9vw,2.5rem)] font-light leading-[1.08] tracking-[-0.03em] tabular-nums text-[var(--ink)]">
                  {m.value}
                </dt>
                <dd className="mt-1.5 text-[14px] leading-snug text-[var(--ink-soft)]">
                  {m.label}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-9 flex justify-start md:justify-center">
            <button
              type="button"
              onClick={() => openLeadDialog()}
              className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[15px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.35)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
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
      </div>
    </section>
  );
}
