"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Photo } from "@/components/ui/Media";
import { openLeadDialog } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Полноэкранный эмоциональный визуальный акцент с рамкой-видоискателем,
 * лёгким GSAP scrub-масштабом кадра (1.08 → 1) и парящим liquid-glass-dark блоком.
 */
export function VisualBreak() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (reduced || !el) return;

    const ctx = gsap.context(() => {
      const target = el.querySelector<HTMLElement>("[data-photo-in]");
      if (!target) return;

      gsap.fromTo(
        target,
        { scale: 1.08 },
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
    }, root);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={root}
      aria-label="Сопровождение под ключ"
      className="relative isolate flex min-h-[82svh] items-center overflow-hidden bg-[var(--ink)] px-[var(--gutter)] py-16 text-white md:py-24"
    >
      <Photo
        id="story-terrace"
        mobileId="story-terrace-m"
        alt="Атмосферный кадр: солнечная терраса с видом на море"
        sizes="100vw"
        pos="58% 55%"
        posMobile="50% 55%"
        reveal="none"
        className="absolute! inset-0 -z-20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,30,54,0.35)_0%,rgba(15,30,54,0.5)_55%,rgba(15,30,54,0.72)_100%)] md:bg-[linear-gradient(90deg,rgba(15,30,54,0.68)_0%,rgba(15,30,54,0.38)_55%,rgba(15,30,54,0.28)_100%)]"
      />

      <div className="mx-auto w-full max-w-[1520px] rounded-[24px] border border-white/18 p-6 sm:p-8 md:rounded-[30px] md:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/18 pb-5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/80">
          <span>Разница с агрегаторами</span>
          <span className="hidden md:inline text-white/70">Проверка отелей · Полная цена · Защита в поездке</span>
        </div>

        <div className="mt-10 grid items-end gap-8 md:mt-16 md:grid-cols-12 md:gap-0">
          <div className="md:col-span-7 md:border-r md:border-white/18 md:pr-10">
            <h2 className="display max-w-[15ch] text-[clamp(2.1rem,4.5vw,4.1rem)] text-white">
              Агрегатор продаёт картинку. Мы отвечаем за всё после посадки
            </h2>
          </div>

          <div className="md:col-span-5 md:pl-10">
            <div className="liquid-glass-dark rounded-[24px] p-6 md:p-8">
              <p className="text-[16px] leading-[1.6] text-white/95 md:text-[17px]">
                В поиске цена «от» часто вырастает из-за багажа, топлива и трансфера, а при отмене рейса отвечает чат-бот. Мы сразу считаем итог и подключаемся руками в любой спорной ситуации.
              </p>
              <button
                type="button"
                onClick={() => openLeadDialog()}
                className="group mt-6 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-white pl-6 pr-2 text-[14px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--sky)] active:scale-[0.98]"
              >
                <span>Обсудить поездку</span>
                <span
                  aria-hidden
                  className="grid size-8 place-items-center rounded-full bg-[var(--ink)] text-white transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5"
                >
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
