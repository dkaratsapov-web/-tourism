"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Photo } from "@/components/ui/Media";
import { InteractiveWorldMap } from "@/components/ui/InteractiveWorldMap";
import { asset, MAX_URL, openLeadDialog, TELEGRAM_URL } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const PORTAL_WISPS = [
  { x: 34, y: 44, sprite: 0, fromX: -35, toX: -110, fromY: -46, toY: -72, start: 0.72, end: 1.4, peak: 0.58 },
  { x: 66, y: 58, sprite: 3, fromX: -60, toX: 18, fromY: -50, toY: -22, start: 0.78, end: 1.46, peak: 0.52 },
];

const CLOUDS = [
  { x: 16, y: 54, size: 46, sprite: 0, drift: -62, start: 1.95 },
  { x: 82, y: 62, size: 44, sprite: 1, drift: 58, start: 2.06 },
  { x: 48, y: 72, size: 40, sprite: 2, drift: -18, start: 2.2 },
  { x: 70, y: 46, size: 42, sprite: 3, drift: 44, start: 2.36 },
  { x: 32, y: 58, size: 50, sprite: 1, drift: -42, start: 2.54 },
];

/** Статичный первый экран для prefers-reduced-motion: оцентрованный контент, без скролл-пина. */
function StaticHero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[88svh] items-center justify-center overflow-hidden bg-[var(--ink)] px-[var(--gutter)] pb-16 pt-[calc(var(--header-h)+48px)] text-center text-white"
    >
      <Photo
        id="story-wing"
        alt="Вид из самолёта на крыло над облаками"
        sizes="100vw"
        pos="48% 54%"
        posMobile="34% 58%"
        reveal="none"
        className="absolute! inset-0 -z-20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,30,54,0.45)_0%,rgba(15,30,54,0.58)_55%,rgba(15,30,54,0.72)_100%)]"
      />
      <div className="mx-auto flex w-full max-w-[820px] flex-col items-center">
        <p className="label text-white/85">15 лет в туризме</p>
        <h1 id="hero-title" className="display mt-4 max-w-[16ch] text-[clamp(2.4rem,5.4vw,4.8rem)] text-white">
          Отпуск, о котором вы мечтали
        </h1>
        <p className="mt-5 max-w-[38rem] text-[17px] leading-[1.55] text-white/90 md:text-[19px]">
          Подберём 3–5 вариантов отдыха с учётом ваших пожеланий и бюджета — в Турции, ОАЭ, Египте, на Мальдивах, в странах Азии или в любой другой точке мира.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              openLeadDialog({
                sourceBlock: "Первый экран",
                sourceButton: "Подобрать поездку",
              })
            }
            className="inline-flex h-13 cursor-pointer items-center gap-2.5 rounded-full bg-white px-7 text-[15px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--sky)]"
          >
            Подобрать поездку
            <span aria-hidden>→</span>
          </button>
          <div className="flex items-center justify-center gap-2.5">
            <a href={TELEGRAM_URL} target="_blank" rel="noopener" className="inline-flex h-12 items-center rounded-full border border-white/35 bg-white/10 px-5 text-[14px] font-medium text-white backdrop-blur-sm hover:bg-white/20 sm:h-13">
              Telegram
            </a>
            <a href={MAX_URL} target="_blank" rel="noopener" className="inline-flex h-12 items-center rounded-full border border-white/35 bg-white/10 px-5 text-[14px] font-medium text-white backdrop-blur-sm hover:bg-white/20 sm:h-13">
              MAX
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Первый экран (облегчённый GPU-пайплайн без CSS mask-image и без гигантских box-shadow слоёв):
 * 0. Чистый белый экран с крупным логотипом Fashion Tours, кольцами-компасами и индикатором скролла.
 * 1. Логотип мягко растворяется на сплошном белом фоне → проявляется векторный вертикальный иллюминатор →
 *    шторка иллюминатора поднимается вверх → векторное окно физически расширяется за края экрана (0 лишнего VRAM).
 * 2. Пролёт сквозь лёгкие альфа-спрайты облаков → яркий берег моря → «шторка» вверх в чистый белый сайт.
 */
export function HeroFlight() {
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (reduced || !el) return;
    const mm = gsap.matchMedia();

    const build = (desktop: boolean) => {
      const q = gsap.utils.selector(el);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: desktop ? 0.5 : 0.32,
          invalidateOnRefresh: true,
        },
      });

      // Шаг 1 (0.00 – 0.30): логотип и кольца мягко уходят в расфокус, белый экран растворяется в салон частного джета.
      tl.to(q("[data-logo-meta]"), { opacity: 0, y: -18, duration: 0.18, ease: "power2.in" }, 0.01)
        .fromTo(
          q("[data-logo-mark]"),
          { scale: 1, filter: "blur(0px)", opacity: 1 },
          { scale: 1.24, filter: "blur(16px)", opacity: 0, duration: 0.24, ease: "power2.inOut" },
          0.02,
        )
        .fromTo(
          q("[data-compass-rings]"),
          { scale: 1, rotate: 0, opacity: 1 },
          { scale: 1.45, rotate: 16, opacity: 0, duration: 0.26, ease: "power2.inOut" },
          0.02,
        )
        .to(q("[data-logo-veil]"), { autoAlpha: 0, duration: 0.2, ease: "power2.inOut" }, 0.14)
        .set(q("[data-logo-foreground]"), { autoAlpha: 0 }, 0.32);

      // Шаг 2 (0.14 – 0.88): проявляется салон частного джета с закрытой шторкой, шторка плавно поднимается вверх, открывая крыло и небо.
      tl.fromTo(
        q("[data-cabin-wall]"),
        { scale: 0.96, autoAlpha: 0.72 },
        { scale: 1, autoAlpha: 1, duration: 0.22, ease: "power2.out" },
        0.14,
      )
        .fromTo(
          q("[data-window-shade]"),
          { yPercent: 0 },
          { yPercent: -104, duration: 0.48, ease: "power2.inOut" },
          0.28,
        )
        .fromTo(
          q("[data-window-glass]"),
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: "sine.out" },
          0.38,
        )
        .fromTo(
          q("[data-wing] [data-photo-in]"),
          { scale: 1.18 },
          { scale: 1.0, duration: 1.18, ease: "power2.out" },
          0.28,
        );

      // Шаг 3 (0.94 – 1.56): пауза на открытый иллюминатор, затем плавный наезд камеры (scale 1 → 2.85) и мягкое растворение салона в открытое небо.
      tl.to(
        q("[data-cabin-wall]"),
        { scale: desktop ? 2.85 : 2.55, duration: 0.62, ease: "power2.in" },
        0.94,
      )
        .to(q("[data-cabin-wall]"), { autoAlpha: 0, duration: 0.32, ease: "power2.inOut" }, 1.24);

      const wisps = q("[data-portal-wisp]");
      PORTAL_WISPS.forEach((w, i) => {
        const wisp = wisps[i];
        if (!wisp) return;
        const span = w.end - w.start;
        tl.fromTo(
          wisp,
          { scale: 0.5, xPercent: w.fromX, yPercent: w.fromY, opacity: 0 },
          { scale: desktop ? 1.75 : 1.45, xPercent: w.toX, yPercent: w.toY, duration: span, ease: "power1.out" },
          w.start + 0.16,
        )
          .to(wisp, { opacity: w.peak, duration: span * 0.36, ease: "sine.out" }, w.start + 0.16)
          .to(wisp, { opacity: 0, duration: span * 0.48, ease: "sine.in" }, w.start + 0.16 + span * 0.52);
      });

      // Проявление оцентрованного главного оффера в открытом небе
      tl.fromTo(
        q("[data-hero-intro]"),
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 0.42, ease: "expo.out" },
        1.34,
      );

      // Пауза на чтение оцентрованного заголовка (1.58 – 1.90), затем уход в полёт сквозь облака.
      tl.to(q("[data-hero-intro]"), { autoAlpha: 0, y: -28, duration: 0.38, ease: "power2.in" }, 1.9)
        .to(q("[data-wing] [data-photo-in]"), { scale: desktop ? 1.07 : 1.04, duration: 1.35, ease: "power1.inOut" }, 1.88)
        .fromTo(q("[data-flight-clouds]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "sine.inOut" }, 1.92);

      const cloudLayers = q("[data-cloud-layer]");
      CLOUDS.forEach(({ drift, start }, i) => {
        if (!desktop && (i === 1 || i === 3)) return;
        const end = Math.min(start + 1.05, 3.52);
        tl.fromTo(
          cloudLayers[i],
          { scale: 0.52, xPercent: -50, yPercent: -50 },
          { scale: desktop ? 1.65 : 1.38, xPercent: -50 + drift, yPercent: -18, duration: end - start, ease: "power1.in" },
          start,
        )
          .to(cloudLayers[i], { opacity: 0.9, duration: 0.2 }, start)
          .to(cloudLayers[i], { opacity: 0, duration: 0.26 }, end - 0.26);
      });

      // Промежуточная оцентрованная фраза в полёте
      tl.fromTo(q("[data-mid-caption]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 2.32)
        .to(q("[data-mid-caption]"), { autoAlpha: 0, y: -16, duration: 0.22, ease: "power2.in" }, 3.08);

      // Белый переход сквозь облако → яркий берег моря сверху (скрываем облака под белым)
      tl.to(q("[data-whiteout]"), { opacity: 1, duration: 0.38 }, 3.18)
        .to(q("[data-flight-clouds]"), { autoAlpha: 0, duration: 0.04 }, 3.52)
        .to(q("[data-sea]"), { opacity: 1, duration: 0.05 }, 3.52)
        .fromTo(q("[data-sea] [data-photo-in]"), { scale: 1.15 }, { scale: 1, duration: 1.25, ease: "power2.out" }, 3.54)
        .to(q("[data-whiteout]"), { opacity: 0, duration: 0.45 }, 3.64);

      // Оцентрованный заголовок над ярким побережьем
      tl.fromTo(q("[data-sea-caption]"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "expo.out" }, 3.84)
        .to(q("[data-sea-caption]"), { autoAlpha: 0, y: -24, duration: 0.25, ease: "power2.in" }, 4.58);

      // «Шторка» моря улетает вверх, открывая чистую белую типографическую сцену с выезжающей анимацией текста
      tl.set(q("[data-curtain]"), { pointerEvents: "auto" }, 4.7)
        .to(q("[data-curtain]"), { yPercent: -100, duration: 0.75, ease: "power3.inOut" }, 4.74)
        .set(q("[data-curtain]"), { pointerEvents: "none" }, 5.22)
        .fromTo(q("[data-after-curtain]"), { opacity: 0.45 }, { opacity: 1, duration: 0.45, ease: "power2.out" }, 4.82)
        .fromTo(
          q("[data-after-copy]"),
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: 0.58, ease: "expo.out" },
          4.86,
        )
        .to({}, { duration: 0.52 });

      tl.to(q("[data-progress]"), { scaleX: 1, duration: tl.duration() }, 0);
    };

    mm.add("(min-width: 900px)", () => build(true));
    mm.add("(max-width: 899px)", () => build(false));
    return () => mm.revert();
  }, [reduced]);

  if (reduced) return <StaticHero />;

  return (
    <>
      <section
        ref={root}
        aria-labelledby="hero-title"
        className="relative h-[420svh] bg-white md:h-[500svh]"
      >
        <div className="sticky top-0 h-svh overflow-hidden bg-white">
          {/* Чистый белый типографический экран под «шторкой» — максимум воздуха, карта вынесена самостоятельным блоком ниже */}
          <div
            data-after-curtain
            className="absolute inset-0 z-0 isolate flex flex-col items-center justify-center overflow-hidden bg-white px-[var(--gutter)] pt-[var(--header-h)] pb-20 text-center md:pb-28"
          >
            {/* Едва заметный верхний воздушный свет — сохраняет чистоту белого фона */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-[42%] bg-[radial-gradient(ellipse_70%_80%_at_50%_0%,rgba(169,205,235,0.14)_0%,rgba(255,255,255,0)_74%)]"
            />

            <div
              data-after-copy
              className="relative z-20 flex max-w-[840px] flex-col items-center will-change-transform"
            >
              <p className="label text-[var(--aegean)]">Зачем нужен личный турагент?</p>
              <h2 className="display mt-4 max-w-[20ch] text-[clamp(2rem,4.1vw,3.75rem)] leading-[1.06] text-[var(--ink)]">
                Десятки курортов, сотни отелей. Как выбрать лучшее?
              </h2>
              <p className="mt-5 max-w-[42rem] text-[15px] leading-[1.6] text-[var(--ink-soft)] md:text-[17px]">
                За 15 лет в туризме мы лично побывали в сотнях отелей, изучили тысячи отзывов гостей и знаем, куда наши туристы возвращаются из года в год.
              </p>
              <p className="mt-2.5 max-w-[42rem] text-[15px] font-semibold leading-[1.58] text-[var(--ink)] md:text-[17px]">
                Опираясь на этот опыт, мы подберём 3–5 лучших вариантов именно для вас — с учётом ваших пожеланий, дат и бюджета.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:mt-8">
                <button
                  type="button"
                  onClick={() =>
                    openLeadDialog({
                      sourceBlock: "06. После шторки",
                      sourceButton: "Подобрать поездку",
                    })
                  }
                  className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-[var(--ink)] px-7 text-[15px] font-medium text-white shadow-[0_14px_30px_-12px_rgba(15,30,54,0.35)] transition-colors hover:bg-[var(--aegean)]"
                >
                  Подобрать поездку
                  <span aria-hidden>→</span>
                </button>
                <a
                  href="#napravleniya"
                  className="inline-flex h-12 items-center rounded-full border border-[var(--ink)]/16 bg-white px-6 text-[15px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--surface)]"
                >
                  Смотреть направления ↓
                </a>
              </div>
            </div>
          </div>

        {/* Основная сцена: небо и море сзади, поверх — лёгкая векторная стена салона с вертикальным иллюминатором */}
        <div data-curtain className="absolute inset-0 z-10 isolate overflow-hidden bg-[var(--ink)]">
          {/* Слой неба с крылом самолёта */}
          <div className="absolute inset-0 z-0 overflow-hidden bg-[var(--ink)]">
            <Photo
              id="story-wing"
              alt="Крыло самолёта над облаками на рассвете"
              sizes="100vw"
              pos="48% 54%"
              posMobile="34% 58%"
              eager
              reveal="none"
              className="absolute! inset-0"
              data={{ "data-wing": "" }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(15,30,54,0.44)_0%,rgba(15,30,54,0.34)_55%,rgba(15,30,54,0.56)_100%)]"
            />
            {/* Два лёгких альфа-спрайта облаков при пролёте сквозь окно (без CSS mask-image!) */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              {PORTAL_WISPS.map((w, i) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  key={i}
                  data-portal-wisp
                  src={asset(`/media/w/cloud-sprite-${w.sprite}.webp`)}
                  alt=""
                  width={512}
                  height={512}
                  decoding="async"
                  className="pointer-events-none absolute aspect-square w-[min(46vw,540px)] max-w-none select-none opacity-0"
                  style={{ left: `${w.x}%`, top: `${w.y}%` }}
                />
              ))}
            </div>
          </div>

          {/* Летящие облака второго акта — готовые 512px WebP-спрайты с запечённой мягкой альфой (0 mask-image, 0 GPU OOM) */}
          <div aria-hidden data-flight-clouds className="pointer-events-none absolute inset-0 z-[12] overflow-hidden opacity-0">
            {CLOUDS.map(({ x, y, size, sprite, start }, i) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={start}
                data-cloud-layer
                src={asset(`/media/w/cloud-sprite-${sprite}.webp`)}
                alt=""
                width={512}
                height={512}
                decoding="async"
                className={`pointer-events-none absolute aspect-square max-w-none select-none opacity-0 ${i === 1 || i === 3 ? "hidden min-[900px]:block" : "block"}`}
                style={{ left: `${x}%`, top: `${y}%`, width: `min(${size}vw, 580px)` }}
              />
            ))}
          </div>

          {/* Слой яркого берега моря сверху (держим в DOM с opacity-0 вместо invisible, чтобы тайлы были прогреты) */}
          <div data-sea className="pointer-events-none absolute inset-0 z-[14] opacity-0">
            <Photo
              id="story-coast"
              mobileId="story-coast-m"
              alt="Яркое морское побережье с высоты"
              sizes="100vw"
              pos="50% 50%"
              posMobile="55% 60%"
              eager
              reveal="none"
              className="absolute! inset-0"
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,30,54,0.28)_0%,rgba(15,30,54,0.45)_55%,rgba(15,30,54,0.58)_100%)]" />
          </div>

          {/* Белая вспышка облака при смене кадра на море */}
          <div aria-hidden data-whiteout className="pointer-events-none absolute inset-0 z-[18] bg-white opacity-0" />

          {/* Фотореалистичный салон частного джета (Higgsfield, нативный HTML img) + синхронизированная шторка в единой 16:9-сцене */}
          <div
            data-cabin-wall
            aria-hidden
            style={{ transformOrigin: "49.5% 48.1%" }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
          >
            <div className="relative h-[max(100svh,calc(100vw*9/16))] w-[max(100vw,calc(100svh*16/9))] shrink-0">
              {/* Проём иллюминатора (точные проценты от 1600×900: x=596..988, y=102..764) со шторкой и бликом */}
              <div
                className="absolute overflow-hidden"
                style={{
                  left: "37.25%",
                  top: "11.33%",
                  width: "24.5%",
                  height: "73.56%",
                  borderRadius: "40% / 24%",
                }}
              >
                <div
                  data-window-glass
                  className="absolute inset-0 opacity-0"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(255,250,240,0.22) 0%, rgba(255,255,255,0.05) 38%, rgba(255,255,255,0) 64%)",
                  }}
                />
                <div
                  data-window-shade
                  className="absolute inset-0 flex flex-col items-center justify-end pb-[8%]"
                  style={{
                    background: "linear-gradient(180deg, #efe7dc 0%, #dfd3c3 72%, #ccbba5 100%)",
                  }}
                >
                  <div className="h-[2px] w-[34%] rounded-full bg-[#7a5e3a]/25" />
                  <div className="mt-2 h-2.5 w-[22%] rounded-full bg-[#94744a]/35" />
                </div>
              </div>

              {/* Фотореалистичная обшивка салона (RGBA WebP с прозрачным вырезом окна) поверх шторки */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset("/media/w/cabin-frame-1440.webp?v=hf3")}
                alt=""
                width={1600}
                height={900}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                className="relative z-10 h-full w-full select-none object-fill"
              />
            </div>
          </div>

          {/* Стартовый сплошной белый экран с лёгким премиальным гильоше-узором и кольцами компаса (на 100% перекрывает иллюминатор до скролла) */}
          <div data-logo-veil aria-hidden className="pointer-events-none absolute inset-0 z-[22] overflow-hidden bg-[#fcfdff]">
            {/* Мягкое небесное свечение по краям и в центре */}
            <div className="animate-ambient-drift absolute left-1/2 top-1/2 h-[68vw] w-[68vw] max-h-[760px] max-w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.22)_0%,rgba(169,205,235,0.06)_52%,transparent_74%)]" />

            {/* Деликатный полноэкранный геометрический гильоше-узор + линии меридианов */}
            <svg
              viewBox="0 0 1600 900"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              fill="none"
            >
              <defs>
                {/* Премиальная ромбическая сетка-гильоше с микро-звёздочками на стыках */}
                <pattern id="ft-hero-guilloche" width="64" height="64" patternUnits="userSpaceOnUse">
                  <path
                    d="M 32 0 L 64 32 L 32 64 L 0 32 Z"
                    stroke="rgba(15, 30, 54, 0.048)"
                    strokeWidth="0.85"
                  />
                  <path
                    d="M 32 10 L 54 32 L 32 54 L 10 32 Z"
                    stroke="rgba(29, 111, 150, 0.036)"
                    strokeWidth="0.7"
                  />
                  <circle cx="32" cy="32" r="1.15" fill="rgba(29, 111, 150, 0.14)" />
                  <circle cx="0" cy="0" r="1" fill="rgba(15, 30, 54, 0.09)" />
                  <circle cx="64" cy="0" r="1" fill="rgba(15, 30, 54, 0.09)" />
                  <circle cx="0" cy="64" r="1" fill="rgba(15, 30, 54, 0.09)" />
                  <circle cx="64" cy="64" r="1" fill="rgba(15, 30, 54, 0.09)" />
                </pattern>
                <radialGradient id="ft-hero-center-mist" cx="50%" cy="48%" r="44%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                  <stop offset="56%" stopColor="#ffffff" stopOpacity="0.76" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="1600" height="900" fill="url(#ft-hero-guilloche)" />

              {/* Тонкие дуги глобуса и воздушных маршрутов по периферии */}
              <g stroke="rgba(29, 111, 150, 0.1)" strokeWidth="1">
                <ellipse cx="800" cy="450" rx="680" ry="300" />
                <ellipse cx="800" cy="450" rx="520" ry="440" strokeDasharray="3 10" />
                <path d="M -80 650 Q 420 260 800 450 T 1680 230" strokeDasharray="4 10" stroke="rgba(29, 111, 150, 0.14)" />
                <path d="M -60 220 Q 480 640 860 430 T 1660 660" strokeDasharray="2 11" stroke="rgba(15, 30, 54, 0.08)" />
              </g>

              {/* Чистый белый ореол в центре — чтобы логотип читался с идеальным контрастом */}
              <rect width="1600" height="900" fill="url(#ft-hero-center-mist)" />
            </svg>

            {/* Тонкая редакционная паспарту-рамка с уголками */}
            <div className="pointer-events-none absolute inset-4 rounded-[20px] border border-[var(--ink)]/[0.06] md:inset-7 md:rounded-[26px]">
              <span className="absolute -left-px -top-px h-5 w-5 rounded-tl-[20px] border-l-[1.5px] border-t-[1.5px] border-[var(--aegean)]/35 md:rounded-tl-[26px]" />
              <span className="absolute -right-px -top-px h-5 w-5 rounded-tr-[20px] border-r-[1.5px] border-t-[1.5px] border-[var(--aegean)]/35 md:rounded-tr-[26px]" />
              <span className="absolute -bottom-px -left-px h-5 w-5 rounded-bl-[20px] border-b-[1.5px] border-l-[1.5px] border-[var(--aegean)]/35 md:rounded-bl-[26px]" />
              <span className="absolute -bottom-px -right-px h-5 w-5 rounded-br-[20px] border-b-[1.5px] border-r-[1.5px] border-[var(--aegean)]/35 md:rounded-br-[26px]" />
            </div>

            {/* Вращающиеся концентрические кольца-компас вокруг логотипа */}
            <div data-compass-rings className="pointer-events-none absolute inset-0">
              <svg viewBox="0 0 800 800" className="absolute left-1/2 top-1/2 h-[min(92vw,740px)] w-[min(92vw,740px)] -translate-x-1/2 -translate-y-1/2" fill="none">
                <circle cx="400" cy="400" r="268" stroke="rgba(15, 30, 54, 0.075)" strokeWidth="1" />
                <circle cx="400" cy="400" r="306" stroke="rgba(29, 111, 150, 0.2)" strokeWidth="1.15" strokeDasharray="3 11" className="animate-orbit-slow origin-[400px_400px]" />
                <circle cx="400" cy="400" r="368" stroke="rgba(15, 30, 54, 0.11)" strokeWidth="1" strokeDasharray="1.5 13" className="animate-orbit-reverse origin-[400px_400px]" />
                {/* Деликатные компасные риски по 4 сторонам света */}
                <g stroke="rgba(29, 111, 150, 0.28)" strokeWidth="1.15" strokeLinecap="round">
                  <line x1="400" y1="22" x2="400" y2="38" />
                  <line x1="400" y1="762" x2="400" y2="778" />
                  <line x1="22" y1="400" x2="38" y2="400" />
                  <line x1="762" y1="400" x2="778" y2="400" />
                </g>
              </svg>
            </div>
          </div>

          {/* Передний слой стартового экрана 0: крупный логотип, подпись и вертикальный индикатор скролла */}
          <div
            data-logo-foreground
            className="pointer-events-none absolute inset-0 z-[25] flex flex-col items-center justify-center px-[var(--gutter)] text-center"
          >
            <div data-logo-mark className="relative z-10 flex flex-col items-center">
              <div className="rise">
                <Image
                  src={asset("/media/fashion-tours-logo-alpha.webp")}
                  alt="Fashion Tours"
                  width={420}
                  height={286}
                  unoptimized
                  priority
                  className="h-auto w-[min(80vw,440px)] md:w-[min(46vw,560px)]"
                />
              </div>
            </div>

            <div data-logo-meta className="mt-5 flex flex-col items-center md:mt-6">
              <div className="rise flex flex-col items-center" style={{ "--d": "160ms" } as React.CSSProperties}>
                <p className="text-[14px] font-medium tracking-[0.14em] text-[var(--ink-soft)] uppercase md:text-[15px]">
                  15 лет в туризме
                </p>
                <div className="mt-8 flex flex-col items-center gap-2.5 md:mt-10">
                  <span className="text-[12px] font-semibold tracking-[0.22em] text-[var(--ink)] uppercase">
                    Листайте вниз
                  </span>
                  <span aria-hidden className="relative h-9 w-px overflow-hidden bg-[var(--ink)]/18">
                    <span className="animate-scroll-line absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-[var(--aegean)] to-[var(--ink)]" />
                  </span>
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className="animate-scroll-chevron -mt-1.5 size-4 text-[var(--aegean)]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3.5 6.25 8 10.75l4.5-4.5" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Оцентрованный главный оффер поверх крыла и облаков */}
          <div
            data-hero-intro
            className="invisible absolute inset-0 z-30 flex items-center justify-center px-[var(--gutter)] pt-[var(--header-h)] text-center"
          >
            <div className="mx-auto flex w-full max-w-[820px] flex-col items-center">
              <p className="label text-white/85">15 лет в туризме</p>
              <h1
                id="hero-title"
                className="display mt-4 max-w-[16ch] text-[clamp(2.35rem,5.4vw,4.9rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.35)]"
              >
                Отпуск, о котором вы мечтали
              </h1>
              <p className="mt-5 max-w-[38rem] text-[16px] leading-[1.55] text-white/92 md:text-[19px]">
                Подберём 3–5 вариантов отдыха с учётом ваших пожеланий и бюджета — в Турции, ОАЭ, Египте, на Мальдивах, в странах Азии или в любой другой точке мира.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-8">
                <button
                  type="button"
                  onClick={() =>
                    openLeadDialog({
                      sourceBlock: "Первый экран",
                      sourceButton: "Подобрать поездку",
                    })
                  }
                  className="inline-flex h-13 cursor-pointer items-center gap-2.5 rounded-full bg-white px-7 text-[15px] font-medium text-[var(--ink)] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)] transition-colors hover:bg-[var(--sky)]"
                >
                  Подобрать поездку
                  <span aria-hidden>→</span>
                </button>
                <div className="flex items-center justify-center gap-2.5">
                  <a
                    href={TELEGRAM_URL}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex h-12 items-center rounded-full border border-white/35 bg-white/12 px-5 text-[14px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/22 sm:h-13"
                  >
                    Telegram
                  </a>
                  <a
                    href={MAX_URL}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex h-12 items-center rounded-full border border-white/35 bg-white/12 px-5 text-[14px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/22 sm:h-13"
                  >
                    MAX
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Промежуточная оцентрованная фраза во время пролёта через облака */}
          <div data-mid-caption className="invisible pointer-events-none absolute inset-x-[var(--gutter)] top-1/2 z-30 -translate-y-1/2 text-center">
            <p className="label text-white/85">Путешествуйте с комфортом</p>
            <p className="display mx-auto mt-3 max-w-[19ch] text-[clamp(2rem,4.6vw,4.2rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Продумываем каждую деталь вашего отдыха
            </p>
            <p className="mx-auto mt-4 max-w-[40rem] text-[15px] leading-[1.55] text-white/92 drop-shadow-[0_2px_12px_rgba(15,30,54,0.5)] md:text-[18px]">
              Подберём удобный перелёт и трансфер, учтём ваши предпочтения по расположению отеля, номерам и питанию. Расскажем, сколько идти до моря, какой песок на пляже и чем заняться поблизости с детьми или вдвоём.
            </p>
          </div>

          {/* Оцентрованная фраза над ярким побережьем */}
          <div data-sea-caption className="invisible pointer-events-none absolute inset-x-[var(--gutter)] top-1/2 z-30 -translate-y-1/2 text-center">
            <p className="label text-white/85">Fashion Tours</p>
            <p className="display mx-auto mt-3 max-w-[18ch] text-[clamp(2.2rem,5vw,4.6rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Ваше путешествие начинается здесь
            </p>
          </div>

          {/* Нижняя полоса прогресса */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[35] h-[3px] bg-white/20">
            <div data-progress className="h-full origin-left scale-x-0 bg-white" />
          </div>
        </div>
      </div>
      </section>

      {/* Самостоятельный интерактивный блок карты мира — мягко подъезжает под чистый воздух заголовка */}
      <section
        id="karta"
        aria-label="Интерактивная карта курортов мира"
        className="relative z-10 -mt-16 bg-transparent px-[var(--gutter)] pb-16 md:-mt-24 md:pb-24"
      >
        <div
          data-reveal="fade"
          className="relative mx-auto h-[580px] max-w-[1520px] overflow-hidden rounded-[32px] border border-[var(--ink)]/10 bg-[linear-gradient(180deg,#ffffff_0%,#f7fbff_48%,#edf4fc_100%)] shadow-[0_32px_84px_-38px_rgba(15,30,54,0.22)] sm:h-[630px] md:h-[690px] lg:h-[730px]"
        >
          <InteractiveWorldMap />

          {/* Аккуратная верхняя подсказка над картой — не пересекается ни с одним курортом */}
          <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex justify-center md:top-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--ink)]/10 bg-white/88 px-4 py-1.5 text-[11.5px] font-medium tracking-[0.02em] text-[var(--ink-soft)] shadow-[0_8px_22px_-12px_rgba(15,30,54,0.2)] backdrop-blur-md md:text-[12.5px]">
              <span aria-hidden className="size-1.5 rounded-full bg-[var(--aegean)]" />
              <span>Наведите или нажмите на любой курорт на карте, чтобы посмотреть перелёт, сезон и детали</span>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
